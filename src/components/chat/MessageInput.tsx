import { ArrowUp, Square } from "lucide-react";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface Props {
  onSend: (text: string) => void;
  onStop: () => void;
  isStreaming: boolean;
}

const SOFT_LIMIT = 4000;

export function MessageInput({ onSend, onStop, isStreaming }: Props) {
  const [value, setValue] = useState("");
  const ref = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "0px";
    const max = 24 * 6 + 24; // ~6 lines
    el.style.height = Math.min(el.scrollHeight, max) + "px";
    el.style.overflowY = el.scrollHeight > max ? "auto" : "hidden";
  }, [value]);

  const handleSend = () => {
    if (isStreaming || !value.trim()) return;
    onSend(value);
    setValue("");
  };

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const overLimit = value.length > SOFT_LIMIT;

  return (
    <div className="border-t border-border/60 bg-background/30 px-3 pb-4 pt-3 backdrop-blur-md sm:px-6">
      <div className="mx-auto max-w-3xl">
        <div className="glass shadow-card group relative flex items-end gap-2 rounded-2xl p-2 transition focus-within:ring-2 focus-within:ring-primary/40">
          <textarea
            ref={ref}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={onKeyDown}
            rows={1}
            placeholder="Message the assistant…  (Shift+Enter for newline)"
            className="max-h-48 flex-1 resize-none bg-transparent px-3 py-2.5 text-sm leading-6 outline-none placeholder:text-muted-foreground"
          />
          {isStreaming ? (
            <Button
              size="icon"
              onClick={onStop}
              className="h-9 w-9 shrink-0 rounded-xl bg-destructive text-destructive-foreground hover:bg-destructive/90"
              aria-label="Stop"
            >
              <Square className="h-4 w-4 fill-current" />
            </Button>
          ) : (
            <Button
              size="icon"
              onClick={handleSend}
              disabled={!value.trim()}
              className="h-9 w-9 shrink-0 rounded-xl bg-gradient-primary text-primary-foreground shadow-glow transition hover:brightness-110 disabled:opacity-40 disabled:shadow-none"
              aria-label="Send"
            >
              <ArrowUp className="h-4 w-4" />
            </Button>
          )}
        </div>
        <div className="mt-1.5 flex items-center justify-between px-2 text-[11px] text-muted-foreground">
          <span>Powered by Groq · llama-3.3</span>
          <span className={cn(overLimit && "text-destructive")}>
            {value.length.toLocaleString()} / {SOFT_LIMIT.toLocaleString()}
          </span>
        </div>
      </div>
    </div>
  );
}
