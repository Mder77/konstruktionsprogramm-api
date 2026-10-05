import { describe, expect, it } from "vitest";
import { decryptVaultPayload, encryptVaultPayload } from "./vaultCrypto";
import { evaluateVaultRequest, recordVaultNetworkEvent } from "./vaultNetworkMonitor";

describe("encrypted local vault", () => {
  it("encrypts and decrypts without storing the passphrase", async () => {
    const envelope = await encryptVaultPayload('{"customer":"local"}', "eine-lange-test-passphrase");
    expect(envelope.algorithm).toBe("AES-GCM");
    expect(await decryptVaultPayload(envelope, "eine-lange-test-passphrase")).toBe('{"customer":"local"}');
    await expect(decryptVaultPayload(envelope, "falsche-passphrase")).rejects.toThrow();
  });

  it("requires a strong enough vault passphrase", async () => {
    await expect(encryptVaultPayload("data", "kurz")).rejects.toThrow("mindestens 12");
  });

  it("blocks customer knowledge on external targets and audits the decision", () => {
    const result = evaluateVaultRequest("https://example.com/upload", "customer_knowledge");
    expect(result.decision).toBe("block_customer_knowledge");
    const events = recordVaultNetworkEvent([], result);
    expect(events[0]?.decision).toBe("block_customer_knowledge");
  });
});
