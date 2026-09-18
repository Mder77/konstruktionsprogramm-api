import { describe, expect, it } from "vitest";
import { buildExcelIlogicTemplate, diffParameterSnapshots, summarizeChangeManagement } from "./changeManagement";

describe("change management", () => {
  it("detects changed dimensions and maps all downstream impacts", () => {
    const changes = diffParameterSnapshots({ Length: "2000 mm", Width: "1000 mm" }, { Length: "2200 mm", Width: "1000 mm" }, "manual", 2);
    expect(changes).toHaveLength(1);
    expect(changes[0]?.parameter).toBe("Length");
    expect(changes[0]?.impacts).toContain("file_journal");
    expect(summarizeChangeManagement(changes).automaticPropagation).toBe("planned_after_approval");
  });
  it("creates at least 30 text parameter mappings", () => {
    const template = buildExcelIlogicTemplate();
    expect(template.parameters).toHaveLength(30);
    expect(template.mappings[29]?.excelCell).toBe("B31");
    expect(template.mappings[0]?.inventorParameter).toBe("TextParameter01");
  });
});
