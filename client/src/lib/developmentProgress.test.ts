import { describe, expect, it } from "vitest";
import { calculateDevelopmentProgress } from "./developmentProgress";
import { buildProductionHandoff } from "./productionHandoff";

describe("development progress", () => {
  it("calculates weighted progress", () => {
    const result = calculateDevelopmentProgress([{ id: "a", title: "A", area: "x", weight: 10, status: "completed", delivered: [], remaining: [] }, { id: "b", title: "B", area: "x", weight: 10, status: "planned", delivered: [], remaining: [] }]);
    expect(result.percent).toBe(50);
  });
  it("maps semantic files to review-required manufacturing outputs", () => {
    const result = buildProductionHandoff("Demo", ["AP-0537_abstandsblech_links_duenn.ipt", "AP-0538_halterung_rechts.ipt"]);
    expect(result.files[0]?.discipline).toBe("laser_cutting");
    expect(result.files[0]?.status).toBe("review_required");
    expect(result.gates.length).toBeGreaterThan(3);
  });
});
