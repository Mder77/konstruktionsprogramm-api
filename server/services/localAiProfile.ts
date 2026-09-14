export type LocalAiHardwareProfile = {
  ramGb: number;
  gpuDetected: boolean;
  gpuTier: "unknown" | "entry" | "mid" | "high";
  gpuModel?: string;
  vramGb?: number;
  cpuModel?: string;
  cpuGhz?: number;
  ssdFreeGb?: number;
};

export const REQUIRED_LOCAL_AI_PROFILE = {
  minRamGb: 32,
  minGpuTier: "mid" as const,
  primaryModel: "Qwen3-14B-quantized",
  speechModel: "Whisper-local",
  visionModel: "separate-local-vision-model",
  runtimeOptions: ["ollama", "llama.cpp"] as const,
};

export function assessLocalAiHardware(profile: LocalAiHardwareProfile) {
  const warnings: string[] = [];
  if (profile.ramGb < REQUIRED_LOCAL_AI_PROFILE.minRamGb) {
    warnings.push(`Mindestens ${REQUIRED_LOCAL_AI_PROFILE.minRamGb} GB RAM erforderlich.`);
  }
  if (!profile.gpuDetected) warnings.push("Keine geeignete GPU erkannt.");
  if (profile.gpuDetected && profile.gpuTier !== "mid" && profile.gpuTier !== "high") {
    warnings.push("Mindestens eine mittelklassefähige GPU wird vorausgesetzt.");
  }
  if (profile.vramGb !== undefined && profile.vramGb < 12) {
    warnings.push("Für das lokale 14B-Modell werden vorzugsweise mindestens 12 GB VRAM benötigt.");
  }

  return {
    productionReady: warnings.length === 0,
    warnings,
    selectedProfile: REQUIRED_LOCAL_AI_PROFILE,
  };
}
