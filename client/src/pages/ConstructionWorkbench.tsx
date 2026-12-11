import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { DEFAULT_LOCAL_AI_SETTINGS, constructionPrompt, generateConstructionPlan, transcribeLocalWhisper, testOllama } from "@/lib/localAiClient";
import { Download, FileJson, Film, FolderOpen, Loader2, Mic, Play, ShieldCheck, Sparkles, Square, Wrench } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { useLocation } from "wouter";
import { getActiveProject, loadProjectRegistry, setActiveProject, upsertProject, type ProjectRegistryEntry } from "@/lib/projectRegistry";

type StepStatus = "offen" | "bereit" | "freigegeben";
type Plan = Record<string, unknown>;
type RecordingTarget = "brief" | "projectName";

const exampleBrief = "Erstelle eine große Industrieanlage mit einem 20-Fuß-Bürocontainer und Serverraum, 24 Servern, einem Wärmekraftwerk, isolierter Abgasleitung zu einem Industriekamin und Trafostation. Plane die Anlage als Skeleton-Baugruppe mit gemeinsamen Nullpunkten und bereite danach eine 3ds-Max-Szene mit Kamerafahrt, Materialien, Licht und passenden Geräusch-Cues vor.";

function downloadJson(name: string, payload: unknown) {
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = name;
  anchor.click();
  URL.revokeObjectURL(url);
}

export default function ConstructionWorkbench() {
  const [, navigate] = useLocation();
  const [projects, setProjects] = useState<ProjectRegistryEntry[]>(() => loadProjectRegistry());
  const [projectName, setProjectName] = useState(() => getActiveProject()?.name || "Industriecontainer_Kraftwerk");
  const [brief, setBrief] = useState(() => getActiveProject()?.description || exampleBrief);
  const [plan, setPlan] = useState<Plan | null>(null);
  const [busy, setBusy] = useState(false);
  const [recording, setRecording] = useState(false);
  const [recordingTarget, setRecordingTarget] = useState<RecordingTarget>("brief");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [localAiStatus, setLocalAiStatus] = useState<StepStatus>("bereit");
  const recorder = useRef<MediaRecorder | null>(null);
  const chunks = useRef<Blob[]>([]);

  const hasPlan = plan !== null;
  const planJson = useMemo(() => plan ? JSON.stringify(plan, null, 2) : "", [plan]);
  const manifestBase = useMemo(() => ({
    format: "konstruktionsprogramm.general-workflow.v1",
    projectName,
    humanReviewRequired: true,
    localOnlyByDefault: true,
    brief,
    skeletonPlan: plan,
    interfaces: ["inventor", "autocad", "excel_ilogic", "3dsmax", "audio", "manufacturing"],
    status: hasPlan ? "review_required" : "incomplete",
    generatedAt: new Date().toISOString(),
  }), [brief, hasPlan, plan, projectName]);

  async function checkLocalAi() {
    setBusy(true); setError("");
    try { const result = await testOllama(DEFAULT_LOCAL_AI_SETTINGS); setMessage(result.message); setLocalAiStatus(result.ok ? "bereit" : "offen"); }
    catch (e) { setError(e instanceof Error ? e.message : "Lokale KI konnte nicht geprüft werden."); setLocalAiStatus("offen"); }
    finally { setBusy(false); }
  }

  async function analyzeBrief() {
    if (!brief.trim()) return;
    setBusy(true); setError(""); setMessage("");
    try {
      const result = await generateConstructionPlan(DEFAULT_LOCAL_AI_SETTINGS, constructionPrompt(brief, undefined, projectName), undefined, projectName);
      setPlan(result.parsed);
      setMessage("Die lokale KI hat einen prüfpflichtigen Plan erzeugt. Noch wurde kein CAD- oder Renderauftrag ausgeführt.");
    } catch (e) { setError(e instanceof Error ? e.message : "Die lokale KI konnte den Plan nicht erzeugen."); }
    finally { setBusy(false); }
  }

  function createProject() {
    const active = getActiveProject();
    const project = { projectName: projectName.trim(), brief: brief.trim(), createdAt: active?.createdAt || new Date().toISOString(), status: "draft", localOnlyByDefault: true, humanReviewRequired: true };
    const entry = upsertProject({ id: active?.name === project.projectName ? active.id : `KP-${Date.now()}`, name: project.projectName || "Unbenannt", description: project.brief, createdAt: project.createdAt, manifestPaths: [`${project.projectName || "Unbenannt"}-gesamtauftrag.json`] });
    setActiveProject(entry.id);
    setProjects(loadProjectRegistry());
    localStorage.setItem("konstruktionsprogramm.active-project.v1", JSON.stringify(project));
    setMessage(`Vorhaben „${entry.name}“ wurde lokal gespeichert. Die Beschreibung kann später erweitert werden.`);
  }

  async function startRecording(target: RecordingTarget = "brief") {
    if (!navigator.mediaDevices?.getUserMedia) { setError("Dieser Windows-/Browser-Kontext unterstützt keine Mikrofonaufnahme."); return; }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      chunks.current = [];
      mediaRecorder.ondataavailable = event => { if (event.data.size) chunks.current.push(event.data); };
      mediaRecorder.onstop = async () => {
        stream.getTracks().forEach(track => track.stop()); setBusy(true); setError("");
        try {
          const transcript = await transcribeLocalWhisper(DEFAULT_LOCAL_AI_SETTINGS, new Blob(chunks.current, { type: "audio/webm" }));
          if (recordingTarget === "projectName") setProjectName(transcript);
          else setBrief(transcript);
          setMessage(recordingTarget === "projectName" ? "Gesprochener Projektname übernommen." : "Whisper-Transkript übernommen. Bitte vor der KI-Analyse prüfen.");
        }
        catch (e) { setError(e instanceof Error ? e.message : "Whisper konnte die Aufnahme nicht verarbeiten."); }
        finally { setBusy(false); }
      };
      recorder.current = mediaRecorder; setRecordingTarget(target); mediaRecorder.start(); setRecording(true);
    } catch { setError("Mikrofonzugriff wurde nicht erteilt."); }
  }

  function stopRecording() { recorder.current?.stop(); recorder.current = null; setRecording(false); }

  return (
    <div className="min-h-screen bg-[#f5f7fa] text-[#17202b]">
      <header className="flex min-h-16 flex-wrap items-center justify-between gap-3 border-b border-[#dce3ea] bg-white px-6 py-3">
        <div className="flex items-center gap-3"><div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#173b57] text-white"><Wrench className="h-4 w-4" /></div><div><p className="text-[11px] font-semibold uppercase tracking-[0.19em] text-[#6b7b89]">Konstruktionsprogramm</p><h1 className="text-[17px] font-semibold">Genereller Konstruktionsarbeitsbereich</h1></div></div>
        <div className="flex flex-wrap items-center justify-end gap-2"><Badge variant="outline" className="border-[#bad7c6] bg-[#f2fbf5] text-[#28734b]">Lokale KI · {DEFAULT_LOCAL_AI_SETTINGS.model}</Badge><Button variant="outline" size="sm" onClick={() => navigate("/projektchat")}><Sparkles className="mr-2 h-4 w-4" />Projektchat</Button><Button variant="outline" size="sm" onClick={() => navigate("/lokale-ki/verbinden")}><ShieldCheck className="mr-2 h-4 w-4" />KI verbinden</Button><Button variant="outline" size="sm" onClick={() => navigate("/skeleton-planer")}><Wrench className="mr-2 h-4 w-4" />Projekt- und Konstruktionsarbeitsbereich</Button><Button variant="outline" size="sm" onClick={() => navigate("/projektarbeitsbereich")}><FolderOpen className="mr-2 h-4 w-4" />Arbeitsbereich</Button></div>
      </header>
      <main className="mx-auto max-w-[1440px] space-y-6 p-6">
        <div><Badge variant="outline">Ein Dialog für Konstruktion, CAD, Visualisierung und Audio</Badge><h2 className="mt-3 text-3xl font-semibold tracking-tight text-[#18364a]">Vom gesprochenen Auftrag zur geprüften Übergabe</h2><p className="mt-2 max-w-4xl text-sm leading-6 text-[#6c7d89]">Dieses Programm ist nicht auf eine einzelne Demonstratorszene beschränkt. Die Beschreibung ist frei wählbar; die lokale KI fragt fehlende Daten ab, plant Skeletons und erzeugt prüfpflichtige Übergaben für die integrierten Fachmodule.</p><div className="mt-4 flex flex-wrap gap-2 rounded-lg border border-[#c9dce7] bg-[#eef7fb] p-3 text-xs text-[#29566c]"><span className="font-semibold">Direkte Arbeitswege:</span><button className="underline underline-offset-2 hover:text-[#173b57]" onClick={() => navigate("/projektchat")}>Projektchat</button><span>·</span><button className="underline underline-offset-2 hover:text-[#173b57]" onClick={() => navigate("/skeleton-planer")}>Projekt- und Konstruktionsarbeitsbereich</button><span>·</span><button className="underline underline-offset-2 hover:text-[#173b57]" onClick={() => navigate("/verarbeitungsjournal")}>Datei- und Verarbeitungsjournal</button></div></div>
        <div className="grid gap-4 md:grid-cols-5"><WorkflowStep number="1" title="Dialog" detail="Sprache oder Text" status={brief.trim() ? "bereit" : "offen"} /><WorkflowStep number="2" title="Skeleton" detail="Module und Abhängigkeiten" status={hasPlan ? "bereit" : "offen"} /><WorkflowStep number="3" title="CAD" detail="Inventor · AutoCAD · iLogic" status={hasPlan ? "bereit" : "offen"} /><WorkflowStep number="4" title="Szene" detail="3ds Max · Kameras · Audio" status={hasPlan ? "bereit" : "offen"} /><WorkflowStep number="5" title="Freigabe" detail="Menschliche Endprüfung" status="offen" /> </div>
        <div className="grid gap-6 xl:grid-cols-[1.25fr_0.75fr]">
          <Card className="border-[#dce3ea] shadow-sm"><CardHeader><CardTitle className="flex items-center gap-2 text-[#1e3b4e]"><Sparkles className="h-5 w-5 text-[#2c718e]" />Projektstart im lokalen KI-Dialog</CardTitle></CardHeader><CardContent className="space-y-4"><div className="rounded-lg border border-[#dce5eb] bg-[#f8fafb] p-3"><p className="mb-2 text-xs font-semibold text-[#466273]">Gespeicherte Vorhaben</p><div className="flex flex-wrap gap-2">{projects.map(project => <Button key={project.id} size="sm" variant={project.id === getActiveProject()?.id ? "default" : "outline"} onClick={() => { setActiveProject(project.id); setProjectName(project.name); setBrief(project.description); setMessage(`Vorhaben „${project.name}“ geöffnet.`); }}>{project.name}</Button>)}{projects.length === 0 && <span className="text-xs text-muted-foreground">Noch kein Vorhaben gespeichert.</span>}</div></div><div className="flex flex-wrap gap-2"><Input className="min-w-[260px] flex-1" value={projectName} onChange={e => setProjectName(e.target.value)} placeholder="Projektname" /><Button onClick={() => startRecording("projectName")} disabled={busy || recording} variant="outline"><Mic className="mr-2 h-4 w-4" />Projektname sprechen</Button></div><Textarea value={brief} onChange={e => setBrief(e.target.value)} className="min-h-40" placeholder="Beschreiben Sie, was konstruiert, gefertigt oder visualisiert werden soll." /><div className="flex flex-wrap gap-2"><Button onClick={createProject} disabled={busy || !projectName.trim()} variant="outline"><FolderOpen className="mr-2 h-4 w-4" />Vorhaben speichern</Button><Button onClick={analyzeBrief} disabled={busy || !brief.trim()} className="bg-[#173b57] hover:bg-[#204c6c]"><Sparkles className="mr-2 h-4 w-4" />Plan mit lokaler KI erzeugen</Button><Button onClick={recording ? stopRecording : () => startRecording("brief")} disabled={busy} variant={recording ? "destructive" : "outline"}>{recording ? <Square className="mr-2 h-4 w-4" /> : <Mic className="mr-2 h-4 w-4" />}{recording ? "Aufnahme stoppen" : "Auftrag sprechen"}</Button><Button onClick={checkLocalAi} disabled={busy} variant="outline"><Play className="mr-2 h-4 w-4" />KI-Verbindung prüfen</Button></div>{busy && <div className="flex items-center gap-2 rounded border bg-muted/30 p-3 text-sm"><Loader2 className="h-4 w-4 animate-spin" />Lokale Verarbeitung läuft …</div>}{message && <div className="rounded border border-emerald-300 bg-emerald-50 p-3 text-sm text-emerald-950"><ShieldCheck className="mr-2 inline h-4 w-4" />{message}</div>}{error && <div className="rounded border border-red-300 bg-red-50 p-3 text-sm text-red-900">{error}</div>}</CardContent></Card>
          <Card className="border-[#dce3ea] shadow-sm"><CardHeader><CardTitle>Integrierte Schnittstellen</CardTitle></CardHeader><CardContent className="space-y-2">{[["CAD-Verarbeitungs- und Kopierjournal", "/verarbeitungsjournal"], ["Inventor", "/inventor-dialog"], ["Referenz-Neuaufbau: PDF / Bild / IPT / IAM / IDW / SolidWorks / STEP", "/referenz-neuaufbau"], ["AutoCAD / Altbestand / Batch", "/altbestand-rekonstruktion"], ["Excel / iLogic", "/projektarbeitsbereich"], ["3ds Max / Video", "/visualisierung"], ["Audio / Musik", "/audio-studio"], ["Fertigung / Zeichnungen", "/fertigungsjournal"], ["IT-Prüfbarkeit / Claude-Audit", "/compliance-audit"]].map(([label, path]) => <button key={path} onClick={() => navigate(path)} className="flex w-full items-center justify-between rounded border bg-white px-3 py-2 text-left text-sm hover:bg-[#f3f8fb]"><span>{label}</span><span className="text-xs text-[#2c718e]">Öffnen →</span></button>)}<div className="mt-4 rounded border border-[#bad7c6] bg-[#f2fbf5] p-3 text-xs text-[#28734b]"><ShieldCheck className="mr-2 inline h-4 w-4" />Alle Ausführungen bleiben manifest- und freigabepflichtig. Die eigentliche Autodesk-Ausführung erfolgt auf dem Windows-PC über die integrierte Anwendung.</div></CardContent></Card>
        </div>
        {plan && <div className="grid gap-6 xl:grid-cols-[1fr_0.8fr]"><Card className="border-[#dce3ea] shadow-sm"><CardHeader><CardTitle>KI-Ergebnis: Skeleton- und Aufgabenplan</CardTitle></CardHeader><CardContent><pre className="max-h-[470px] overflow-auto rounded-lg bg-[#102536] p-4 text-xs leading-5 text-[#d8e7ee]">{planJson}</pre></CardContent></Card><Card className="border-[#dce3ea] shadow-sm"><CardHeader><CardTitle>Prüfpflichtige Übergaben erzeugen</CardTitle></CardHeader><CardContent className="space-y-3"><p className="text-sm leading-6 text-muted-foreground">Der Plan wird nicht direkt ausgeführt. Zuerst werden die passenden Manifeste abgelegt und anschließend im jeweiligen Modul geprüft.</p><Button className="w-full justify-start" variant="outline" onClick={() => downloadJson(`${projectName}-gesamtauftrag.json`, manifestBase)}><FileJson className="mr-2 h-4 w-4" />Gesamtauftrag speichern</Button><Button className="w-full justify-start" variant="outline" onClick={() => downloadJson(`${projectName}-inventor-auftrag.json`, { ...manifestBase, type: "inventor", target: "Inventor/AutoCAD/Excel/iLogic" })}><Wrench className="mr-2 h-4 w-4" />Inventor-/Excel-Auftrag speichern</Button><Button className="w-full justify-start" variant="outline" onClick={() => downloadJson(`${projectName}-3dsmax-audio-auftrag.json`, { ...manifestBase, type: "visualization_audio", target: "3ds Max / Audio / Video" })}><Film className="mr-2 h-4 w-4" />3ds-Max-/Audio-Auftrag speichern</Button><div className="rounded border border-amber-300 bg-amber-50 p-3 text-xs text-amber-950">Status: `review_required`. Kein CAD-Modell, keine Zeichnung und kein Render wird ohne menschliche Freigabe gestartet.</div></CardContent></Card></div>}
      </main>
    </div>
  );
}

function WorkflowStep({ number, title, detail, status }: { number: string; title: string; detail: string; status: StepStatus }) { return <Card className="border-[#dce3ea] shadow-sm"><CardContent className="p-4"><div className="flex items-center gap-3"><span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#d9e8f2] text-sm font-semibold text-[#173b57]">{number}</span><div><p className="text-sm font-semibold text-[#284557]">{title}</p><p className="text-[11px] text-[#71828d]">{detail}</p></div></div><Badge variant={status === "bereit" ? "secondary" : "outline"} className="mt-3 text-[10px]">{status}</Badge></CardContent></Card>; }
