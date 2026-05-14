import { motion } from "framer-motion";
import { Code2, Lightbulb, PenLine, Sparkles } from "lucide-react";

const SUGGESTIONS = [
  { icon: Lightbulb, title: "Explain a concept", prompt: "Explain how transformer models work, in simple terms." },
  { icon: PenLine, title: "Draft something", prompt: "Write a friendly product launch email for a new note-taking app." },
  { icon: Code2, title: "Debug code", prompt: "Why is my React useEffect running twice in development?" },
  { icon: Sparkles, title: "Brainstorm", prompt: "Give me 10 unusual weekend project ideas combining AI and music." },
];

export function WelcomeScreen({ onPick, hasKey }: { onPick: (text: string) => void; hasKey: boolean }) {
  return (
    <div className="flex h-full flex-col items-center justify-center px-4 py-10">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="mb-10 text-center"
      >
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-primary shadow-glow">
          <Sparkles className="h-7 w-7 text-primary-foreground" />
        </div>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          How can <span className="gradient-text">I help</span> today?
        </h1>
        <p className="mt-3 max-w-md text-sm text-muted-foreground">
          {hasKey
            ? "Pick a suggestion below or just start typing."
            : "Add your free Groq API key in Settings to start chatting."}
        </p>
      </motion.div>

      <div className="grid w-full max-w-2xl grid-cols-1 gap-3 sm:grid-cols-2">
        {SUGGESTIONS.map((s, i) => (
          <motion.button
            key={s.title}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.05 * i }}
            whileHover={{ y: -2 }}
            onClick={() => onPick(s.prompt)}
            className="glass shadow-card group rounded-xl p-4 text-left transition hover:shadow-glow"
          >
            <div className="mb-2 flex items-center gap-2 text-primary">
              <s.icon className="h-4 w-4" />
              <span className="text-sm font-medium text-foreground">{s.title}</span>
            </div>
            <p className="line-clamp-2 text-xs text-muted-foreground">{s.prompt}</p>
          </motion.button>
        ))}
      </div>
    </div>
  );
}
