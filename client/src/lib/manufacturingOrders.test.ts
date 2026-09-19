import { describe, expect, it } from "vitest";
import { buildManufacturingJournal } from "./manufacturingJournal";
import { buildManufacturingOrder, buildManufacturingOrders } from "./manufacturingOrders";

describe("manufacturing orders", () => {
  it("creates a QR-enabled cutting order without requiring a drawing", () => {
    const row = buildManufacturingJournal("Demo", "frame", [], [{ fileName: "Profile_Rohmaterial.ipt", kind: "raw_stock" }]).rows[0]!;
    const order = buildManufacturingOrder({ ...row, drawingOutputs: [] }, "Demo");
    expect(order.kind).toBe("cutting_order");
    expect(order.pdfFile).toContain("cutting_order.pdf");
    expect(order.qrPayload).toContain("konstruktionsprogramm://auftrag");
    expect(order.instructions.some(value => value.includes("Zuschnittmaß"))).toBe(true);
  });

  it("creates a purchase specification instead of a manufacturing order", () => {
    const row = buildManufacturingJournal("Demo", "frame", [], [{ fileName: "Motor.ipt", kind: "purchased_part" }]).rows[0]!;
    const order = buildManufacturingOrder(row, "Demo");
    expect(order.kind).toBe("purchase_specification");
    expect(order.instructions).toContain("Spezifikation und Lieferumfang prüfen");
  });

  it("creates one work order per in-house journal row", () => {
    const rows = buildManufacturingJournal("Demo", "frame", [], [{ fileName: "Plate.ipt", kind: "sheet_metal" }, { fileName: "Shaft.ipt", kind: "turned_part" }]).rows;
    const orders = buildManufacturingOrders(rows, "Demo");
    expect(orders).toHaveLength(2);
    expect(orders.every(order => order.kind === "work_order")).toBe(true);
    expect(orders.every(order => order.workCenter.length > 0)).toBe(true);
  });
});
