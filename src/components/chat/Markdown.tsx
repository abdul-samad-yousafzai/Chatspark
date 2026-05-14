import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism";
import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";

function CodeBlock({ language, value }: { language: string; value: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    await navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };
  return (
    <div className="my-3 overflow-hidden rounded-lg border border-border/60 bg-[#1e1e2e]">
      <div className="flex items-center justify-between border-b border-white/5 bg-black/20 px-3 py-1.5 text-xs">
        <span className="font-mono text-muted-foreground">{language || "text"}</span>
        <Button size="sm" variant="ghost" onClick={copy} className="h-6 gap-1 px-2 text-xs text-muted-foreground hover:text-foreground">
          {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
          {copied ? "Copied" : "Copy"}
        </Button>
      </div>
      <SyntaxHighlighter
        language={language || "text"}
        style={oneDark as never}
        customStyle={{ margin: 0, background: "transparent", fontSize: "0.85rem", padding: "0.85rem 1rem" }}
        wrapLongLines
      >
        {value.replace(/\n$/, "")}
      </SyntaxHighlighter>
    </div>
  );
}

export function Markdown({ content }: { content: string }) {
  return (
    <div className="prose prose-sm dark:prose-invert max-w-none prose-p:my-2 prose-pre:p-0 prose-pre:bg-transparent prose-headings:font-semibold prose-headings:mt-4 prose-headings:mb-2 prose-a:text-primary prose-code:before:content-none prose-code:after:content-none">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          code(props) {
            const { className, children, ...rest } = props;
            const match = /language-(\w+)/.exec(className || "");
            const inline = !className;
            if (inline) {
              return (
                <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-[0.85em]" {...rest}>
                  {children}
                </code>
              );
            }
            return <CodeBlock language={match?.[1] ?? ""} value={String(children)} />;
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
