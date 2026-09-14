import { describe, expect, it } from "vitest";
import { shouldBlockConstructionAction } from "./services/securityBoundary";

describe("security boundary", () => {
  it("blocks restricted and blocked decisions", () => {
    expect(shouldBlockConstructionAction({ decision: "restrict", reasonCode: "ANOMALY" })).toBe(true);
    expect(shouldBlockConstructionAction({ decision: "block", reasonCode: "ANOMALY" })).toBe(true);
  });

  it("keeps warnings and allowed decisions non-blocking", () => {
    expect(shouldBlockConstructionAction({ decision: "warn", reasonCode: "NEW_DEVICE" })).toBe(false);
    expect(shouldBlockConstructionAction({ decision: "allow", reasonCode: "NORMAL" })).toBe(false);
  });
});
