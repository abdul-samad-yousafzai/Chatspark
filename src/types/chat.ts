export type Role = "user" | "assistant" | "system";

export interface Message {
  id: string;
  role: Role;
  content: string;
  timestamp: string;
}

export interface Chat {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  messages: Message[];
}

export interface Settings {
  theme: "dark" | "light";
  model: string;
  systemPrompt: string;
  fontSize: "small" | "medium" | "large";
  showTimestamps: boolean;
  streaming: boolean;
}


export const DEFAULT_SETTINGS: Settings = {
  theme: "dark",
  model: "llama-3.1-70b-versatile",
  systemPrompt: "You are a helpful AI assistant.",
  fontSize: "medium",
  showTimestamps: true,
  streaming: true,
};