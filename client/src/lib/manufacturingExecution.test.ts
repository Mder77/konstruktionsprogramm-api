import { describe, expect, it } from "vitest";
import { buildDrawingPlans } from "./manufacturingDrawings";
import { buildManufacturingExecutionManifest } from "./manufacturingExecution";
import { buildManufacturingJournal } from "./manufacturingJournal";
import { buildManufacturingOrders } from "./manufacturingOrders";

describe("manufacturing execution manifest", () => {
  it("classifies BOM rows and stays pending before human approval", () => {
    const journal = buildManufacturingJournal("Industrieanlage", "Kraftwerk", [], [{ fileName: "Rahmen.iam", kind: "assembly" }, { fileName: "Lager.ipt", kind: "purchased_part" }]);
    const plans = buildDrawingPlans(journal.rows);
    const manifest = buildManufacturingExecutionManifest(journal, plans, buildManufacturingOrders(journal.rows, journal.projectName));
    expect(manifest.approval).toBe("pending");
    expect(manifest.classification.find(row => row.fileName === "Lager.ipt")?.type).toBe("purchased_part");
    expect(manifest.requiredHumanChecks).toContain("Baugruppenstückliste und Mengen prüfen");
  });

  it("becomes executable only after every classification is approved", () => {
    const journal = buildManufacturingJournal("Industrieanlage", "Kraftwerk", [], [{ fileName: "Rahmen.iam", kind: "assembly" }, { fileName: "Blech.ipt", kind: "sheet_metal" }]);
    const approved = { ...journal, rows: journal.rows.map(row => ({ ...row, status: "approved" as const, materialApproved: true })) };
    const manifest = buildManufacturingExecutionManifest(approved, buildDrawingPlans(approved.rows), buildManufacturingOrders(approved.rows, approved.projectName));
    expect(manifest.approval).toBe("approved");
    expect(manifest.classification.every(row => row.approved)).toBe(true);
  });
});
