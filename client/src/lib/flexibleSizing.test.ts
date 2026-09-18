import { describe, expect, it } from "vitest";
import { calculateFlexibleSizing, calculatePressureVesselPreliminary } from "./flexibleSizing";

describe("flexible sizing", () => {
  it("calculates wall and nozzle opening parameters", () => {
    const result = calculatePressureVesselPreliminary({ designPressureBar: 10, designTemperatureC: 120, internalDiameterMm: 1000, materialAllowableStressMpa: 120, weldEfficiency: 0.85, corrosionAllowanceMm: 2, nozzleOutsideDiameterMm: 114, nozzleNeckLengthMm: 150, nozzleCount: 2, safetyFactor: 1.5 });
    expect(result.status).toBe("preliminary_only");
    expect(result.wallThicknessMm).toBeGreaterThan(0);
    expect(result.openingDiameterMm).toBeGreaterThan(114);
    expect(result.cadParameters.Nozzle_OpeningDiameter_mm).toBeGreaterThan(0);
  });
  it("returns domain questions and warnings", () => {
    const result = calculateFlexibleSizing("pressure_vessel", { designPressureBar: 10, designTemperatureC: 120, internalDiameterMm: 1000, materialAllowableStressMpa: 120, weldEfficiency: 0.85, corrosionAllowanceMm: 2, nozzleOutsideDiameterMm: 114, nozzleNeckLengthMm: 150, nozzleCount: 2, safetyFactor: 1.5 });
    expect(result.nextQuestions.some(question => question.includes("Norm"))).toBe(true);
    expect(result.warnings.length).toBeGreaterThan(1);
  });
});
