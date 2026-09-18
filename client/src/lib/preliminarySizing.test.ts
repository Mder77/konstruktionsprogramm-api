import { describe, expect, it } from "vitest";
import { calculatePreliminarySizing } from "./preliminarySizing";

describe("preliminary sizing", () => {
  it("returns reproducible loads and CAD parameters", () => {
    const result = calculatePreliminarySizing({ vehicleMassKg: 900, payloadKg: 500, wheelbaseMm: 2000, trackMm: 1400, speedKmh: 6, steeringAxleLengthMm: 300, steeringAxleOuterDiameterMm: 45, steeringAxleYieldStrengthMpa: 355, frameSectionModulusCm3: 80, frameAllowableStressMpa: 235, dynamicFactor: 2, safetyFactor: 2 });
    expect(result.status).toBe("preliminary_only");
    expect(result.loads.designMassKg).toBe(1400);
    expect(result.cadParameters.SteeringAxle_Diameter_mm).toBeGreaterThan(0);
    expect(result.warnings[0]).toContain("kein Festigkeitsnachweis");
  });
  it("warns when the simplified utilization exceeds one", () => {
    const result = calculatePreliminarySizing({ vehicleMassKg: 10000, payloadKg: 10000, wheelbaseMm: 2000, trackMm: 1400, speedKmh: 6, steeringAxleLengthMm: 1000, steeringAxleOuterDiameterMm: 20, steeringAxleYieldStrengthMpa: 100, frameSectionModulusCm3: 1, frameAllowableStressMpa: 50, dynamicFactor: 3, safetyFactor: 2 });
    expect(result.warnings.some(warning => warning.includes("Lenkachsquerschnitt"))).toBe(true);
    expect(result.warnings.some(warning => warning.includes("Rahmenquerschnitt"))).toBe(true);
  });
});
