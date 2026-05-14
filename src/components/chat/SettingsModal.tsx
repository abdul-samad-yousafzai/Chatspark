import { ExternalLink, KeyRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { GROQ_MODELS } from "@/lib/groq";
import type { Settings } from "@/types/chat";

interface Props {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  settings: Settings;
  onChange: (next: Settings) => void;
}

export function SettingsModal({ open, onOpenChange, settings, onChange }: Props) {
  const update = <K extends keyof Settings>(key: K, value: Settings[K]) =>
    onChange({ ...settings, [key]: value });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <KeyRound className="h-4 w-4 text-primary" /> Settings
          </DialogTitle>
          <DialogDescription>
            Configure your Groq API key and model preferences. Everything is stored locally in your browser.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5 py-2">
          <div className="space-y-2">
            <Label htmlFor="apikey">Groq API key</Label>
            <Input
              id="apikey"
              type="password"
              autoComplete="off"
              placeholder="gsk_…"
              value={settings.apiKey}
              onChange={(e) => update("apiKey", e.target.value)}
            />
            <a
              href="https://console.groq.com/keys"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
            >
              Get a free key from console.groq.com <ExternalLink className="h-3 w-3" />
            </a>
          </div>

          <div className="space-y-2">
            <Label>Model</Label>
            <Select value={settings.model} onValueChange={(v) => update("model", v)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {GROQ_MODELS.map((m) => (
                  <SelectItem key={m.id} value={m.id}>{m.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="sysprompt">System prompt</Label>
            <Textarea
              id="sysprompt"
              rows={3}
              value={settings.systemPrompt}
              onChange={(e) => update("systemPrompt", e.target.value)}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Font size</Label>
              <Select value={settings.fontSize} onValueChange={(v) => update("fontSize", v as Settings["fontSize"])}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="small">Small</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="large">Large</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-end">
              <div className="flex w-full items-center justify-between rounded-md border border-border px-3 py-2">
                <Label htmlFor="ts" className="text-sm font-normal">Show timestamps</Label>
                <Switch id="ts" checked={settings.showTimestamps} onCheckedChange={(v) => update("showTimestamps", v)} />
              </div>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button onClick={() => onOpenChange(false)} className="bg-gradient-primary text-primary-foreground hover:brightness-110">
            Done
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
