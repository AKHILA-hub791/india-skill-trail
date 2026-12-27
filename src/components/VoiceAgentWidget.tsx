import { useEffect, useRef } from "react";

/**
 * Sarvam Voice Agents (Samvaad) web widget.
 *
 * The widget is a custom element from @sarvam/voice-agents-embed. Its four ids come
 * from the agent's Embed page in the Voice Agents dashboard; set them as Vite
 * environment variables (VITE_ prefix) so they reach the browser:
 *
 *   VITE_SARVAM_AGENT_API_KEY, VITE_SARVAM_AGENT_APP_ID,
 *   VITE_SARVAM_AGENT_ORG_ID, VITE_SARVAM_AGENT_WORKSPACE_ID
 *
 * Without them the widget stays off and nothing renders.
 */

const SCRIPT_SRC = "https://cdn.jsdelivr.net/npm/@sarvam/voice-agents-embed@1.0.0";

const WIDGET_CONFIG = {
  apiKey: import.meta.env["VITE_SARVAM_AGENT_API_KEY"] as string | undefined,
  appId: import.meta.env["VITE_SARVAM_AGENT_APP_ID"] as string | undefined,
  orgId: import.meta.env["VITE_SARVAM_AGENT_ORG_ID"] as string | undefined,
  workspaceId: import.meta.env["VITE_SARVAM_AGENT_WORKSPACE_ID"] as string | undefined,
};

export const voiceAgentConfigured = Boolean(
  WIDGET_CONFIG.apiKey && WIDGET_CONFIG.appId && WIDGET_CONFIG.orgId && WIDGET_CONFIG.workspaceId,
);

export function VoiceAgentWidget() {
  const holderRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!voiceAgentConfigured) return;
    const holder = holderRef.current;
    if (!holder) return;

    let cancelled = false;

    const mount = () => {
      if (cancelled || !holder) return;
      const widget = document.createElement("sarvam-widget");
      widget.setAttribute("api-key", WIDGET_CONFIG.apiKey ?? "");
      widget.setAttribute("app-id", WIDGET_CONFIG.appId ?? "");
      widget.setAttribute("org-id", WIDGET_CONFIG.orgId ?? "");
      widget.setAttribute("workspace-id", WIDGET_CONFIG.workspaceId ?? "");
      holder.replaceChildren(widget);
    };

    const existing = document.querySelector<HTMLScriptElement>(`script[src="${SCRIPT_SRC}"]`);
    if (existing) {
      mount();
    } else {
      const script = document.createElement("script");
      script.src = SCRIPT_SRC;
      script.async = true;
      script.onload = mount;
      document.body.appendChild(script);
    }

    return () => {
      cancelled = true;
      holder.replaceChildren();
    };
  }, []);

  if (!voiceAgentConfigured) return null;
  return <div ref={holderRef} />;
}
