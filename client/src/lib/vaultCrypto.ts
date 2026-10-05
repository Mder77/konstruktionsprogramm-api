export type EncryptedVaultEnvelope = { format: "konstruktionsprogramm.encrypted-vault.v1"; algorithm: "AES-GCM"; keyDerivation: "PBKDF2-SHA-256"; iterations: number; salt: string; iv: string; ciphertext: string };

function bytesToBase64(bytes: Uint8Array) { let binary = ""; bytes.forEach(byte => { binary += String.fromCharCode(byte); }); return btoa(binary); }
function base64ToBytes(value: string) { return Uint8Array.from(atob(value), char => char.charCodeAt(0)); }

export async function encryptVaultPayload(payload: string, passphrase: string, cryptoApi: Crypto = crypto): Promise<EncryptedVaultEnvelope> {
  if (passphrase.length < 12) throw new Error("Vault-Passphrase muss mindestens 12 Zeichen enthalten.");
  const encoder = new TextEncoder(); const salt = cryptoApi.getRandomValues(new Uint8Array(16)); const iv = cryptoApi.getRandomValues(new Uint8Array(12)); const iterations = 310000;
  const material = await cryptoApi.subtle.importKey("raw", encoder.encode(passphrase), "PBKDF2", false, ["deriveKey"]);
  const key = await cryptoApi.subtle.deriveKey({ name: "PBKDF2", salt, iterations, hash: "SHA-256" }, material, { name: "AES-GCM", length: 256 }, false, ["encrypt"]);
  const ciphertext = await cryptoApi.subtle.encrypt({ name: "AES-GCM", iv }, key, encoder.encode(payload));
  return { format: "konstruktionsprogramm.encrypted-vault.v1", algorithm: "AES-GCM", keyDerivation: "PBKDF2-SHA-256", iterations, salt: bytesToBase64(salt), iv: bytesToBase64(iv), ciphertext: bytesToBase64(new Uint8Array(ciphertext)) };
}

export async function decryptVaultPayload(envelope: EncryptedVaultEnvelope, passphrase: string, cryptoApi: Crypto = crypto): Promise<string> {
  if (envelope.format !== "konstruktionsprogramm.encrypted-vault.v1" || envelope.algorithm !== "AES-GCM") throw new Error("Ungültiges oder nicht unterstütztes Vault-Format.");
  const encoder = new TextEncoder(); const material = await cryptoApi.subtle.importKey("raw", encoder.encode(passphrase), "PBKDF2", false, ["deriveKey"]);
  const key = await cryptoApi.subtle.deriveKey({ name: "PBKDF2", salt: base64ToBytes(envelope.salt), iterations: envelope.iterations, hash: "SHA-256" }, material, { name: "AES-GCM", length: 256 }, false, ["decrypt"]);
  try { const plaintext = await cryptoApi.subtle.decrypt({ name: "AES-GCM", iv: base64ToBytes(envelope.iv) }, key, base64ToBytes(envelope.ciphertext)); return new TextDecoder().decode(plaintext); } catch { throw new Error("Vault konnte nicht entschlüsselt werden: Passphrase oder Inhalt ungültig."); }
}
