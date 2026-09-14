import { describe, expect, it } from "vitest";
import { assessOllamaInstallation } from "./services/ollamaInstaller";

describe("Ollama installer state", () => {
  it("opens installation when Ollama is missing", () => {
    expect(assessOllamaInstallation().state).toBe("missing");
    expect(assessOllamaInstallation().action).toBe("open_installer");
  });

  it("does nothing when installed and current", () => {
    const result = assessOllamaInstallation("0.6.2", "0.6.0");
    expect(result.state).toBe("installed");
    expect(result.action).toBe("none");
  });

  it("opens updater when installed version is too old", () => {
    const result = assessOllamaInstallation("0.5.0", "0.6.0");
    expect(result.state).toBe("update_required");
    expect(result.action).toBe("open_updater");
  });
});
