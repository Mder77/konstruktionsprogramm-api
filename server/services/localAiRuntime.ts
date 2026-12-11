export type LocalAiRuntime = "ollama" | "llama.cpp";

export const LOCAL_AI_RUNTIME_PROFILE = {
  model: "qwen3:14b",
  quantization: "Q4_K_M",
  runtimeOptions: ["ollama", "llama.cpp"] as const,
  defaultRuntime: "ollama" as LocalAiRuntime,
  contextWindow: 32768,
  temperature: 0.15,
  structuredOutput: "json_schema",
  gpuAcceleration: true,
  localOnly: true,
};

export const LOCAL_WHISPER_PROFILE = {
  model: "whisper-medium",
  language: "de",
  runtime: "whisper.cpp oder freigegebener Konstruktionsprogramm-Whisper-Host",
  endpoint: "/transcribe (Fallback: /inference für whisper.cpp)",
  listenAddress: "127.0.0.1:8178",
  autoStart: true,
  allowedExecutables: ["Konstruktionsprogramm.WhisperHost.exe", "whisper-server.exe", "whisper.cpp.exe"] as const,
  modelMustExistLocally: true,
  localOnly: true,
  supportedFormats: ["wav", "webm", "m4a", "mp3"] as const,
};

export const LOCAL_INSTALL_STEPS = [
  { id: "gpu", title: "NVIDIA-Treiber prüfen", command: "nvidia-smi", purpose: "RTX A5000 und 16 GB VRAM müssen sichtbar sein." },
  { id: "runtime", title: "Ollama installieren", command: "ollama --version", purpose: "Lokale Modelllaufzeit auf Windows bereitstellen." },
  { id: "model", title: "Qwen3-14B laden", command: "ollama pull qwen3:14b", purpose: "Quantisiertes Modell lokal verfügbar machen." },
  { id: "whisper", title: "Whisper lokal einrichten", command: "whisper-server --model medium --language de", purpose: "Deutsche Spracheingabe ohne Cloud-Upload verarbeiten." },
] as const;

export const CAD_BENCHMARK_PROMPT = `Du bist der lokale Konstruktionsagent. Plane zuerst die Skeleton-Architektur, bevor du Detailteile erzeugst.\n\nAufgabe: Erstelle die Planungsstruktur für eine Industrieanlage mit einem 20-Fuß-Container, einem Serverraum mit Regalen und 24 wiederholbaren Servereinheiten, einem Wärmekraftwerk-Container, einer isolierten Abluftleitung zum Industriekamin und einer Trafostation.\n\nGib ausschließlich JSON zurück mit: mainAssembly, modules[], firstQuestions[], constructionEffort[], skeletonPolicy. Markiere für jeden größeren Baugruppenblock ein reserviertes Skeleton und entscheide noch nicht endgültig zwischen eigener Konstruktion und Fertigteil.`;

export type BenchmarkResult = {
  validJson: boolean;
  requiredFields: string[];
  missingFields: string[];
  skeletonPolicyValid: boolean;
  moduleCount: number;
  score: number;
  status: "passed" | "needs_review" | "failed";
};

export function buildRuntimeConfig(runtime: LocalAiRuntime = LOCAL_AI_RUNTIME_PROFILE.defaultRuntime) {
  return {
    runtime,
    model: LOCAL_AI_RUNTIME_PROFILE.model,
    options: { num_ctx: LOCAL_AI_RUNTIME_PROFILE.contextWindow, temperature: LOCAL_AI_RUNTIME_PROFILE.temperature, format: LOCAL_AI_RUNTIME_PROFILE.structuredOutput, num_gpu: "auto" },
    safety: { localOnly: true, confirmationBeforeCadMutation: true, cadFilesWritableByModel: false },
    benchmark: { name: "skeleton-planung-deutsch-v1", prompt: CAD_BENCHMARK_PROMPT, expectedOutputFields: ["mainAssembly", "modules", "firstQuestions", "constructionEffort", "skeletonPolicy"] },
    whisper: LOCAL_WHISPER_PROFILE,
  };
}

export function evaluateBenchmark(raw: string): BenchmarkResult {
  const requiredFields = ["mainAssembly", "modules", "firstQuestions", "constructionEffort", "skeletonPolicy"];
  let parsed: Record<string, unknown> | null = null;
  try { parsed = JSON.parse(raw) as Record<string, unknown>; } catch { parsed = null; }
  const missingFields = requiredFields.filter(field => !parsed || !(field in parsed));
  const modules = Array.isArray(parsed?.modules) ? parsed.modules as Array<Record<string, unknown>> : [];
  const skeletonPolicyValid = parsed?.skeletonPolicy === "required_for_large_assemblies" || parsed?.skeletonPolicy === "required";
  const validJson = parsed !== null;
  const score = Math.max(0, Math.round(((validJson ? 20 : 0) + (requiredFields.length - missingFields.length) * 10 + (skeletonPolicyValid ? 15 : 0) + (modules.length >= 3 ? 15 : 0))));
  return { validJson, requiredFields, missingFields, skeletonPolicyValid, moduleCount: modules.length, score, status: !validJson ? "failed" : missingFields.length === 0 && skeletonPolicyValid && modules.length >= 3 ? "passed" : "needs_review" };
}
