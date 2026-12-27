import { DocumentTranslate } from "@/components/studio/DocumentTranslate";
import { ScanPage } from "@/components/studio/ScanPage";
import { VideoDub } from "@/components/studio/VideoDub";
import { VoiceClone } from "@/components/studio/VoiceClone";
import { VoiceAgentWidget, voiceAgentConfigured } from "@/components/VoiceAgentWidget";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

/**
 * Sarvam Studio — the four file tools (scan a page, translate a document, dub a
 * video, clone a voice), in a side sheet opened from the header.
 *
 * A sheet rather than its own page: it works on every route and needs no new URL.
 */
export function SarvamStudio({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full gap-0 overflow-y-auto p-0 sm:max-w-2xl">
        <SheetHeader className="border-b bg-panel-header px-6 pb-5 pt-7 text-left">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
            More Sarvam tools
          </p>
          <SheetTitle className="font-display text-4xl font-normal leading-tight">
            Sarvam <span className="text-primary">Studio</span>
          </SheetTitle>
          <SheetDescription className="text-sm text-muted-foreground">
            Four more Sarvam tools, working on your own files. Everything runs through this site's
            server, so the Sarvam API key never leaves it.
          </SheetDescription>
        </SheetHeader>

        <div className="px-6 py-6">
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
        </div>
      </SheetContent>
    </Sheet>
  );
}
