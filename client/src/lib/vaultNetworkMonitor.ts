export type VaultNetworkDecision = "allow_local" | "allow_approved_reference" | "block_customer_knowledge" | "block_unknown";
export type VaultNetworkEvent = { id: string; url: string; decision: VaultNetworkDecision; reason: string; at: string; dataClass: "none" | "customer_knowledge" | "approved_reference" | "unknown" };
export type VaultNetworkPolicy = { localHosts: string[]; approvedReferenceHosts: string[]; blockCustomerKnowledgeByDefault: true };

export const DEFAULT_VAULT_NETWORK_POLICY: VaultNetworkPolicy = { localHosts: ["127.0.0.1", "localhost", "::1"], approvedReferenceHosts: [], blockCustomerKnowledgeByDefault: true };

export function evaluateVaultRequest(url: string, dataClass: VaultNetworkEvent["dataClass"], policy: VaultNetworkPolicy = DEFAULT_VAULT_NETWORK_POLICY): Omit<VaultNetworkEvent, "id" | "at"> {
  let host = ""; try { host = new URL(url).hostname; } catch { return { url, dataClass, decision: "block_unknown", reason: "Ungültige oder unbekannte Zieladresse." }; }
  if (policy.localHosts.includes(host)) return { url, dataClass, decision: "allow_local", reason: "Lokaler Endpunkt; kein externer Datenabfluss." };
  if (dataClass === "customer_knowledge" && policy.blockCustomerKnowledgeByDefault) return { url, dataClass, decision: "block_customer_knowledge", reason: "Kundenwissen darf den lokalen Vault standardmäßig nicht verlassen." };
  if (dataClass === "approved_reference" && policy.approvedReferenceHosts.includes(host)) return { url, dataClass, decision: "allow_approved_reference", reason: "Freigegebene Referenzquelle." };
  return { url, dataClass, decision: "block_unknown", reason: "Zieladresse oder Datenklasse nicht freigegeben." };
}

export function recordVaultNetworkEvent(events: VaultNetworkEvent[], result: Omit<VaultNetworkEvent, "id" | "at">, now = new Date()): VaultNetworkEvent[] { return [...events, { ...result, id: `network-${Date.now()}-${events.length}`, at: now.toISOString() }]; }
