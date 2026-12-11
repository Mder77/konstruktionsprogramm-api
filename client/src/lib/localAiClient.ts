import { buildKnowledgeContext, loadKnowledgeStore, type KnowledgeStore } from "./knowledgeMemory";

export type LocalAiSettings = {
  ollamaUrl: string;
  whisperUrl: string;
  model: string;
};

export const DEFAULT_LOCAL_AI_SETTINGS: LocalAiSettings = {
  ollamaUrl: "/api/local-ai/ollama",
  whisperUrl: "http://127.0.0.1:8178",
  model: "qwen3:14b",
};

export function loadLocalAiSettings(): LocalAiSettings {
  try {
    const saved = JSON.parse(localStorage.getItem("localAiSettings") || "{}") as Partial<LocalAiSettings>;
    return {
      ...DEFAULT_LOCAL_AI_SETTINGS,
      ...saved,
      // R1.4.30 keeps Ollama inside the native loopback bridge; arbitrary
      // browser or external URLs must never become a data-transfer target.
      ollamaUrl: DEFAULT_LOCAL_AI_SETTINGS.ollamaUrl,
    };
  } catch {
    return DEFAULT_LOCAL_AI_SETTINGS;
  }
}

export type ConnectionResult = { ok: boolean; message: string; detail?: string };

export async function testOllama(settings: LocalAiSettings): Promise<ConnectionResult> {
  try {
    const baseUrl = settings.ollamaUrl.replace(/\/$/, "");
    const health = await fetch(`${baseUrl}/api/health`, { headers: { Accept: "application/json" } });
    if (!health.ok) {
      return {
        ok: false,
        message: "Die native lokale KI-Bridge ist nicht erreichbar.",
        detail: `Bridge-Gesundheitscheck antwortet mit HTTP ${health.status}. Bitte den aktuellen Installer verwenden.`,
      };
    }
    const response = await fetch(`${baseUrl}/api/tags`, {
      headers: { Accept: "application/json" },
    });
    if (!response.ok) {
      const detail = await response.text().catch(() => "");
      try {
        const payload = JSON.parse(detail) as { error?: string };
        return { ok: false, message: payload.error || `Ollama antwortet mit HTTP ${response.status}.` };
      } catch {
        return { ok: false, message: `Ollama antwortet mit HTTP ${response.status}.` };
      }
    }
    const payload = await response.json() as { models?: Array<{ name?: string }> };
    const available = payload.models?.some(model => model.name === settings.model || model.name?.startsWith(`${settings.model}:`));
    return available
      ? { ok: true, message: "Ollama erreichbar; Qwen-Modell gefunden." }
      : { ok: false, message: "Ollama erreichbar, aber das konfigurierte Modell wurde nicht gefunden.", detail: "Der Installationsdialog richtet das Modell automatisch ein." };
  } catch {
    const runningInNativeShell = window.location.origin === "https://app.konstruktionsprogramm.local";
    return {
      ok: false,
      message: "Ollama ist lokal nicht erreichbar.",
      detail: runningInNativeShell
        ? "Die native Anwendung hat Ollama nicht erreicht. Bitte die lokale KI-Prüfung erneut starten."
        : "Diese Prüfung funktioniert nur in der installierten nativen Desktop-Anwendung, nicht in einem normalen Browserfenster.",
    };
  }
}

export async function generateConstructionPlan(settings: LocalAiSettings, prompt: string, knowledge?: KnowledgeStore, projectName?: string): Promise<{ raw: string; parsed: Record<string, unknown> }> {
  const activeKnowledge = knowledge ?? loadKnowledgeStore();
  const response = await fetch(`${settings.ollamaUrl.replace(/\/$/, "")}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ model: settings.model, stream: false, format: "json", options: { temperature: 0.15, num_ctx: 32768 }, messages: [{ role: "system", content: `Antworte ausschließlich mit validem JSON. Plane zuerst Skeletons. Verwende skeletonPolicy required_for_large_assemblies. Wende nur freigegebene Wissensregeln an. Neue Erkenntnisse darfst du als prüfpflichtige Kandidaten vorschlagen, aber nicht selbst freigeben.\n\nFreigegebenes Wissen:\n${buildKnowledgeContext(activeKnowledge, projectName)}` }, { role: "user", content: prompt }] }),
  });
  if (!response.ok) throw new Error(`Ollama-Aufruf fehlgeschlagen (HTTP ${response.status}).`);
  const payload = await response.json() as { message?: { content?: string } };
  const raw = payload.message?.content || "";
  let parsed: Record<string, unknown>;
  try { parsed = JSON.parse(raw) as Record<string, unknown>; } catch { throw new Error("Qwen hat keine gültige JSON-Antwort geliefert."); }
  return { raw, parsed };
}

export async function transcribeLocalWhisper(settings: LocalAiSettings, audio: Blob): Promise<string> {
  const form = new FormData();
  form.append("file", audio, "konstruktionsauftrag.webm");
  form.append("language", "de");
  const response = await fetch(`${settings.whisperUrl.replace(/\/$/, "")}/transcribe`, { method: "POST", body: form });
  if (!response.ok) throw new Error(`Whisper-Aufruf fehlgeschlagen (HTTP ${response.status}).`);
  const payload = await response.json() as { text?: string };
  if (!payload.text) throw new Error("Whisper hat keinen Text zurückgegeben.");
  return payload.text;
}

export function constructionPrompt(description: string, knowledge?: KnowledgeStore, projectName?: string) {
  const context = knowledge ? ` Berücksichtige zusätzlich dieses freigegebene Wissen: ${buildKnowledgeContext(knowledge, projectName)}` : "";
  return `Erstelle einen Skeleton-Architekturplan für folgende Beschreibung: ${description}. Gib JSON mit mainAssembly, modules (name, kind, quantity, effort, skeletonUse), firstQuestions, knowledgeCandidates und skeletonPolicy zurück.${context}`;
}
