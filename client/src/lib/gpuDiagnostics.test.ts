import { describe, expect, it } from "vitest";
import { buildHardwareDiagnosticReport, parseNvidiaSmiCsv, parseOllamaPs } from "./gpuDiagnostics";

describe("GPU diagnostics", () => {
  it("parses one or multiple NVIDIA GPUs from nvidia-smi CSV output", () => {
    const hardware = parseNvidiaSmiCsv("NVIDIA RTX A5000 Laptop GPU, 16 GiB, 12 GiB\nNVIDIA RTX 3090, 24 GiB, 20 GiB", 64);
    expect(hardware.source).toBe("runtime_detection");
    expect(hardware.gpus).toHaveLength(2);
    expect(hardware.gpus[1]?.vramGb).toBe(24);
    expect(hardware.gpus[0]?.availableVramGb).toBe(12);
  });

  it("parses loaded model status from ollama ps", () => {
    const models = parseOllamaPs("NAME  ID  SIZE  PROCESSOR  UNTIL\nqwen3:14b  abc  9.2 GB  100% GPU  4 minutes from now");
    expect(models[0]).toMatchObject({ name: "qwen3:14b", processor: "100% GPU" });
  });

  it("reports whether parallel loading is likely, without promising it", () => {
    const hardware = parseNvidiaSmiCsv("RTX 3090, 24 GiB, 20 GiB\nRTX 4000, 16 GiB, 12 GiB");
    const report = buildHardwareDiagnosticReport(hardware, []);
    expect(report.parallelModelLoadingLikely).toBe(true);
    expect(report.warnings[0]).toContain("Mehrere GPUs");
  });
});
