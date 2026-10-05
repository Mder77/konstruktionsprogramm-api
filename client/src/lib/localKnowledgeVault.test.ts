import { describe, expect, it } from "vitest";
import { addVaultArtifact, blockExternalTransfer, createLocalArtifact, DEFAULT_VAULT_STATE, vaultSecuritySummary } from "./localKnowledgeVault";

describe("local knowledge vault", () => {
  it("classifies customer manufacturing knowledge and stores it locally", () => {
    const artifact = createLocalArtifact({ name: "Fertigungsrichtlinie_Lasern.pdf", size: 1200, type: "application/pdf" });
    const state = addVaultArtifact(DEFAULT_VAULT_STATE, artifact);
    expect(artifact.kind).toBe("manufacturing_guideline");
    expect(artifact.transferStatus).toBe("local_only");
    expect(state.events[0]?.destination).toBe("local_vault");
  });

  it("blocks outbound transfer and records an audit event", () => {
    const artifact = createLocalArtifact({ name: "Kunden_Auslegung.pdf", size: 100, type: "application/pdf" });
    const state = blockExternalTransfer(addVaultArtifact(DEFAULT_VAULT_STATE, artifact), artifact.id);
    expect(state.artifacts[0]?.transferStatus).toBe("blocked_external");
    expect(vaultSecuritySummary(state).outboundKnowledgeAllowed).toBe(false);
    expect(vaultSecuritySummary(state).blockedTransfers).toBe(1);
  });
});
