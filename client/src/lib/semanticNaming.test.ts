import { describe, expect, it } from "vitest";
import { buildSemanticFileName, suggestSemanticName, validateSemanticFileNames } from "./semanticNaming";

describe("semantic naming", () => {
  it("recognizes purpose and compact features", () => {
    const result = suggestSemanticName("Abstandsblech links dünn");
    expect(result.purpose).toBe("abstandsblech");
    expect(result.feature).toBe("links");
    expect(buildSemanticFileName("AP-0537", result)).toBe("AP-0537_abstandsblech_links.ipt");
  });
  it("detects duplicate names before release", () => {
    expect(validateSemanticFileNames(["AP-1_rahmen.ipt", "AP-1_Rahmen.ipt"])).toEqual(["AP-1_Rahmen.ipt"]);
  });
});
