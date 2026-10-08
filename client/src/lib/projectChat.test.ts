import { describe, expect, it } from "vitest";
import { appendProjectMessage, approveLatestCommand, buildProjectChatExport, classifyProjectMessage, createProjectChat } from "./projectChat";

describe("project chat", () => {
  it("classifies research, construction, visualization and audio requests", () => {
    expect(classifyProjectMessage("Recherchiere die Containerabmessungen")).toBe("research");
    expect(classifyProjectMessage("Erstelle das Container-Skeleton in Inventor")).toBe("construction");
    expect(classifyProjectMessage("Erzeuge eine Kamerafahrt in 3ds Max")).toBe("visualization");
    expect(classifyProjectMessage("Füge Schritte und Industriegeräusche hinzu")).toBe("audio");
  });

  it("keeps research separate and requires approval for construction", () => {
    let state = createProjectChat("Rechenzentrum");
    state = appendProjectMessage(state, { role: "user", text: "Recherchiere Containerabmessungen", now: new Date("2026-10-08T00:00:00Z") });
    state = appendProjectMessage(state, { role: "user", text: "Erstelle ein Container-Skeleton", now: new Date("2026-10-08T00:01:00Z") });
    expect(state.researchFacts).toHaveLength(1);
    expect(state.commands).toHaveLength(1);
    expect(state.messages[1]?.status).toBe("draft");
    state = approveLatestCommand(state);
    expect(state.messages[1]?.status).toBe("approved");
    expect(state.approvals).toHaveLength(1);
  });

  it("exports local-only policy metadata", () => {
    const exportData = buildProjectChatExport(createProjectChat("Projekt"));
    expect(exportData.exportPolicy.localOnlyByDefault).toBe(true);
    expect(exportData.exportPolicy.humanApprovalRequired).toBe(true);
    expect(exportData.exportPolicy.sourceGeometryIncluded).toBe(false);
  });
});
