export type CopyAction = "copy" | "reuse" | "external" | "new_variant";
export type CopyMode = "independent" | "reuse_standards";
export type CopyFileType =
  | "assembly"
  | "part"
  | "skeleton"
  | "drawing"
  | "excel"
  | "ilogic"
  | "document"
  | "standard_part"
  | "manufacturer_part";

export type CopySourceItem = {
  sourceFileId?: number;
  sourceFileName: string;
  sourceRelativePath: string;
  fileType: CopyFileType;
  isStandardPart?: boolean;
  action?: CopyAction;
};

const RESERVED_NAMES = /[<>:"/\\|?*\u0000-\u001f]/g;

export function normalizeFileStem(value: string) {
  return value
    .replace(/\.[^.]+$/, "")
    .replace(RESERVED_NAMES, "_")
    .replace(/\s+/g, "_")
    .replace(/_+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 150) || "Bauteil";
}

export function extensionOf(fileName: string) {
  const match = fileName.match(/(\.[^.]+)$/);
  return match?.[1] ?? "";
}

export function generateEightDigitNumbers(count: number, seed = Date.now()) {
  const start = 10_000_000 + Math.abs(seed) % 80_000_000;
  return Array.from({ length: count }, (_, index) => String(start + index).padStart(8, "0"));
}

export function suggestTargetFileName(sourceFileName: string, targetName: string, fileNumber?: string | null) {
  const suffix = normalizeFileStem(targetName).split("_").pop() || "Variante";
  const stem = normalizeFileStem(sourceFileName).replace(/_(A|B|C|D|E)$/i, "");
  const numberPrefix = fileNumber ? `${fileNumber}_` : "";
  return `${numberPrefix}${stem}_${suffix}${extensionOf(sourceFileName)}`;
}

export function buildCopyPlan(sourceItems: CopySourceItem[], targetName: string, copyMode: CopyMode) {
  const copyItems = sourceItems.filter(item => {
    const action = item.action ?? (copyMode === "reuse_standards" && item.isStandardPart ? "reuse" : "copy");
    return action === "copy" || action === "new_variant";
  });
  const numbers = generateEightDigitNumbers(copyItems.filter(item => !item.isStandardPart).length);
  let numberIndex = 0;

  return sourceItems.map((item, index) => {
    const action = item.action ?? (copyMode === "reuse_standards" && item.isStandardPart ? "reuse" : "copy");
    const targetFileNumber = action === "reuse" || action === "external" || item.isStandardPart
      ? null
      : numbers[numberIndex++];
    return {
      sourceFileId: item.sourceFileId,
      sourceFileName: item.sourceFileName,
      sourceRelativePath: item.sourceRelativePath,
      targetFileNumber,
      targetFileName: suggestTargetFileName(item.sourceFileName, targetName, targetFileNumber),
      targetRelativePath: `${normalizeFileStem(targetName)}/${suggestTargetFileName(item.sourceFileName, targetName, targetFileNumber)}`,
      fileType: item.fileType,
      action,
      referenceStatus: "pending" as const,
      validationMessage: item.isStandardPart && action === "copy"
        ? "Normteil ist als Kopie markiert; Nummernvergabe bitte kontrollieren."
        : null,
      sortOrder: index,
    };
  });
}

export function validateCopyPlan(items: Array<{ targetFileName: string; targetFileNumber?: string | null; action: CopyAction }>) {
  const errors: string[] = [];
  const names = new Set<string>();
  const numbers = new Set<string>();

  for (const item of items) {
    if (!item.targetFileName.trim()) errors.push("Mindestens ein Zieldateiname ist leer.");
    const normalizedName = item.targetFileName.toLowerCase();
    if (names.has(normalizedName)) errors.push(`Doppelter Zieldateiname: ${item.targetFileName}`);
    names.add(normalizedName);

    if (item.action !== "reuse" && item.action !== "external") {
      if (!item.targetFileNumber || !/^\d{8}$/.test(item.targetFileNumber)) {
        errors.push(`Ungültige oder fehlende achtstellige Dateinummer: ${item.targetFileName}`);
      } else if (numbers.has(item.targetFileNumber)) {
        errors.push(`Doppelte Dateinummer: ${item.targetFileNumber}`);
      } else {
        numbers.add(item.targetFileNumber);
      }
    }
  }

  return { valid: errors.length === 0, errors };
}
