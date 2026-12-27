import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";

import { DocumentTranslate } from "@/components/studio/DocumentTranslate";
import { ScanPage } from "@/components/studio/ScanPage";
import { VideoDub } from "@/components/studio/VideoDub";
import { VoiceClone } from "@/components/studio/VoiceClone";
import { VoiceAgentWidget, voiceAgentConfigured } from "@/components/VoiceAgentWidget";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const TITLE = "Sarvam Studio — Bharat Quest";
const DESCRIPTION =
  "Read a page, translate a document, dub a video and hear your own voice, with Sarvam's document, translation, dubbing and voice-cloning APIs.";

export const Route = createFileRoute("/studio")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
    ],
  }),
  component: Studio,
});

function Studio() {
  return (
    <div className="min-h-dvh bg-background">
      <header className="border-b bg-card px-4 py-4 sm:px-8">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          Back to the trail
        </Link>
        <h1 className="mt-2 font-display text-3xl leading-none sm:text-4xl">
          Sarvam <span className="text-primary">Studio</span>
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          Four more Sarvam tools, working on your own files. Everything runs through this site's
          server, so the Sarvam API key never leaves it.
        </p>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-6 sm:px-8">
        <Tabs defaultValue="scan">
          <TabsList className="h-auto w-full flex-wrap justify-start gap-1 p-1">
            <TabsTrigger value="scan">Scan a page</TabsTrigger>
            <TabsTrigger value="document">Translate a document</TabsTrigger>
            <TabsTrigger value="dub">Dub a video</TabsTrigger>
            <TabsTrigger value="voice">Your voice</TabsTrigger>
          </TabsList>

          <TabsContent value="scan" className="mt-6">
            <ScanPage />
          </TabsContent>
          <TabsContent value="document" className="mt-6">
            <DocumentTranslate />
          </TabsContent>
          <TabsContent value="dub" className="mt-6">
            <VideoDub />
          </TabsContent>
          <TabsContent value="voice" className="mt-6">
            <VoiceClone />
          </TabsContent>
        </Tabs>

        {!voiceAgentConfigured && (
          <p className="mt-10 rounded-xl border bg-card p-4 text-sm text-muted-foreground">
            The voice-agent widget stays off until the four VITE_SARVAM_AGENT_* ids from the Voice
            Agents dashboard's Embed page are set.
          </p>
        )}

        <VoiceAgentWidget />
      </main>
    </div>
  );
}
