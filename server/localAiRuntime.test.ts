import { describe, expect, it } from "vitest";
import { buildRuntimeConfig, CAD_BENCHMARK_PROMPT, evaluateBenchmark, LOCAL_AI_RUNTIME_PROFILE, LOCAL_INSTALL_STEPS, LOCAL_WHISPER_PROFILE } from "./services/localAiRuntime";

describe("local AI runtime", () => {
  it("configures a local quantized Qwen profile with safe CAD boundaries", () => {
    const config = buildRuntimeConfig("ollama");
    expect(config.model).toBe("qwen3:14b");
    expect(config.options.format).toBe("json_schema");
    expect(config.safety.localOnly).toBe(true);
    expect(config.safety.cadFilesWritableByModel).toBe(false);
    expect(LOCAL_AI_RUNTIME_PROFILE.quantization).toBe("Q4_K_M");
  });

  it("contains local installation and German Whisper settings", () => {
    expect(LOCAL_INSTALL_STEPS).toHaveLength(4);
    expect(LOCAL_INSTALL_STEPS[2]?.command).toContain("ollama pull");
    expect(LOCAL_WHISPER_PROFILE.language).toBe("de");
    expect(LOCAL_WHISPER_PROFILE.autoStart).toBe(true);
    expect(LOCAL_WHISPER_PROFILE.listenAddress).toBe("127.0.0.1:8178");
    expect(LOCAL_WHISPER_PROFILE.endpoint).toContain("/transcribe");
    expect(LOCAL_WHISPER_PROFILE.allowedExecutables).toContain("whisper-server.exe");
    expect(CAD_BENCHMARK_PROMPT).toContain("24 wiederholbaren Servereinheiten");
  });

  it("passes a complete structured benchmark result", () => {
    const result = evaluateBenchmark(JSON.stringify({ mainAssembly: "Industrieanlage", modules: [{ name: "Container" }, { name: "Serverraum" }, { name: "Server" }], firstQuestions: [], constructionEffort: [], skeletonPolicy: "required_for_large_assemblies" }));
    expect(result.status).toBe("passed");
    expect(result.score).toBe(100);
  });

  it("requires review for incomplete or invalid output", () => {
    expect(evaluateBenchmark("not-json").status).toBe("failed");
    expect(evaluateBenchmark(JSON.stringify({ modules: [] })).status).toBe("needs_review");
  });
});
