import { createFileRoute } from "@tanstack/react-router";
import { ArrowDown, Menu, Moon, Sparkles, Sun } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { MessageBubble } from "@/components/chat/MessageBubble";
import { MessageInput } from "@/components/chat/MessageInput";
import { SettingsModal } from "@/components/chat/SettingsModal";
import { Sidebar } from "@/components/chat/Sidebar";
import { WelcomeScreen } from "@/components/chat/WelcomeScreen";
import { Button } from "@/components/ui/button";
import { useChat } from "@/hooks/useChat";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/")({
  component: ChatApp,
});

const FONT_CLASS: Record<string, string> = {
  small: "text-[13px]",
  medium: "text-[15px]",
  large: "text-[17px]",
};

function ChatApp() {
  const chat = useChat();
  const { settings, setSettings, activeChat, isStreaming } = chat;

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  // Apply theme class to <html>
  useLayoutEffect(() => {
    const root = document.documentElement;
    if (settings.theme === "dark") root.classList.add("dark");
    else root.classList.remove("dark");
  }, [settings.theme]);

  // Auto-scroll
  const scrollRef = useRef<HTMLDivElement>(null);
  const [showJump, setShowJump] = useState(false);
  const stickToBottomRef = useRef(true);

  const scrollToBottom = (smooth = true) => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: smooth ? "smooth" : "auto" });
  };

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const onScroll = () => {
      const distance = el.scrollHeight - el.scrollTop - el.clientHeight;
      stickToBottomRef.current = distance < 80;
      setShowJump(distance > 200);
    };
    el.addEventListener("scroll", onScroll);
    return () => el.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (stickToBottomRef.current) scrollToBottom(false);
  }, [activeChat?.messages]);

  const exportChat = () => {
    if (!activeChat) return;
    const md =
      `# ${activeChat.title}\n\n_${new Date(activeChat.updatedAt).toLocaleString()}_\n\n` +
      activeChat.messages
        .map((m) => `### ${m.role === "user" ? "You" : "Assistant"}\n\n${m.content}\n`)
        .join("\n");
    const blob = new Blob([md], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${activeChat.title.replace(/[^a-z0-9-_]+/gi, "_").slice(0, 40) || "chat"}.md`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Chat exported as Markdown");
  };

  const lastAssistantId = (() => {
    if (!activeChat) return null;
    for (let i = activeChat.messages.length - 1; i >= 0; i--) {
      if (activeChat.messages[i].role === "assistant") return activeChat.messages[i].id;
    }
    return null;
  })();

  const toggleTheme = () =>
    setSettings({ ...settings, theme: settings.theme === "dark" ? "light" : "dark" });

  return (
    <div className="flex h-screen w-full overflow-hidden">
      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        chats={chat.chats}
        activeId={chat.activeId}
        onSelect={(id) => {
          chat.setActiveId(id);
          setSidebarOpen(false);
        }}
        onNew={() => {
          chat.createChat();
          setSidebarOpen(false);
        }}
        onDelete={chat.deleteChat}
        onRename={chat.renameChat}
        onClearAll={chat.clearAll}
        onOpenSettings={() => setSettingsOpen(true)}
        onExport={exportChat}
      />

      <main className="relative flex h-full flex-1 flex-col overflow-hidden">
        {/* Header */}
        <header className="flex items-center justify-between gap-2 border-b border-border/60 bg-background/30 px-3 py-3 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </Button>
            <div className="flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-md bg-gradient-primary shadow-glow lg:hidden">
                <Sparkles className="h-3.5 w-3.5 text-primary-foreground" />
              </div>
              <h1 className="line-clamp-1 text-sm font-medium text-foreground/90">
                {activeChat?.title ?? "New conversation"}
              </h1>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="icon" onClick={toggleTheme} aria-label="Toggle theme">
              {settings.theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </Button>
          </div>
        </header>

        {/* Messages */}
        <div
          ref={scrollRef}
          className={cn(
            "scrollbar-thin relative flex-1 overflow-y-auto",
            FONT_CLASS[settings.fontSize] ?? FONT_CLASS.medium,
          )}
        >
          {!activeChat || activeChat.messages.length === 0 ? (
            <WelcomeScreen
              hasKey={!!settings.apiKey}
              onPick={(text) => {
                if (!settings.apiKey) {
                  setSettingsOpen(true);
                  return;
                }
                void chat.sendMessage(text);
              }}
            />
          ) : (
            <div className="mx-auto max-w-3xl pb-8">
              {activeChat.messages.map((m) => (
                <MessageBubble
                  key={m.id}
                  message={m}
                  isStreaming={isStreaming && m.id === lastAssistantId}
                  showTimestamp={settings.showTimestamps}
                  isLastAssistant={m.id === lastAssistantId && !isStreaming}
                  onDelete={chat.deleteMessage}
                  onRegenerate={chat.regenerate}
                />
              ))}
            </div>
          )}

          {showJump && (
            <Button
              size="icon"
              variant="secondary"
              onClick={() => scrollToBottom()}
              className="glass shadow-card sticky bottom-4 left-1/2 z-10 -translate-x-1/2 rounded-full"
              aria-label="Scroll to latest"
            >
              <ArrowDown className="h-4 w-4" />
            </Button>
          )}
        </div>

        {!settings.apiKey && (
          <div className="border-t border-amber-500/30 bg-amber-500/10 px-4 py-2 text-center text-xs text-amber-600 dark:text-amber-300">
            No API key set.{" "}
            <button onClick={() => setSettingsOpen(true)} className="font-medium underline underline-offset-2">
              Add your free Groq key
            </button>{" "}
            to start chatting.
          </div>
        )}

        <MessageInput
          onSend={(t) => void chat.sendMessage(t)}
          onStop={chat.stop}
          isStreaming={isStreaming}
        />
      </main>

      <SettingsModal
        open={settingsOpen}
        onOpenChange={setSettingsOpen}
        settings={settings}
        onChange={setSettings}
      />
    </div>
  );
}
