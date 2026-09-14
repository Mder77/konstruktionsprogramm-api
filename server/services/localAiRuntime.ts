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

export const CAD_BENCHMARK_PROMPT = `Du bist der lokale Konstruktionsagent. Plane zuerst die Skeleton-Architektur, bevor du Detailteile erzeugst.\n\nAufgabe: Erstelle die Planungsstruktur für eine Industrieanlage mit einem 20-Fuß-Container, einem Serverraum mit Regalen und 24 wiederholbaren Servereinheiten, einem Wärmekraftwerk-Container, einer isolierten Abluftleitung zum Industriekamin und einer Trafostation.\n\nGib ausschließlich JSON zurück mit: mainAssembly, modules[], firstQuestions[], constructionEffort[], skeletonPolicy. Markiere für jeden größeren Baugruppenblock ein reserviertes Skeleton und entscheide noch nicht endgültig zwischen eigener Konstruktion und Fertigteil.`;

export function buildRuntimeConfig(runtime: LocalAiRuntime = LOCAL_AI_RUNTIME_PROFILE.defaultRuntime) {
  return {
    runtime,
    model: LOCAL_AI_RUNTIME_PROFILE.model,
    options: {
      num_ctx: LOCAL_AI_RUNTIME_PROFILE.contextWindow,
      temperature: LOCAL_AI_RUNTIME_PROFILE.temperature,
      format: LOCAL_AI_RUNTIME_PROFILE.structuredOutput,
      num_gpu: "auto",
    },
    safety: {
      localOnly: true,
      confirmationBeforeCadMutation: true,
      cadFilesWritableByModel: false,
    },
    benchmark: {
      name: "skeleton-planung-deutsch-v1",
      prompt: CAD_BENCHMARK_PROMPT,
      expectedOutputFields: ["mainAssembly", "modules", "firstQuestions", "constructionEffort", "skeletonPolicy"],
    },
  };
}
