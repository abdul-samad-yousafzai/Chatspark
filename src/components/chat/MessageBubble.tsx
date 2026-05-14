import { motion } from "framer-motion";
import { Bot, Check, Copy, RefreshCw, Trash2, User } from "lucide-react";
import { useState } from "react";
import { Markdown } from "./Markdown";
import { Button } from "@/components/ui/button";
import type { Message } from "@/types/chat";
import { cn } from "@/lib/utils";

interface Props {
  message: Message;
  isStreaming?: boolean;
  showTimestamp?: boolean;
  isLastAssistant?: boolean;
  onDelete: (id: string) => void;
  onRegenerate: () => void;
}

export function MessageBubble({ message, isStreaming, showTimestamp, isLastAssistant, onDelete, onRegenerate }: Props) {
  const [copied, setCopied] = useState(false);
  const isUser = message.role === "user";

  const copy = async () => {
    await navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
      className={cn("group flex gap-3 px-4 py-5 sm:px-6", isUser ? "justify-end" : "justify-start")}
    >
      {!isUser && (
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-primary text-primary-foreground shadow-glow">
          <Bot className="h-4 w-4" />
        </div>
      )}
      <div className={cn("flex max-w-[85%] flex-col gap-1.5", isUser && "items-end")}>
        <div
          className={cn(
            "rounded-2xl px-4 py-3 text-sm leading-relaxed",
            isUser
              ? "bg-gradient-primary text-primary-foreground shadow-glow"
              : "glass shadow-card text-foreground",
          )}
        >
          {isUser ? (
            <p className="whitespace-pre-wrap">{message.content}</p>
          ) : (
            <div className={cn(isStreaming && !message.content && "min-h-[1.25rem]")}>
              {message.content ? (
                <span className={cn(isStreaming && "cursor-blink")}>
                  <Markdown content={message.content} />
                </span>
              ) : (
                <TypingDots />
              )}
            </div>
          )}
        </div>
        <div className="flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
          {showTimestamp && (
            <span className="mr-1 text-[10px] text-muted-foreground">
              {new Date(message.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
            </span>
          )}
          <Button size="sm" variant="ghost" className="h-7 w-7 p-0 text-muted-foreground" onClick={copy} aria-label="Copy">
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
          </Button>
          {!isUser && isLastAssistant && (
            <Button size="sm" variant="ghost" className="h-7 w-7 p-0 text-muted-foreground" onClick={onRegenerate} aria-label="Regenerate">
              <RefreshCw className="h-3.5 w-3.5" />
            </Button>
          )}
          <Button
            size="sm"
            variant="ghost"
            className="h-7 w-7 p-0 text-muted-foreground hover:text-destructive"
            onClick={() => onDelete(message.id)}
            aria-label="Delete"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>
      {isUser && (
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-secondary text-secondary-foreground">
          <User className="h-4 w-4" />
        </div>
      )}
    </motion.div>
  );
}

function TypingDots() {
  return (
    <div className="flex items-center gap-1 py-1">
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="block h-1.5 w-1.5 rounded-full bg-muted-foreground"
          animate={{ y: [0, -3, 0], opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15 }}
        />
      ))}
    </div>
  );
}
