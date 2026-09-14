import { describe, expect, it } from "vitest";
import { buildCopyPlan, generateEightDigitNumbers, validateCopyPlan } from "./services/copyPlan";

describe("copy plan", () => {
  it("generates unique eight digit numbers", () => {
    const numbers = generateEightDigitNumbers(4, 12345);
    expect(numbers).toHaveLength(4);
    expect(numbers.every(number => /^\d{8}$/.test(number))).toBe(true);
    expect(new Set(numbers).size).toBe(4);
  });

  it("keeps standard parts reusable in reuse_standards mode", () => {
    const plan = buildCopyPlan(
      [
        {
          sourceFileName: "Rahmen_A.iam",
          sourceRelativePath: "02_Baugruppen/Rahmen_A.iam",
          fileType: "assembly",
        },
        {
          sourceFileName: "Lager_6205.ipt",
          sourceRelativePath: "Normteile/Lager_6205.ipt",
          fileType: "standard_part",
          isStandardPart: true,
        },
      ],
      "Rahmen_B",
      "reuse_standards",
    );

    expect(plan[0]?.targetFileNumber).toMatch(/^\d{8}$/);
    expect(plan[1]?.action).toBe("reuse");
    expect(plan[1]?.targetFileNumber).toBeNull();
  });

  it("detects duplicate target names and missing numbers", () => {
    const result = validateCopyPlan([
      { targetFileName: "24010001_Rahmen.iam", targetFileNumber: "24010001", action: "copy" },
      { targetFileName: "24010001_Rahmen.iam", targetFileNumber: null, action: "copy" },
    ]);
    expect(result.valid).toBe(false);
    expect(result.errors.length).toBeGreaterThan(1);
  });
});
