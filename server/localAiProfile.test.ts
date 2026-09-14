import { describe, expect, it } from "vitest";
import { assessLocalAiHardware } from "./services/localAiProfile";

describe("local AI hardware profile", () => {
  it("accepts the required workstation baseline", () => {
    const result = assessLocalAiHardware({ ramGb: 32, gpuDetected: true, gpuTier: "high", gpuModel: "NVIDIA RTX A5000 Laptop GPU", vramGb: 16, cpuModel: "Intel Core i7", cpuGhz: 2.5 });
    expect(result.productionReady).toBe(true);
    expect(result.selectedProfile.primaryModel).toBe("Qwen3-14B-quantized");
  });

  it("rejects insufficient RAM or GPU", () => {
    const result = assessLocalAiHardware({ ramGb: 16, gpuDetected: false, gpuTier: "unknown" });
    expect(result.productionReady).toBe(false);
    expect(result.warnings).toHaveLength(2);
  });

  it("rejects a GPU with too little VRAM for the selected local model", () => {
    const result = assessLocalAiHardware({ ramGb: 32, gpuDetected: true, gpuTier: "mid", vramGb: 8 });
    expect(result.productionReady).toBe(false);
    expect(result.warnings[0]).toContain("12 GB VRAM");
  });
});
