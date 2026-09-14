import { describe, expect, it } from "vitest";
import { suggestModules } from "./skeletonPlanner";

describe("skeleton planner description parser", () => {
  it("recognizes environments, repeatable servers and high-effort interfaces", () => {
    const modules = suggestModules("Container mit Serverraum, Regalen und 24 Servern; Abluftleitung zum Industriekamin und Stromanbindung zur Trafostation.");
    expect(modules.map(module => module.name)).toEqual(expect.arrayContaining(["Container", "Serverraum", "Server", "Industriekamin", "Trafostation"]));
    expect(modules.find(module => module.name === "Server")?.quantity).toBe(24);
    expect(modules.some(module => module.effort === "high")).toBe(true);
  });

  it("returns a controllable placeholder for an unclear description", () => {
    const modules = suggestModules("Eine neue Anlage soll entstehen.");
    expect(modules).toHaveLength(1);
    expect(modules[0]?.decision).toBe("skeleton");
  });
});
