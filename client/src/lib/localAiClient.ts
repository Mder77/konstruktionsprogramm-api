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

// Der native Host kann Ollama beim ersten Aufruf starten. Das umfasst den
// Dienststart und bei großen lokalen Modellen zusätzlich die Modellantwort.
export const LOCAL_AI_BRIDGE_TIMEOUT_MS = 150_000;
// Spracheingabe darf niemals minutenlang auf eine fehlende Runtime warten.
// Ollama darf beim ersten Start länger benötigen; Whisper-Abschnitte müssen
// dagegen schnell mit einer konkreten Diagnose zurückkehren.
export const LOCAL_WHISPER_BRIDGE_TIMEOUT_MS = 15_000;

// Der Prompt verändert keine Audiodaten und wird ausschließlich lokal an
// whisper.cpp übergeben. Er hilft besonders bei kurzen Abschnitten und bei
// bayerischer Aussprache, wenn technische Begriffe akustisch ähnlich klingen.
export const DEFAULT_WHISPER_PROMPT = "Deutscher Konstruktionsdialog mit regionalen deutschen Aussprachen und Dialekten, darunter Bairisch, Österreichisch, Schwäbisch, Alemannisch, Fränkisch, Hessisch, Sächsisch, Thüringisch, Ruhrdeutsch, Plattdeutsch und Berlinerisch. Schreibe die erkannte Sprache in gut lesbares Standarddeutsch. Fachwörter: Megawatt, Leistung, Kühlmittel, Kühlkreislauf, Übergabestation, Übergabepunkt, Wärmetauscher, Kraftwerk, Industriekamin, Rohrleitung, Auslegung, Hauptmaße, Lastfall, Baugruppe, Skeleton, Inventor, Fertigungszeichnung, Werkstoff, Schweißbaugruppe. Erhalte Zahlen und Einheiten.";
export const GENERAL_HANDBOOK_INSTRUCTIONS = "Verbindliche Quelle ist das allgemeine Projekthandbuch: lokale Daten und Knowledge-Vault beachten, keine ungeklärte externe Übertragung, zuerst Skeleton und offene Fragen planen, keine technische oder fertigungstechnische Endfreigabe ersetzen, nur freigegebene Regeln anwenden und neue Erkenntnisse nur als prüfpflichtige Kandidaten vorschlagen. Priorität: Standard-Handbuch, Firmenregeln, Benutzerregeln, Projektregeln; Konflikte sichtbar melden und nicht automatisch ausführen.";

export function cleanWhisperTranscript(text: string): string {
  return text
    .replace(/\[(?:musik|musique|music|klingel(?:n)?|sie sprechen)[^\]]*\]/gi, " ")
    .replace(/\*(?:musik|musique|music|klingel(?:n)?|sie sprechen)[^*]*\*/gi, " ")
    .replace(/(^|\s)(?:äh+|ähm+|ehm+|hm+)(?=\s|[,.!?]|$)/gi, "$1")
    .replace(/\s+/g, " ")
    .trim();
}

export function loadLocalAiSettings(): LocalAiSettings {
  try {
    const saved = JSON.parse(localStorage.getItem("localAiSettings") || "{}") as Partial<LocalAiSettings>;
    return {
      ...DEFAULT_LOCAL_AI_SETTINGS,
      ...saved,
      // R1.4.30 keeps Ollama inside the native loopback bridge; arbitrary
      // browser or external URLs must never become a data-transfer target.
      ollamaUrl: DEFAULT_LOCAL_AI_SETTINGS.ollamaUrl,
      // Whisper is transported by the native bridge as well; the loopback
      // URL remains an internal WPF target and is never fetched by React.
      whisperUrl: DEFAULT_LOCAL_AI_SETTINGS.whisperUrl,
    };
  } catch {
    return DEFAULT_LOCAL_AI_SETTINGS;
  }
}

export type ConnectionResult = { ok: boolean; message: string; detail?: string };

type NativeWebView = { postMessage: (message: unknown) => void; addEventListener: (type: "message", listener: (event: MessageEvent) => void) => void; removeEventListener: (type: "message", listener: (event: MessageEvent) => void) => void };
type NativeResponse = { type?: string; id?: string; statusCode?: number; body?: string };

function nativeWebView(): NativeWebView | null {
  const candidate = (window as Window & { chrome?: { webview?: NativeWebView } }).chrome?.webview;
  return candidate ?? null;
}

async function requestLocalAi(path: "/api/health" | "/api/tags" | "/api/chat", method: "GET" | "POST", body?: unknown): Promise<Response> {
  const webView = nativeWebView();
  if (!webView) return fetch(`${DEFAULT_LOCAL_AI_SETTINGS.ollamaUrl}${path}`, { method, headers: body ? { "Content-Type": "application/json" } : undefined, body: body ? JSON.stringify(body) : undefined });
  const id = crypto.randomUUID();
  return new Promise<Response>((resolve, reject) => {
    const timeout = window.setTimeout(() => { webView.removeEventListener("message", onMessage); reject(new Error(`Die native WebView2-Nachrichtenbrücke antwortet nicht innerhalb von ${LOCAL_AI_BRIDGE_TIMEOUT_MS / 1000} Sekunden. Bitte prüfen Sie Ollama und das konfigurierte Modell.`)); }, LOCAL_AI_BRIDGE_TIMEOUT_MS);
    const onMessage = (event: MessageEvent) => {
      let response: NativeResponse | null;
      try {
        response = typeof event.data === "string" ? JSON.parse(event.data) as typeof response : event.data as typeof response;
      } catch {
        return;
      }
      if (!response || typeof response !== "object") return;
      if (response.type !== "local-ai-response" || response.id !== id) return;
      window.clearTimeout(timeout); webView.removeEventListener("message", onMessage);
      resolve(new Response(response.body || "{}", { status: response.statusCode || 500, headers: { "Content-Type": "application/json" } }));
    };
    webView.addEventListener("message", onMessage);
    webView.postMessage({ type: "local-ai-request", id, method, path, body: body ?? null });
  });
}

function audioToBase64(audio: Blob): Promise<string> {
  return audio.arrayBuffer().then(buffer => {
    const bytes = new Uint8Array(buffer);
    let binary = "";
    const chunkSize = 0x8000;
    for (let offset = 0; offset < bytes.length; offset += chunkSize) {
      const end = Math.min(offset + chunkSize, bytes.length);
      for (let index = offset; index < end; index += 1) binary += String.fromCharCode(bytes[index]);
    }
    return btoa(binary);
  });
}

async function audioToWhisperWav(audio: Blob): Promise<Blob> {
  const AudioContextConstructor = window.AudioContext || (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioContextConstructor) throw new Error("Die lokale Audioverarbeitung wird von dieser Windows-WebView2-Runtime nicht unterstützt.");
  const sourceContext = new AudioContextConstructor();
  try {
    const decoded = await sourceContext.decodeAudioData(await audio.arrayBuffer());
    const targetRate = 16_000;
    const targetLength = Math.max(1, Math.ceil(decoded.duration * targetRate));
    const offlineContext = new OfflineAudioContext(1, targetLength, targetRate);
    const source = offlineContext.createBufferSource();
    source.buffer = decoded;
    source.connect(offlineContext.destination);
    source.start(0);
    const rendered = await offlineContext.startRendering();
    const samples = rendered.getChannelData(0);
    const wav = new ArrayBuffer(44 + samples.length * 2);
    const view = new DataView(wav);
    const writeAscii = (offset: number, value: string) => { for (let index = 0; index < value.length; index += 1) view.setUint8(offset + index, value.charCodeAt(index)); };
    writeAscii(0, "RIFF");
    view.setUint32(4, 36 + samples.length * 2, true);
    writeAscii(8, "WAVE");
    writeAscii(12, "fmt ");
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, targetRate, true);
    view.setUint32(28, targetRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeAscii(36, "data");
    view.setUint32(40, samples.length * 2, true);
    for (let index = 0; index < samples.length; index += 1) {
      const sample = Math.max(-1, Math.min(1, samples[index]));
      view.setInt16(44 + index * 2, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
    }
    return new Blob([wav], { type: "audio/wav" });
  } finally {
    await sourceContext.close();
  }
}

async function requestLocalWhisper(audio: Blob, language: string): Promise<Response> {
  const webView = nativeWebView();
  if (!webView) throw new Error("Die lokale Whisper-Spracheingabe ist nur in der installierten nativen Desktop-Anwendung verfügbar.");
  const id = crypto.randomUUID();
  const whisperAudio = audio.type === "audio/wav" ? audio : await audioToWhisperWav(audio);
  const audioBase64 = await audioToBase64(whisperAudio);
  return new Promise<Response>((resolve, reject) => {
    const timeout = window.setTimeout(() => { webView.removeEventListener("message", onMessage); reject(new Error(`Die native Whisper-Brücke antwortet nicht innerhalb von ${LOCAL_WHISPER_BRIDGE_TIMEOUT_MS / 1000} Sekunden. Bitte prüfen Sie die lokale Whisper-Runtime und das Modell.`)); }, LOCAL_WHISPER_BRIDGE_TIMEOUT_MS);
    const onMessage = (event: MessageEvent) => {
      let response: NativeResponse | null;
      try {
        response = typeof event.data === "string" ? JSON.parse(event.data) as NativeResponse : event.data as NativeResponse;
      } catch {
        return;
      }
      if (!response || typeof response !== "object" || response.type !== "local-whisper-response" || response.id !== id) return;
      window.clearTimeout(timeout); webView.removeEventListener("message", onMessage);
      resolve(new Response(response.body || "{}", { status: response.statusCode || 500, headers: { "Content-Type": "application/json" } }));
    };
    webView.addEventListener("message", onMessage);
    webView.postMessage({ type: "local-whisper-request", id, body: { audioBase64, language, transcriptionPrompt: DEFAULT_WHISPER_PROMPT, temperature: 0 } });
  });
}

export async function testOllama(settings: LocalAiSettings): Promise<ConnectionResult> {
  try {
    const health = await requestLocalAi("/api/health", "GET");
    if (!health.ok) {
      return {
        ok: false,
        message: "Die native lokale KI-Bridge ist nicht erreichbar.",
        detail: `Bridge-Gesundheitscheck antwortet mit HTTP ${health.status}. Bitte den aktuellen Installer verwenden.`,
      };
    }
    const response = await requestLocalAi("/api/tags", "GET");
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
  } catch (error) {
    const runningInNativeShell = window.location.origin === "https://app.konstruktionsprogramm.local";
    const technicalDetail = error instanceof Error ? error.message : "Unbekannter Fehler der lokalen KI-Brücke.";
    return {
      ok: false,
      message: "Ollama ist lokal nicht erreichbar.",
      detail: runningInNativeShell
        ? technicalDetail
        : "Diese Prüfung funktioniert nur in der installierten nativen Desktop-Anwendung, nicht in einem normalen Browserfenster.",
    };
  }
}

export async function generateConstructionPlan(settings: LocalAiSettings, prompt: string, knowledge?: KnowledgeStore, projectName?: string): Promise<{ raw: string; parsed: Record<string, unknown> }> {
  const activeKnowledge = knowledge ?? loadKnowledgeStore();
  const response = await requestLocalAi("/api/chat", "POST", { model: settings.model, stream: false, format: "json", options: { temperature: 0.15, num_ctx: 32768 }, messages: [{ role: "system", content: `Antworte ausschließlich mit validem JSON. ${GENERAL_HANDBOOK_INSTRUCTIONS} Plane zuerst Skeletons. Verwende skeletonPolicy required_for_large_assemblies. Wende nur freigegebene Wissensregeln an. Neue Erkenntnisse darfst du als prüfpflichtige Kandidaten vorschlagen, aber nicht selbst freigeben.\n\nFreigegebenes Wissen:\n${buildKnowledgeContext(activeKnowledge, projectName)}` }, { role: "user", content: prompt }] });
  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    let errorMessage: string | undefined;
    try {
      const payload = JSON.parse(detail) as { error?: string };
      errorMessage = payload.error;
    } catch { /* Die native Bridge darf auch eine nicht-JSON-Antwort liefern. */ }
    throw new Error(errorMessage || `Ollama-Aufruf fehlgeschlagen (HTTP ${response.status}).`);
  }
  const payload = await response.json() as { message?: { content?: string } };
  const raw = payload.message?.content || "";
  let parsed: Record<string, unknown>;
  try { parsed = JSON.parse(raw) as Record<string, unknown>; } catch { throw new Error("Qwen hat keine gültige JSON-Antwort geliefert."); }
  return { raw, parsed };
}

export async function transcribeLocalWhisper(settings: LocalAiSettings, audio: Blob): Promise<string> {
  void settings;
  const response = await requestLocalWhisper(audio, "de");
  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    let errorMessage: string | undefined;
    try {
      const payload = JSON.parse(detail) as { error?: string };
      errorMessage = payload.error;
    } catch { /* Die native Bridge darf auch eine nicht-JSON-Antwort liefern. */ }
    throw new Error(errorMessage || `Whisper-Aufruf fehlgeschlagen (HTTP ${response.status}).`);
  }
  const payload = await response.json() as { text?: string };
  if (!payload.text) throw new Error("Whisper hat keinen Text zurückgegeben.");
  return cleanWhisperTranscript(payload.text);
}

export function constructionPrompt(description: string, knowledge?: KnowledgeStore, projectName?: string) {
  const context = knowledge ? ` Berücksichtige zusätzlich dieses freigegebene Wissen: ${buildKnowledgeContext(knowledge, projectName)}` : "";
  return `${GENERAL_HANDBOOK_INSTRUCTIONS}\nErstelle einen direkt aus der Beschreibung abgeleiteten Skeleton-Architekturplan. Verwende kein projektspezifisch vorprogrammiertes Generatormodul; leite Komponenten, Mengen, Geometriehinweise und Abhängigkeiten aus dem Text ab. Berücksichtige die angegebene Detailstufe (Visualisierung, Konzept/CAD oder fertigungnah) und trenne visuelle Plausibilität von technischen Zusagen. Beschreibung: ${description}. Gib JSON mit mainAssembly, modules (name, kind, quantity, effort, skeletonUse), firstQuestions, knowledgeCandidates und skeletonPolicy zurück.${context}`;
}
