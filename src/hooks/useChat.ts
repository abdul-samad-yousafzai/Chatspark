import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { useLocalStorage } from "./useLocalStorage";
import { DEFAULT_SETTINGS, type Chat, type Message, type Settings } from "@/types/chat";
import { streamChat, type ChatMessage } from "@/lib/groq";

const newId = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2) + Date.now().toString(36);

const now = () => new Date().toISOString();

export function useChat() {
  const [chats, setChats] = useLocalStorage<Chat[]>("chatbot.chats", []);
  const [activeId, setActiveId] = useLocalStorage<string | null>("chatbot.activeId", null);
  const [settings, setSettings] = useLocalStorage<Settings>("chatbot.settings", DEFAULT_SETTINGS);
  const [isStreaming, setIsStreaming] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  // Backfill the default API key for users whose localStorage was created before it existed.
  useEffect(() => {
    if (!settings.apiKey && DEFAULT_SETTINGS.apiKey) {
      setSettings({ ...settings, apiKey: DEFAULT_SETTINGS.apiKey });
    }
  }, [settings, setSettings]);


  const activeChat = useMemo(() => chats.find((c) => c.id === activeId) ?? null, [chats, activeId]);

  const createChat = useCallback((): string => {
    const c: Chat = {
      id: newId(),
      title: "New chat",
      createdAt: now(),
      updatedAt: now(),
      messages: [],
    };
    setChats((prev) => [c, ...prev]);
    setActiveId(c.id);
    return c.id;
  }, [setChats, setActiveId]);

  const deleteChat = useCallback(
    (id: string) => {
      setChats((prev) => prev.filter((c) => c.id !== id));
      setActiveId((curr) => (curr === id ? null : curr));
    },
    [setChats, setActiveId],
  );

  const renameChat = useCallback(
    (id: string, title: string) => {
      setChats((prev) => prev.map((c) => (c.id === id ? { ...c, title: title.trim() || "Untitled" } : c)));
    },
    [setChats],
  );

  const clearAll = useCallback(() => {
    setChats([]);
    setActiveId(null);
  }, [setChats, setActiveId]);

  const updateChat = useCallback(
    (id: string, mutator: (c: Chat) => Chat) => {
      setChats((prev) => prev.map((c) => (c.id === id ? mutator(c) : c)));
    },
    [setChats],
  );

  const stop = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
  }, []);

  const sendMessage = useCallback(
    async (content: string, opts?: { regenerate?: boolean }) => {
      const text = content.trim();
      if (!text && !opts?.regenerate) return;
      if (!settings.apiKey) {
        toast.error("Add your Groq API key in Settings to start chatting.");
        return;
      }

      let chatId = activeId;
      if (!chatId) {
        chatId = createChat();
      }

      const userMsg: Message | null = opts?.regenerate
        ? null
        : { id: newId(), role: "user", content: text, timestamp: now() };

      // Snapshot history for the API call
      const baseChat = chats.find((c) => c.id === chatId);
      const history: Message[] = baseChat ? [...baseChat.messages] : [];
      if (userMsg) history.push(userMsg);

      const assistantId = newId();
      const assistantMsg: Message = { id: assistantId, role: "assistant", content: "", timestamp: now() };

      updateChat(chatId, (c) => ({
        ...c,
        title:
          c.messages.length === 0 && userMsg
            ? userMsg.content.slice(0, 48) + (userMsg.content.length > 48 ? "…" : "")
            : c.title,
        messages: [...(userMsg ? [...c.messages, userMsg] : c.messages), assistantMsg],
        updatedAt: now(),
      }));

      const apiMessages: ChatMessage[] = [
        ...(settings.systemPrompt ? [{ role: "system" as const, content: settings.systemPrompt }] : []),
        ...history.map((m) => ({ role: m.role, content: m.content }) as ChatMessage),
      ];

      const controller = new AbortController();
      abortRef.current = controller;
      setIsStreaming(true);

      try {
        await streamChat({
          apiKey: settings.apiKey,
          model: settings.model,
          messages: apiMessages,
          signal: controller.signal,
          onToken: (tok) => {
            updateChat(chatId!, (c) => ({
              ...c,
              messages: c.messages.map((m) => (m.id === assistantId ? { ...m, content: m.content + tok } : m)),
            }));
          },
        });
      } catch (e) {
        const err = e as Error;
        if (err.name === "AbortError") {
          // Partial response kept as is
        } else {
          toast.error(err.message || "Something went wrong");
          updateChat(chatId, (c) => ({
            ...c,
            messages: c.messages.map((m) =>
              m.id === assistantId ? { ...m, content: m.content || `⚠️ ${err.message}` } : m,
            ),
          }));
        }
      } finally {
        setIsStreaming(false);
        abortRef.current = null;
      }
    },
    [activeId, chats, createChat, settings, updateChat],
  );

  const regenerate = useCallback(() => {
    if (!activeChat) return;
    // Drop trailing assistant messages
    const msgs = [...activeChat.messages];
    while (msgs.length && msgs[msgs.length - 1].role === "assistant") msgs.pop();
    if (!msgs.length) return;
    updateChat(activeChat.id, (c) => ({ ...c, messages: msgs }));
    void sendMessage("", { regenerate: true });
  }, [activeChat, sendMessage, updateChat]);

  const deleteMessage = useCallback(
    (messageId: string) => {
      if (!activeChat) return;
      updateChat(activeChat.id, (c) => ({ ...c, messages: c.messages.filter((m) => m.id !== messageId) }));
    },
    [activeChat, updateChat],
  );

  return {
    chats,
    activeChat,
    activeId,
    setActiveId,
    settings,
    setSettings,
    isStreaming,
    createChat,
    deleteChat,
    renameChat,
    clearAll,
    sendMessage,
    regenerate,
    deleteMessage,
    stop,
  };
}
