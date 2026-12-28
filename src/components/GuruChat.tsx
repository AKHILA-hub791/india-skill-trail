import { useEffect, useRef, useState } from "react";
import { Loader2, MessageCircle, Mic, Send, Square, X } from "lucide-react";

import { SpeakIconButton, useBulbul, type BulbulState } from "@/components/ListenButton";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { useVoiceRecorder } from "@/hooks/use-voice-recorder";
import { blobToBase64 } from "@/lib/audio";
import { NARRATION_LANGUAGE } from "@/lib/bulbul";
import { askGuru } from "@/lib/guru";
import { GURU_MODELS } from "@/lib/token-factory";
import { transcribeSpeech } from "@/lib/saaras";
import { cn } from "@/lib/utils";

type Message = { role: "user" | "assistant"; content: string };

const SUGGESTIONS = [
  "What is rogan josh?",
  "How do I say hello in Tamil?",
  "Tell me about Kalaripayattu",
];

/**
 * "Ask the Guru" — a chat guide for the trail.
 *
 * Sarvam 105B answers, Saaras v4 turns a spoken question into text, and Bulbul
 * reads the answer aloud.
 */
export function GuruChat({
  placeName,
  skillLabel,
}: {
  placeName?: string | undefined;
  skillLabel?: string | undefined;
}) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [model, setModel] = useState(GURU_MODELS[0]?.id ?? "sarvam-105b");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [transcribing, setTranscribing] = useState(false);

  const recorder = useVoiceRecorder();
  const bulbul = useBulbul();
  const listRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const list = listRef.current;
    if (list) list.scrollTop = list.scrollHeight;
  }, [messages, busy]);

  async function send(text: string) {
    const trimmed = text.trim();
    if (!trimmed || busy) return;

    const history: Message[] = [...messages, { role: "user", content: trimmed }];
    setMessages(history);
    setInput("");
    setError(null);
    setBusy(true);

    try {
      const { reply } = await askGuru({
        data: { messages: history.slice(-10), placeName, skillLabel, model },
      });
      setMessages((prev) => [...prev, { role: "assistant", content: reply }]);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The Guru could not answer. Try again.");
    } finally {
      setBusy(false);
    }
  }

  async function toggleMic() {
    setError(null);
    if (!recorder.recording) {
      await recorder.start();
      return;
    }
    const blob = await recorder.stop();
    if (!blob) return;

    setTranscribing(true);
    try {
      const audioBase64 = await blobToBase64(blob);
      const { transcript } = await transcribeSpeech({
        data: {
          audioBase64,
          mimeType: blob.type || "audio/webm",
          languageCode: "unknown",
          mode: "transcribe",
        },
      });
      setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not hear that clip. Try again.");
    } finally {
      setTranscribing(false);
    }
  }

  return (
    <>
      <Button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed bottom-24 right-4 z-20 gap-2 rounded-full shadow-lg lg:bottom-6 lg:right-6"
        aria-label="Ask the Guru"
      >
        <MessageCircle className="size-4" />
        Ask the Guru
      </Button>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="right" className="flex w-full flex-col gap-0 p-0 sm:max-w-md">
          <SheetHeader className="border-b bg-panel-header px-6 pb-4 pt-7 text-left">
            <SheetTitle className="font-display text-3xl font-normal">Ask the Guru</SheetTitle>
            <SheetDescription className="text-sm text-muted-foreground">
              Questions about any place, dish, language or art on the trail. Answers come from
              Sarvam 105B.
            </SheetDescription>
          </SheetHeader>

          <div ref={listRef} className="min-h-0 flex-1 space-y-3 overflow-y-auto px-6 py-4">
            {messages.length === 0 && (
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">Try one of these:</p>
                <div className="flex flex-wrap gap-2">
                  {SUGGESTIONS.map((suggestion) => (
                    <button
                      key={suggestion}
                      type="button"
                      onClick={() => void send(suggestion)}
                      className="rounded-full border px-3 py-1.5 text-xs transition-colors hover:border-primary hover:bg-accent/50"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((message, index) => {
              const key = `guru-${index}`;
              const state: BulbulState = bulbul.activeKey === key ? bulbul.state : "idle";
              const isGuru = message.role === "assistant";
              return (
                <div
                  key={key}
                  className={cn(
                    "flex max-w-[92%] flex-col gap-1 rounded-2xl px-4 py-2.5 text-sm leading-relaxed",
                    isGuru
                      ? "mr-auto border bg-card text-foreground"
                      : "ml-auto bg-primary text-primary-foreground",
                  )}
                >
                  <span className="whitespace-pre-wrap">{message.content}</span>
                  {isGuru && (
                    <div className="self-start">
                      <SpeakIconButton
                        state={state}
                        onToggle={() => bulbul.speak(message.content, NARRATION_LANGUAGE, key)}
                        label="Hear this answer"
                      />
                    </div>
                  )}
                </div>
              );
            })}

            {busy && (
              <div className="mr-auto flex items-center gap-2 rounded-2xl border bg-card px-4 py-2.5 text-sm text-muted-foreground">
                <Loader2 className="size-4 animate-spin" />
                The Guru is thinking…
              </div>
            )}

            {(error || recorder.error) && (
              <p role="alert" className="text-sm text-destructive">
                {error ?? recorder.error}
              </p>
            )}
          </div>

          <form
            className="border-t px-6 py-4"
            onSubmit={(event) => {
              event.preventDefault();
              void send(input);
            }}
          >
            <div className="mb-2 flex items-center gap-2">
              <label htmlFor="guru-model" className="text-xs text-muted-foreground">
                Model
              </label>
              <select
                id="guru-model"
                value={model}
                onChange={(event) => setModel(event.target.value)}
                className="h-8 rounded-md border bg-background px-2 text-xs"
              >
                {GURU_MODELS.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.label}
                  </option>
                ))}
              </select>
              <span className="text-[11px] text-muted-foreground">via Sarvam Token Factory</span>
            </div>

            <div className="flex items-end gap-2">
              <Textarea
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !event.shiftKey) {
                    event.preventDefault();
                    void send(input);
                  }
                }}
                placeholder="Ask about a dish, a dance, a phrase…"
                rows={2}
                maxLength={2000}
                className="min-h-11 resize-none"
                aria-label="Your question"
              />
              <Button
                type="button"
                variant={recorder.recording ? "destructive" : "outline"}
                size="icon"
                onClick={() => void toggleMic()}
                disabled={transcribing || busy}
                aria-label={recorder.recording ? "Stop and transcribe" : "Ask by voice"}
                title={recorder.recording ? "Stop and transcribe" : "Ask by voice"}
              >
                {transcribing ? (
                  <Loader2 className="animate-spin" />
                ) : recorder.recording ? (
                  <Square />
                ) : (
                  <Mic />
                )}
              </Button>
              <Button type="submit" size="icon" disabled={busy || !input.trim()} aria-label="Send">
                <Send />
              </Button>
            </div>
            <p className="mt-2 flex items-center gap-1 text-xs text-muted-foreground">
              <X className="size-3" />
              Answers are a guide, not a substitute for checking a recipe or a rule.
            </p>
          </form>
        </SheetContent>
      </Sheet>
    </>
  );
}
