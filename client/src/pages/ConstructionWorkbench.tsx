import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { AlertCircle, Check, ChevronRight, FileJson, Film, FolderOpen, Loader2, Mic, ShieldCheck, Sparkles, Square, Wrench } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation } from "wouter";
import { DEFAULT_LOCAL_AI_SETTINGS, constructionPrompt, generateConstructionPlan, transcribeLocalWhisper } from "@/lib/localAiClient";
import { loadInventorDialogue, saveInventorDialogue, type InventorAnswers } from "@/lib/inventorDialogue";
import { buildProjectStorageLayout, DEFAULT_PROJECT_ROOT, getActiveProject, getProjectRoot, loadProjectRegistry, setActiveProject, setProjectRoot, upsertProject, type ProjectDescriptionVersion, type ProjectRegistryEntry } from "@/lib/projectRegistry";
import { launchInventorExecutionManifest } from "@/lib/localCadRuntime";

type StepStatus = "offen" | "bereit" | "freigegeben";
type RecordingTarget = "brief" | "projectName";
type VoiceState = "idle" | "recording" | "processing";
type Plan = Record<string, unknown>;
type ConstructionDetail = "visual" | "concept" | "manufacturing";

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

function spokenProjectName(text: string): string {
  const normalized = text.trim().replace(/[.!?]+$/, "");
  const match = normalized.match(/(?:projektname|projekt)\s+(?:soll\s+)?(?:heißen|heissen|sein|lauten)\s*[:,-]?\s*(.+)$/i);
  return match?.[1]?.trim() || normalized;
}

export default function ConstructionWorkbench() {
  const [, navigate] = useLocation();
  const [projects, setProjects] = useState<ProjectRegistryEntry[]>(() => loadProjectRegistry());
  const [projectRoot, setProjectRootState] = useState(() => getProjectRoot());
  const [showAllProjects, setShowAllProjects] = useState(false);
  const [projectName, setProjectName] = useState(() => getActiveProject()?.name || "");
  const [brief, setBrief] = useState(() => getActiveProject()?.description || "");
  const [constructionDetail, setConstructionDetail] = useState<ConstructionDetail>("visual");
  const [refinementNotes, setRefinementNotes] = useState("");
  const [changeMode, setChangeMode] = useState<"modify_current" | "new_variant">("modify_current");
  const [projectCreated, setProjectCreated] = useState(() => Boolean(getActiveProject()?.name));
  const [descriptionVersions, setDescriptionVersions] = useState<ProjectDescriptionVersion[]>(() => getActiveProject()?.descriptionVersions || []);
  const [descriptionSaved, setDescriptionSaved] = useState(() => Boolean(getActiveProject()?.description));
  const [structureApproved, setStructureApproved] = useState(false);
  const [cadAnswers, setCadAnswers] = useState<InventorAnswers>(() => { const active = getActiveProject(); return active ? loadInventorDialogue(active.id) : {}; });
  const [plan, setPlan] = useState<Plan | null>(null);
  const [busy, setBusy] = useState(false);
  const [analysisProgress, setAnalysisProgress] = useState(0);
  const [voiceState, setVoiceState] = useState<VoiceState>("idle");
  const [recordingTarget, setRecordingTarget] = useState<RecordingTarget>("brief");
  const [voiceMessage, setVoiceMessage] = useState("");
  const [liveTranscript, setLiveTranscript] = useState("");
  const [message, setMessage] = useState("");
  const [launchingInventor, setLaunchingInventor] = useState(false);
  const [error, setError] = useState("");
  const recorder = useRef<MediaRecorder | null>(null);
  const chunks = useRef<Blob[]>([]);
  const liveStream = useRef<MediaStream | null>(null);
  const liveTimer = useRef<number | null>(null);
  const liveStopRequested = useRef(false);
  const liveTranscriptRef = useRef("");
  const liveBaseText = useRef("");
  const briefInputRef = useRef<HTMLTextAreaElement | null>(null);
  const briefCursorRef = useRef({ start: 0, end: 0 });
  const liveTarget = useRef<RecordingTarget>("brief");
  const liveQueue = useRef(Promise.resolve());

  const hasPlan = plan !== null;
  const projectsInRoot = useMemo(() => {
    const byName = new Map<string, ProjectRegistryEntry>();
    const root = projectRoot.trim().toLocaleLowerCase();
    for (const project of [...projects].filter(item => (item.projectRoot || DEFAULT_PROJECT_ROOT).trim().toLocaleLowerCase() === root).sort((a, b) => b.createdAt.localeCompare(a.createdAt))) {
      const previous = byName.get(project.name.trim().toLocaleLowerCase());
      if (!previous) byName.set(project.name.trim().toLocaleLowerCase(), project);
    }
    return Array.from(byName.values());
  }, [projects, projectName, projectRoot]);
  const visibleProjects = useMemo(() => showAllProjects ? projectsInRoot : projectsInRoot.slice(0, 20), [projectsInRoot, showAllProjects]);
  const planJson = useMemo(() => plan ? JSON.stringify(plan, null, 2) : "", [plan]);
  const manifestBase = useMemo(() => ({
    format: "konstruktionsprogramm.general-workflow.v1",
    projectName,
    humanReviewRequired: true,
    localOnlyByDefault: true,
    brief,
    constructionDetail,
    refinementNotes,
    changeMode,
    skeletonPlan: plan,
    cadAnswers,
    interfaces: ["inventor", "autocad", "excel_ilogic", "3dsmax", "audio", "manufacturing"],
    status: structureApproved ? "review_required" : "incomplete",
    generatedAt: new Date().toISOString(),
  }), [brief, changeMode, constructionDetail, plan, projectName, refinementNotes, structureApproved]);

  function selectProject(id: string) {
    const selected = loadProjectRegistry().find(project => project.id === id);
    if (!selected || !setActiveProject(id)) return;
    setProjectName(selected.name);
    setBrief(selected.description);
    setProjectCreated(true);
    setDescriptionVersions(selected.descriptionVersions || []);
    setDescriptionSaved(Boolean(selected.description));
    setPlan(null);
    setCadAnswers(loadInventorDialogue(selected.id));
    setStructureApproved(false);
    setMessage(`Vorhaben „${selected.name}“ geöffnet. Schritt 1 und 2 sind geladen.`);
    setError("");
  }

  function updateProjectName(value: string) {
    setProjectName(value);
    setProjectCreated(false);
    setDescriptionSaved(false);
    setStructureApproved(false);
  }

  function updateBrief(value: string) {
    setBrief(value);
    setDescriptionSaved(false);
    setStructureApproved(false);
  }

  function saveProjectRootSetting() {
    const normalized = setProjectRoot(projectRoot);
    setProjectRootState(normalized);
    setMessage(`Projektstamm „${normalized}“ ist für die Projektsuche aktiv.`);
    setError("");
  }

  function createProject() {
    const name = projectName.trim();
    if (!name) {
      setError("Bitte zuerst einen Projektnamen eingeben.");
      return;
    }
    const layout = buildProjectStorageLayout(projectRoot, name);
    const entry = upsertProject({ id: `KP-${Date.now()}`, name, description: "", createdAt: new Date().toISOString(), manifestPaths: [`${layout.projectFolder}/Projektakte/${name}-gesamtauftrag.json`], ...layout });
    setActiveProject(entry.id);
    setProjects(loadProjectRegistry());
    setProjectCreated(true);
    setDescriptionVersions([]);
    setDescriptionSaved(false);
    setPlan(null);
    setCadAnswers({});
    setStructureApproved(false);
    setMessage(`Projekt „${entry.name}“ wurde angelegt. Jetzt kann das projektbezogene Pflichtenheft erfasst werden.`);
    setError("");
  }

  function saveProjectDescription() {
    if (!projectCreated) {
      setError("Bitte zuerst das Projekt anlegen oder ein gespeichertes Projekt öffnen.");
      return;
    }
    const name = projectName.trim();
    const description = brief.trim();
    if (!name || !description) {
      setError("Bitte zuerst Projektname und Konstruktionsbeschreibung eingeben.");
      return;
    }
    const active = getActiveProject();
    const version: ProjectDescriptionVersion = { version: (active?.descriptionVersions?.length || 0) + 1, text: description, savedAt: new Date().toISOString() };
    const layout = active?.projectFolder ? { projectRoot: active.projectRoot, projectFolder: active.projectFolder, artifactFolders: active.artifactFolders } : buildProjectStorageLayout(projectRoot, name);
    const entry = upsertProject({ id: active?.id || `KP-${Date.now()}`, name, description, descriptionVersions: [...(active?.descriptionVersions || []), version], createdAt: active?.createdAt || new Date().toISOString(), manifestPaths: active?.manifestPaths || [`${layout.projectFolder}/Projektakte/${name}-gesamtauftrag.json`], ...layout });
    setActiveProject(entry.id);
    setProjects(loadProjectRegistry());
    setDescriptionVersions(entry.descriptionVersions || []);
    setDescriptionSaved(true);
    setPlan(null);
    setStructureApproved(false);
    setMessage(`Projekt „${entry.name}“ und Beschreibung wurden lokal als neue prüfpflichtige Fassung gespeichert.`);
    setError("");
  }

  const openCadQuestions = [
    { field: "mainAssembly" as const, label: "Hauptbaugruppe und Unterbaugruppen", placeholder: "z. B. Rahmen, Lenkung, Antrieb", required: true },
    { field: "skeletonModules" as const, label: "Skeleton-Module", placeholder: "z. B. Rahmen; Lenkung; Serverraum", required: true },
    { field: "dimensions" as const, label: "Hauptmaße, Abstände und Koordinaten", placeholder: "z. B. Länge, Breite, Höhe, Radstand in mm", required: true },
    { field: "materials" as const, label: "Werkstoffe oder Werkstoffwünsche", placeholder: "z. B. S355J2+N für den Rahmen", required: false },
    { field: "drawingStandard" as const, label: "Zeichnungsstandard und Vorlage", placeholder: "z. B. ISO, Kundenvorlage", required: false },
  ];
  const remainingCadQuestions = openCadQuestions.filter(question => question.required && !cadAnswers[question.field]?.trim());
  function updateCadAnswer(field: keyof InventorAnswers, value: string) {
    const next = { ...cadAnswers, [field]: value, projectName, applicationCase: brief };
    setCadAnswers(next);
    const active = getActiveProject();
    if (active) saveInventorDialogue(next, active.id);
    setStructureApproved(false);
  }

  useEffect(() => {
    if (!busy) return;
    const timer = window.setInterval(() => setAnalysisProgress(value => Math.min(90, value + 2)), 1500);
    return () => window.clearInterval(timer);
  }, [busy]);

  async function analyzeStructure() {
    if (!descriptionSaved || !brief.trim()) {
      setError("Bitte das Projekt zuerst speichern. Die Struktur wird erst aus einer gespeicherten Beschreibung ermittelt.");
      return;
    }
    setBusy(true);
    setAnalysisProgress(8);
    setError("");
    setMessage("");
    try {
      const result = await generateConstructionPlan(DEFAULT_LOCAL_AI_SETTINGS, constructionPrompt(`${brief}\n\nDarstellungsziel: ${constructionDetail}`, undefined, projectName), undefined, projectName);
      setPlan(result.parsed);
      setAnalysisProgress(100);
      setStructureApproved(false);
      setMessage("Die lokale KI hat eine prüfpflichtige Struktur mit Skeleton-Vorschlag erzeugt. Bitte prüfen Sie sie jetzt.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Die lokale KI konnte die Struktur nicht ermitteln.");
    } finally {
      setBusy(false);
    }
  }

  function applyRefinementNotes() {
    const notes = refinementNotes.trim();
    if (!notes) {
      setError("Bitte zuerst beschreiben, was am erzeugten Vorschlag geändert werden soll.");
      return;
    }
    setBrief(current => `${current.trim()}\n\nIterative Prüfrunde – ${changeMode === "modify_current" ? "Änderung der aktuellen Variante" : "neue Variante"}:\n${notes}`.trim());
    setRefinementNotes("");
    setDescriptionSaved(false);
    setPlan(null);
    setStructureApproved(false);
    setMessage("Der Änderungswunsch wurde in die Projektbeschreibung übernommen. Speichern Sie den neuen Projektkontext und ermitteln Sie die Struktur erneut.");
    setError("");
  }

  async function executeApprovedInventor() {
    if (!structureApproved || !plan) {
      setError("Bitte zuerst die Struktur im Projektarbeitsbereich menschlich freigeben.");
      return;
    }
    setLaunchingInventor(true);
    setError("");
    setMessage("Freigegebenes Manifest wird lokal an Inventor übergeben …");
    const result = await launchInventorExecutionManifest(projectName || "Konstruktionsprojekt", { ...manifestBase, status: "approved" });
    setLaunchingInventor(false);
    if (result.ok) setMessage(result.message);
    else setError(result.message);
  }

  function approveStructure() {
    if (!plan || remainingCadQuestions.length > 0) { setError("Bitte beantworten Sie zuerst die offenen Pflichtfragen rechts im Projektarbeitsbereich."); return; }
    setStructureApproved(true);
    setMessage("Skeleton-Struktur, gemeinsame Nullpunkte und Abhängigkeiten wurden vom Anwender für die nächste Stufe freigegeben.");
  }

  async function startRecording(target: RecordingTarget) {
    setRecordingTarget(target);
    setVoiceMessage("");
    setError("");
    if (!navigator.mediaDevices?.getUserMedia) {
      setError("Dieser Windows-/Browser-Kontext unterstützt keine Mikrofonaufnahme.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      liveStream.current = stream;
      liveTarget.current = target;
      liveStopRequested.current = false;
      liveTranscriptRef.current = "";
      liveQueue.current = Promise.resolve();
      liveBaseText.current = target === "brief" ? brief.trim() : "";
      if (target === "brief") {
        const start = briefInputRef.current?.selectionStart ?? brief.length;
        const end = briefInputRef.current?.selectionEnd ?? start;
        briefCursorRef.current = { start, end };
      }
      setLiveTranscript("");
      recordLiveChunk(stream);
    } catch (e) {
      setError(e instanceof Error ? `Mikrofonzugriff wurde nicht erteilt: ${e.message}` : "Mikrofonzugriff wurde nicht erteilt.");
      setVoiceState("idle");
    }
  }

  function recordLiveChunk(stream: MediaStream) {
    const mediaRecorder = new MediaRecorder(stream);
    const segmentChunks: Blob[] = [];

    mediaRecorder.ondataavailable = event => {
      if (event.data.size) segmentChunks.push(event.data);
    };
    mediaRecorder.onstop = () => {
      if (liveTimer.current !== null) window.clearTimeout(liveTimer.current);
      liveTimer.current = null;
      const segment = new Blob(segmentChunks, { type: "audio/webm" });
      const isFinalSegment = liveStopRequested.current;

      // Der nächste vollständige Recorder-Abschnitt startet sofort. Dadurch
      // bleibt die Benutzeraufnahme kontinuierlich, während der vorige
      // vollständige WebM-Abschnitt lokal durch Whisper verarbeitet wird.
      if (!isFinalSegment && liveStream.current) recordLiveChunk(stream);
      if (!segment.size) {
        if (isFinalSegment) finishRecording();
        return;
      }

      liveQueue.current = liveQueue.current.then(async () => {
        setVoiceMessage("Live-Mitschrift läuft – lokaler Whisper-Abschnitt wird verarbeitet …");
        const chunkTranscript = await transcribeLocalWhisper(DEFAULT_LOCAL_AI_SETTINGS, segment);
        liveTranscriptRef.current = `${liveTranscriptRef.current} ${chunkTranscript}`.trim();
        setLiveTranscript(liveTranscriptRef.current);
        if (liveTarget.current === "projectName") {
          setProjectName(liveTranscriptRef.current);
          setProjectCreated(false);
        } else {
          const insertion = chunkTranscript.trim();
          setBrief(current => {
            const { start, end } = briefCursorRef.current;
            const separator = start > 0 && !/\s$/.test(current.slice(0, start)) ? " " : "";
            const inserted = `${separator}${insertion}${insertion ? " " : ""}`;
            const next = `${current.slice(0, start)}${inserted}${current.slice(end)}`;
            const nextPosition = start + inserted.length;
            briefCursorRef.current = { start: nextPosition, end: nextPosition };
            return next;
          });
          setDescriptionSaved(false);
          setStructureApproved(false);
        }
        setVoiceMessage("Live-Mitschrift läuft – weiter sprechen oder Aufnahme stoppen.");
      }).catch(e => {
        setError(e instanceof Error ? e.message : "Whisper konnte den lokalen Aufnahmeabschnitt nicht verarbeiten.");
        setVoiceMessage("Lokale Live-Mitschrift wurde beendet. Bitte Whisper-Runtime und lokales Modell prüfen.");
        liveStopRequested.current = true;
        finishRecording();
      });

      if (isFinalSegment) {
        liveQueue.current = liveQueue.current.then(() => {
          const finalText = liveTranscriptRef.current;
          if (liveTarget.current === "projectName" && finalText) {
            const name = spokenProjectName(finalText);
            setProjectName(name);
            setVoiceMessage(`Projektname „${name}“ erkannt und in Schritt 1 eingetragen. Bitte jetzt das Projekt anlegen.`);
          } else if (liveTarget.current === "brief" && finalText) {
            setVoiceMessage("Konstruktionsbeschreibung wurde lokal fortlaufend mitgeschrieben. Bitte prüfen und anschließend speichern.");
          }
          finishRecording();
        });
      }
    };
    recorder.current = mediaRecorder;
    mediaRecorder.start();
    setVoiceState("recording");
    setVoiceMessage(liveTranscriptRef.current ? "Live-Mitschrift läuft – weiter sprechen …" : "Aufnahme läuft – Live-Mitschrift wird nach dem ersten Abschnitt sichtbar …");
    liveTimer.current = window.setTimeout(() => {
      if (mediaRecorder.state === "recording") mediaRecorder.stop();
    }, 5000);
  }

  function finishRecording() {
    if (liveTimer.current !== null) window.clearTimeout(liveTimer.current);
    liveTimer.current = null;
    liveStream.current?.getTracks().forEach(track => track.stop());
    liveStream.current = null;
    recorder.current = null;
    setVoiceState("idle");
  }

  function stopRecording() {
    liveStopRequested.current = true;
    setVoiceState("processing");
    setVoiceMessage("Letzter lokaler Whisper-Abschnitt wird verarbeitet …");
    if (liveTimer.current !== null) window.clearTimeout(liveTimer.current);
    liveTimer.current = null;
    if (recorder.current?.state === "recording") {
      recorder.current.stop();
    } else if (!recorder.current) {
      finishRecording();
    }
  }

  const laterDisabled = !structureApproved || busy;
  const openCadQuestionPanel = <div className="rounded-lg border border-amber-200 bg-amber-50/70 p-4"><div className="flex items-center justify-between gap-2"><p className="font-semibold text-[#1e3b4e]">Offene Pflichtfragen</p><span className="rounded-full bg-amber-200 px-2 py-0.5 text-xs font-semibold text-amber-950">{remainingCadQuestions.length} offen</span></div><p className="mt-1 text-xs leading-5 text-[#6b5b2a]">Diese Fragen stehen bereits vor der Strukturanalyse bereit. Ihre Antworten werden direkt im aktiven Projekt gespeichert und später in den Inventor-Auftrag übernommen.</p><div className="mt-3 space-y-3">{openCadQuestions.filter(question => question.required).map(question => <label key={question.field} className="block"><span className="text-sm font-medium text-[#1e3b4e]">{question.label} *</span><Input className="mt-1 bg-white text-[#17202b]" value={cadAnswers[question.field] || ""} onChange={event => updateCadAnswer(question.field, event.target.value)} placeholder={question.placeholder} /></label>)}{remainingCadQuestions.length === 0 && <p className="text-sm text-emerald-800"><Check className="mr-1 inline h-3.5 w-3.5" />Alle Pflichtfragen beantwortet.</p>}</div></div>;

  return <div className="min-h-screen bg-[#f5f7fa] text-[#17202b]"><header className="border-b border-[#dce3ea] bg-white px-6 py-5"><div className="mx-auto max-w-[1100px]"><div className="flex items-center gap-3"><div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#173b57] text-white"><Wrench className="h-4 w-4" /></div><div><p className="text-[11px] font-semibold uppercase tracking-[0.19em] text-[#6b7b89]">Konstruktionsprogramm</p><h1 className="text-[20px] font-semibold">Projektsteuerung und Konstruktionsdialog</h1></div></div><p className="mt-3 max-w-3xl text-sm text-[#6c7d89]">Zentrale Projektsteuerung: Beschreibung, Rückfragen, Recherche und Konstruktionsdialog bleiben bei diesem Vorhaben zusammen; erst danach werden CAD-, Fertigungs- und Visualisierungsaufträge vorbereitet.</p></div></header><main className="mx-auto max-w-[1100px] space-y-5 p-6"><WorkflowStep number="1" title="Projekt anlegen oder gespeichertes Projekt öffnen" detail="Projektstamm, Name und aktives Vorhaben festlegen" status={projectCreated ? "freigegeben" : "offen"}><div className="space-y-3"><div className="rounded-lg border border-[#d9e6ec] bg-[#f7fbfd] p-3"><label htmlFor="project-root" className="mb-1 block text-xs font-semibold uppercase tracking-wide text-[#557281]">Oberster Projektpfad</label><div className="flex flex-wrap gap-2"><Input id="project-root" className="min-w-[300px] flex-1 bg-white" value={projectRoot} onChange={event => setProjectRootState(event.target.value)} placeholder={DEFAULT_PROJECT_ROOT} /><Button type="button" variant="outline" onClick={saveProjectRootSetting}>Projektpfad übernehmen</Button><Button type="button" variant="ghost" onClick={() => navigate("/einstellungen/projekt")}>Projektstandards</Button></div><p className="mt-2 text-xs text-[#557281]">Beim ersten Start wird dieser lokale Standard vorgeschlagen. Projekte werden darunter gesucht und neu angelegt. Pro Projekt werden Projektakte/Pflichtenheft, Projekthandbuch, CAD, _automation, Visualisierung und Fertigung vorgesehen.</p></div><div><div className="mb-1 flex flex-wrap items-center justify-between gap-2"><label htmlFor="recent-projects" className="block text-xs font-semibold uppercase tracking-wide text-[#557281]">{showAllProjects ? "Alle Projekte in diesem Projektpfad" : "Letzte 20 Projekte in diesem Projektpfad"}</label><Button type="button" variant="ghost" size="sm" onClick={() => setShowAllProjects(value => !value)} disabled={projectsInRoot.length <= 20}>{showAllProjects ? "Nur letzte 20 anzeigen" : "Ältere Projekte öffnen"}</Button></div><select id="recent-projects" className="h-10 w-full rounded-md border border-[#cbd7df] bg-white px-3 text-sm shadow-sm outline-none focus:border-[#173b57]" value={getActiveProject()?.id ?? ""} onChange={event => event.target.value && selectProject(event.target.value)} disabled={visibleProjects.length === 0}><option value="">Projekt auswählen …</option>{visibleProjects.map(project => <option key={project.id} value={project.id}>{project.name} · {new Date(project.createdAt).toLocaleDateString()}</option>)}</select>{visibleProjects.length === 0 && <p className="mt-1 text-xs text-muted-foreground">Noch kein Projekt gespeichert.</p>}{projectsInRoot.length > 20 && <p className="mt-1 text-xs text-[#557281]">{showAllProjects ? `${projectsInRoot.length} Projekte eingeblendet.` : `${projectsInRoot.length - 20} ältere Projekte sind vorhanden.`}</p>}</div><div className="flex flex-wrap gap-2"><Input aria-label="Projektname" className="min-w-[260px] flex-1" value={projectName} onChange={event => updateProjectName(event.target.value)} placeholder="Projektname, z. B. Industrieanlage" /><VoiceButton state={voiceState} activeTarget={recordingTarget} target="projectName" onStart={() => startRecording("projectName")} onStop={stopRecording} /><Button onClick={createProject} disabled={!projectName.trim() || projectCreated || busy} className="bg-[#173b57] hover:bg-[#204c6c]">Projekt anlegen</Button></div>{recordingTarget === "projectName" && voiceState !== "idle" && <div className="rounded-lg border border-blue-200 bg-blue-50 p-3 text-sm text-blue-950"><strong>Live-Mitschrift für den Projektnamen:</strong> {liveTranscript || "Aufnahme läuft – der erste lokale Whisper-Abschnitt wird verarbeitet …"}<p className="mt-1 text-xs">Das erkannte Ergebnis erscheint hier und wird direkt in das Feld übernommen. Bei einem Fehler wird die Aufnahme automatisch beendet.</p></div>}</div></WorkflowStep><WorkflowStep number="2" title="Projektbeschreibung und Dialog speichern" detail="Versionierter Projektkontext mit Rückfragen und Konstruktionsgrundlage" status={descriptionSaved ? "bereit" : "offen"}><div className="grid gap-4 xl:grid-cols-[minmax(0,1.55fr)_minmax(320px,0.75fr)]"><div className="space-y-3"><Textarea ref={briefInputRef} value={brief} onChange={event => updateBrief(event.target.value)} disabled={!projectCreated} className="min-h-[50vh] max-h-[70vh] resize-y text-base leading-7" placeholder="Beschreiben Sie das Vorhaben, offene Fragen, Recherchefakten und was konstruiert, gefertigt oder visualisiert werden soll. Sie können mit dem Cursor jederzeit an eine andere Stelle springen und weiterarbeiten." /><div className="rounded-lg border border-[#d9e6ec] bg-white p-3"><label htmlFor="construction-detail" className="block text-xs font-semibold uppercase tracking-wide text-[#557281]">Gewünschte Detailstufe</label><select id="construction-detail" value={constructionDetail} onChange={event => setConstructionDetail(event.target.value as ConstructionDetail)} className="mt-1 h-10 w-full rounded-md border border-[#cbd7df] bg-white px-3 text-sm"><option value="visual">Visualisierung: realistische Außenwirkung und plausible Abmessungen</option><option value="concept">Konzept/CAD: parametrische Baugruppen und technische Hauptmaße</option><option value="manufacturing">Fertigungsnah: zusätzliche Maße, Werkstoffe und Fertigungsangaben</option></select><p className="mt-1 text-xs text-[#557281]">Die Beschreibung bleibt die zentrale Quelle. Diese Auswahl steuert nur, wie detailliert die lokale KI den Vorschlag ausarbeitet; sie ersetzt keine technische Freigabe.</p></div><div className="flex flex-wrap gap-2"><Button onClick={saveProjectDescription} disabled={!projectCreated || !brief.trim() || busy} className="bg-[#173b57] hover:bg-[#204c6c]"><FolderOpen className="mr-2 h-4 w-4" />Projektkontext speichern</Button><VoiceButton state={voiceState} activeTarget={recordingTarget} target="brief" onStart={() => startRecording("brief")} onStop={stopRecording} /><Button onClick={() => updateBrief(exampleBrief)} variant="outline" disabled={!projectCreated || busy}>Beispiel einsetzen</Button></div>{(voiceState !== "idle" || liveTranscript) && <div className="rounded-lg border border-blue-200 bg-blue-50 p-3 text-sm text-blue-950"><strong>Live-Mitschrift:</strong> {liveTranscript || "Warte auf den ersten lokalen Whisper-Abschnitt …"}</div>}{voiceState === "recording" && recordingTarget === "brief" && <Notice>Aufnahme läuft. Das große Projektpflichtenheft bleibt sichtbar und kann nach der Aufnahme mit dem Cursor weiterbearbeitet werden. Die lokale Whisper-Übernahme erfolgt nach „Aufnahme stoppen“.</Notice>}{descriptionSaved && <p className="text-xs text-emerald-800"><Check className="mr-1 inline h-3.5 w-3.5" />Gespeicherter Projektkontext ist die Grundlage der nächsten Stufe.</p>}{projectCreated && <div className="rounded-lg border border-[#d9e6ec] bg-[#f7fbfd] p-4"><div className="flex flex-wrap items-center justify-between gap-2"><p className="text-sm font-semibold text-[#1e3b4e]">Projektpflichtenheft · aktueller Abschnitt 4.1</p><span className="text-xs text-[#557281]">{descriptionVersions.length} Fassung(en)</span></div><p className="mt-1 text-xs text-[#557281]">Baugruppen, Unterbaugruppen, Schnittstellen und offene Punkte können hier jederzeit ergänzt werden. Jede Speicherung erzeugt eine neue Fassung.</p>{descriptionVersions.length > 0 && <div className="mt-3 max-h-28 space-y-1 overflow-auto">{descriptionVersions.slice().reverse().map(version => <div key={version.version} className="flex items-center justify-between rounded border bg-white px-3 py-2 text-xs"><span>Fassung {version.version}</span><span className="text-muted-foreground">{new Date(version.savedAt).toLocaleString()}</span></div>)}</div>}</div>}</div><div className="space-y-3">{openCadQuestionPanel}<div className="rounded-lg border border-[#d9e6ec] bg-[#f7fbfd] p-3 text-xs leading-5 text-[#557281]">Die ausführliche Konstruktionsbeschreibung bleibt ausschließlich hier im Projektarbeitsbereich. Im späteren Inventor-Dialog werden keine doppelten Beschreibungstexte mehr angeboten.</div></div></div></WorkflowStep><WorkflowStep number="3" title="Struktur und Skeleton-Bauweise ermitteln" detail="Oberbaugruppe, Unterbaugruppen, Nullpunkte, XYZ/UCS und Abhängigkeiten prüfen" status={structureApproved ? "freigegeben" : hasPlan ? "bereit" : "offen"}><div className="space-y-4"><div className="flex flex-wrap gap-2"><Button onClick={() => downloadJson(`${projectName || "Konstruktionsprojekt"}-gesamtauftrag.json`, manifestBase)} disabled={!descriptionSaved || busy} variant="secondary"><FileJson className="mr-2 h-4 w-4" />Manifest speichern</Button><Button onClick={analyzeStructure} disabled={!descriptionSaved || busy} className="bg-[#2f7657] hover:bg-[#276448]"><Sparkles className="mr-2 h-4 w-4" />Struktur mit lokaler KI ermitteln</Button><Button onClick={approveStructure} disabled={!hasPlan || busy} variant="outline"><ShieldCheck className="mr-2 h-4 w-4" />Struktur menschlich freigeben</Button></div>{(busy || hasPlan) && <div className="rounded-lg border border-[#d9e6ec] bg-[#f7fbfd] p-3"><div className="mb-1 flex justify-between text-xs text-[#557281]"><span>{busy ? "Lokale KI ermittelt die Struktur …" : analysisProgress >= 100 ? "Strukturanalyse abgeschlossen" : "Struktur bereit zur Prüfung"}</span><span>{analysisProgress}%</span></div><div className="h-2 overflow-hidden rounded-full bg-[#dce8ee]"><div className="h-full rounded-full bg-[#2f7657] transition-all" style={{ width: `${analysisProgress}%` }} /></div>{!busy && remainingCadQuestions.length > 0 && <p className="mt-2 text-xs text-amber-800">{remainingCadQuestions.length} Pflichtfrage(n) sind noch offen. Klicken Sie auf „Struktur menschlich freigeben“, um die fehlenden Angaben anzuzeigen.</p>}</div>}{(busy || hasPlan) && !projectCreated && <Notice>Diese Maske wird erst nach dem Anlegen oder Öffnen eines Projekts aktiv.</Notice>}{projectCreated && !descriptionSaved && <Notice>Das Projekt ist angelegt. Erfassen und speichern Sie jetzt das projektbezogene Pflichtenheft.</Notice>}{hasPlan && <><div className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950"><strong>Wichtig:</strong> Die Strukturanalyse erzeugt noch keine CAD-Dateien. Sie liefert nur einen prüfpflichtigen Plan. Prüfen Sie die Baugruppen, geben Sie die Struktur menschlich frei und öffnen Sie danach in Schritt 4 den gewünschten Auftrag.</div><div className="rounded-lg border border-[#b9d6e2] bg-[#f4fbfd] p-4"><p className="font-semibold text-[#1e3b4e]">Iterative Prüfrunde</p><label className="mt-3 block text-xs font-semibold uppercase tracking-wide text-[#557281]">Änderungsziel<select value={changeMode} onChange={event => setChangeMode(event.target.value as "modify_current" | "new_variant")} className="mt-1 h-10 w-full rounded-md border border-[#cbd7df] bg-white px-3 text-sm font-normal normal-case"><option value="modify_current">Aktuelle Variante ändern</option><option value="new_variant">Neue Variante aus aktuellem Stand ableiten</option></select></label><p className="mt-1 text-xs leading-5 text-[#557281]">Sichten Sie den Vorschlag. Wenn etwas nicht passt, beschreiben Sie die Änderung hier. Sie wird als neue Fassung in den Projektkontext übernommen; danach kann die lokale KI die Struktur erneut aus der gesamten Beschreibung ableiten.</p><Textarea value={refinementNotes} onChange={event => setRefinementNotes(event.target.value)} className="mt-3 min-h-24 bg-white" placeholder="Beispiel: Der Ziegelbau soll breiter werden, der Abwärmekamin außen rechts stehen und die Dachrinne sichtbar sein. Die Anlage soll nur plausibel aussehen, nicht fertigungsnah detailliert werden." /><Button type="button" onClick={applyRefinementNotes} disabled={!refinementNotes.trim() || busy} className="mt-3 bg-[#173b57] hover:bg-[#204c6c]">Änderungswunsch übernehmen und neue Prüfrunde starten</Button></div><div className="grid gap-4 lg:grid-cols-[1fr_280px]"><pre className="max-h-72 overflow-auto rounded-lg bg-[#102536] p-4 text-xs leading-5 text-[#d8e7ee]">{planJson}</pre><div className="rounded-lg border border-[#d9e6ec] bg-[#f5fafc] p-4 text-xs leading-5 text-[#557281]"><AlertCircle className="mb-2 h-4 w-4 text-[#37758c]" /><p className="font-semibold">Nächste Schritte</p><p className="mt-2">1. Skeleton, Nullpunkte, XYZ/UCS und Abhängigkeiten prüfen.</p><p className="mt-2">2. Struktur menschlich freigeben.</p><p className="mt-2">3. Danach in Schritt 4 Inventor/CAD, Fertigungsjournal oder Visualisierung öffnen.</p><div className="mt-4 border-t border-[#cbdde6] pt-3"><p className="font-semibold text-[#1e3b4e]">Pflichtfragenstatus</p><p className="mt-1">Die Fragen werden bereits rechts in Schritt 2 beantwortet und hier nur noch als Freigabestatus geführt.</p><p className="mt-3 text-sm">{remainingCadQuestions.length === 0 ? <span className="text-emerald-800"><Check className="mr-1 inline h-3.5 w-3.5" />Alle Pflichtfragen beantwortet. Die Struktur kann menschlich freigegeben werden.</span> : <span className="text-amber-800">Noch {remainingCadQuestions.length} Pflichtfrage(n) offen.</span>}</p></div>{structureApproved && <p className="mt-3 text-emerald-800"><Check className="mr-1 inline h-3.5 w-3.5" />Struktur freigegeben – Schritt 4 ist bereit.</p>}</div></div></>}</div></WorkflowStep><WorkflowStep number="4" title="Freigegebene Ausführung und Ausgaben" detail="Alle Folgeaktionen bleiben im Projektarbeitsbereich gebündelt" status={structureApproved ? "bereit" : "offen"}><div className="space-y-3"><div className="flex flex-wrap gap-2"><Button onClick={executeApprovedInventor} disabled={laterDisabled || launchingInventor} variant="outline">{launchingInventor ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Wrench className="mr-2 h-4 w-4" />}Freigegebenen Inventor-Auftrag ausführen</Button><Button onClick={() => navigate("/fertigungsjournal")} disabled={laterDisabled} variant="outline">Fertigungsjournal</Button><Button onClick={() => navigate("/visualisierung")} disabled={laterDisabled} variant="outline"><Film className="mr-2 h-4 w-4" />3ds Max / Video</Button><Button onClick={() => navigate("/audio-studio")} disabled={laterDisabled} variant="outline">Audio / Musik</Button></div><div className="flex flex-wrap gap-2 border-t pt-3"><Button onClick={() => downloadJson(`${projectName || "Konstruktionsprojekt"}-gesamtauftrag.json`, { ...manifestBase, status: structureApproved ? "approved" : "review_required" })} disabled={laterDisabled} variant="secondary"><FileJson className="mr-2 h-4 w-4" />Freigegebenes Manifest speichern</Button><Button onClick={() => navigate("/verarbeitungsjournal")} disabled={laterDisabled} variant="secondary">Datei- und Verarbeitungsjournal</Button></div>{!structureApproved && <Notice>Nach der Strukturfreigabe werden CAD-, Fertigungs- und Visualisierungsaktionen freigeschaltet. Es wird vorher nichts ausgeführt.</Notice>}</div></WorkflowStep>{(message || error || voiceMessage) && <Card className="border-[#dce3ea] bg-white"><CardContent className="space-y-2 p-4">{voiceMessage && <p className="text-sm text-blue-800">{voiceMessage}</p>}{message && <p className="text-sm text-emerald-800"><ShieldCheck className="mr-2 inline h-4 w-4" />{message}</p>}{error && <p className="text-sm text-red-800">{error}</p>}</CardContent></Card>}<div className="flex items-center justify-between border-t pt-2 text-xs text-muted-foreground"><span>Lokale KI · {DEFAULT_LOCAL_AI_SETTINGS.model} · externe Übertragung standardmäßig blockiert</span><span>Keine menschliche CAD-/Fertigungsfreigabe wird ersetzt.</span></div></main></div>;
}

function WorkflowStep({ number, title, detail, status, children }: { number: string; title: string; detail: string; status: StepStatus; children: React.ReactNode }) {
  return <Card className="border-[#dce3ea] shadow-sm"><CardHeader className="border-b border-[#e6ebef] pb-3"><div className="flex items-start gap-3"><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#d9e8f2] text-sm font-semibold text-[#173b57]">{number}</span><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center justify-between gap-2"><CardTitle className="text-base text-[#1e3b4e]">{title}</CardTitle><Badge variant={status === "freigegeben" ? "default" : status === "bereit" ? "secondary" : "outline"}>{status}</Badge></div><p className="mt-1 text-xs text-[#788894]">{detail}</p></div></div></CardHeader><CardContent className="p-5">{children}</CardContent></Card>;
}

function VoiceButton({ state, activeTarget, target, onStart, onStop }: { state: VoiceState; activeTarget: RecordingTarget; target: RecordingTarget; onStart: () => void; onStop: () => void }) {
  const active = state === "recording" && activeTarget === target;
  const processing = state === "processing" && activeTarget === target;
  return <Button type="button" onClick={active ? onStop : onStart} disabled={state !== "idle" && !active} variant={active ? "destructive" : "outline"}>{processing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : active ? <Square className="mr-2 h-4 w-4" /> : <Mic className="mr-2 h-4 w-4" />}{active ? "Aufnahme stoppen" : processing ? "Verarbeitung …" : "Sprechen"}</Button>;
}

function Notice({ children }: { children: React.ReactNode }) {
  return <div className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-xs text-amber-950"><AlertCircle className="mr-2 inline h-4 w-4" />{children}</div>;
}
