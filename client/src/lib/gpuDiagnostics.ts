import { hardwareFromGpus, type GpuDevice, type HardwareProfile } from "./multiAgentOrchestrator";

export type OllamaLoadedModel = { name: string; sizeGb?: number; processor: string; until?: string };

function parseGb(value: string) {
  const match = value.trim().match(/([\d.]+)\s*(MiB|GiB|MB|GB)?/i);
  if (!match) return 0;
  const amount = Number(match[1]);
  return /mib|mb/i.test(match[2] ?? "") ? amount / 1024 : amount;
}

export function parseNvidiaSmiCsv(output: string, systemRamGb = 64): HardwareProfile {
  const gpus: GpuDevice[] = output.split(/\r?\n/).map((line, index) => line.trim()).filter(Boolean).map((line, index) => {
    const [name, total, free] = line.split(",").map(value => value.trim());
    return { id: `nvidia-${index}`, name: name || `NVIDIA GPU ${index + 1}`, vendor: "nvidia" as const, vramGb: parseGb(total || "0"), availableVramGb: parseGb(free || total || "0"), detected: true };
  }).filter(gpu => gpu.vramGb > 0);
  return hardwareFromGpus(gpus, systemRamGb, "runtime_detection");
}

export function parseOllamaPs(output: string): OllamaLoadedModel[] {
  return output.split(/\r?\n/).map(line => line.trim()).filter(Boolean).slice(1).map(line => {
    const columns = line.split(/\s{2,}/);
    return { name: columns[0] ?? "unknown", sizeGb: columns[2] ? parseGb(columns[2]) : undefined, processor: columns[3] ?? "unknown", until: columns[4] };
  });
}

export function buildHardwareDiagnosticReport(hardware: HardwareProfile, loadedModels: OllamaLoadedModel[]) {
  const totalVramGb = hardware.gpus.reduce((sum, gpu) => sum + gpu.vramGb, 0);
  const freeVramGb = hardware.gpus.reduce((sum, gpu) => sum + (gpu.availableVramGb ?? gpu.vramGb), 0);
  return { systemRamGb: hardware.systemRamGb, gpuCount: hardware.gpus.length, totalVramGb, freeVramGb, loadedModels, parallelModelLoadingLikely: hardware.gpus.some(gpu => (gpu.availableVramGb ?? gpu.vramGb) >= 10) && hardware.gpus.length > 1, warnings: [hardware.gpus.length === 1 ? "Nur eine GPU erkannt; parallele Agenten teilen sich diese GPU." : "Mehrere GPUs erkannt; Agenten können getrennt zugewiesen werden.", freeVramGb < 16 ? "Freier VRAM ist knapp; Modelle werden möglicherweise nacheinander geladen." : "Freier VRAM für den Prototyp ausreichend; tatsächliche Modellgrößen prüfen."] };
}
