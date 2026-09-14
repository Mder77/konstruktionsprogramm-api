import { describe, expect, it } from "vitest";
import { buildRuntimeConfig, CAD_BENCHMARK_PROMPT, LOCAL_AI_RUNTIME_PROFILE } from "./services/localAiRuntime";

describe("local AI runtime", () => {
  it("configures a local quantized Qwen profile with safe CAD boundaries", () => {
    const config = buildRuntimeConfig("ollama");
    expect(config.model).toBe("qwen3:14b");
    expect(config.options.format).toBe("json_schema");
    expect(config.safety.localOnly).toBe(true);
    expect(config.safety.cadFilesWritableByModel).toBe(false);
    expect(LOCAL_AI_RUNTIME_PROFILE.quantization).toBe("Q4_K_M");
  });

  it("contains the German skeleton benchmark scenario", () => {
    expect(CAD_BENCHMARK_PROMPT).toContain("24 wiederholbaren Servereinheiten");
    expect(CAD_BENCHMARK_PROMPT).toContain("Skeleton-Architektur");
  });
});
