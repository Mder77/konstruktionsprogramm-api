import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { CheckCircle2, Download, Loader2, MessageCircle, Mic, Square } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { addSemanticFileNames, analyzeInventorDialogue, buildInventorDialogueManifest, loadInventorDialogue, questionBank, saveInventorDialogue, type InventorAnswers } from "@/lib/inventorDialogue";
import { buildSemanticFileName, suggestSemanticName } from "@/lib/semanticNaming";
import { DEFAULT_LOCAL_AI_SETTINGS, transcribeLocalWhisper } from "@/lib/localAiClient";
import { getActiveProject } from "@/lib/projectRegistry";
import { loadProjectDefaults } from "@/lib/projectDefaults";
import { launchInventorExecutionManifest } from "@/lib/localCadRuntime";

const namingExamples = [
  { number: "AP-0537", description: "Abstandsblech links dünn" },
  { number: "AP-0538", description: "Halterung rechts groß" },
  { number: "AP-0539", description: "Verstärkungsblech dick hinten" },
];

type VoiceState = "idle" | "recording" | "processing";

function inferProjectName(transcript: string): string | null {
  const text = transcript.trim();
  const prompted = text.match(/(?:inventor[- ]?)?projekt(?:name)?(?:\s+.*?\s+(?:heißen|heissen|sein|lauten))?\s*[:,-]?\s*(.+)$/i);
  if (prompted?.[1]?.trim()) return prompted[1].trim().replace(/[.!?]+$/, "");
  if (/^\s*(?:wie\s+soll|der|das)?\s*(?:inventor[- ]?)?projekt(?:name)?\s+(?:heißen|heissen|sein|lauten)\s*[:,-]?\s*/i.test(text)) {
    return text.replace(/^.*?(?:heißen|heissen|sein|lauten)\s*[:,-]?\s*/i, "").replace(/[.!?]+$/, "").trim() || null;
  }
  if (!text.includes(" ") && text.length >= 3 && text.length <= 40) return text.replace(/[.!?]+$/, "");
  return null;
}

export default function InventorDialogue() {
  const activeProject = getActiveProject();
  const defaults = loadProjectDefaults(activeProject?.id);
  const [answers, setAnswers] = useState<InventorAnswers>(() => { const projectSaved = loadInventorDialogue(activeProject?.id); const saved = Object.keys(projectSaved).length > 0 ? projectSaved : loadInventorDialogue(); return { projectName: activeProject?.name || "", applicationCase: activeProject?.description || "", mainAssembly: "", skeletonModules: "", dimensions: "", materials: "", loadCases: defaults.loadCases, manufacturing: defaults.manufacturing, drawingStandard: "", fileNumberRule: defaults.fileNumberRule, drawingNumberRule: defaults.drawingNumberRule, templatePaths: "", ...saved, ...(activeProject ? { projectName: activeProject.name, applicationCase: activeProject.description || saved.applicationCase || "" } : {}) }; });
  const [voiceState, setVoiceState] = useState<VoiceState>("idle");
  const [voiceMessage, setVoiceMessage] = useState("");
  const [voiceError, setVoiceError] = useState("");
  const [launchMessage, setLaunchMessage] = useState("");
  const [launching, setLaunching] = useState(false);
  const [humanApproved, setHumanApproved] = useState(false);
  const recorder = useRef<MediaRecorder | null>(null);
  const chunks = useRef<Blob[]>([]);
  const result = useMemo(() => analyzeInventorDialogue(answers), [answers]);
  const names = useMemo(() => namingExamples.map(row => buildSemanticFileName(row.number, suggestSemanticName(row.description))), []);
  const basePackageResult = useMemo(() => buildInventorDialogueManifest(answers), [answers]);
  const packageResult = useMemo(() => basePackageResult.status === "ready" ? { ...basePackageResult, manifest: addSemanticFileNames(basePackageResult.manifest, names) } : basePackageResult, [basePackageResult, names]);

  const update = (field: keyof InventorAnswers, value: string) => { setAnswers(old => { const next = { ...old, [field]: value }; saveInventorDialogue(next, activeProject?.id); return next; }); setHumanApproved(false); setLaunchMessage(""); };

  const applyVoiceTranscript = (text: string) => {
    const projectName = inferProjectName(text);
    if (projectName) {
      update("projectName", projectName);
      setVoiceMessage(`Projektname „${projectName}“ erkannt und automatisch eingetragen.`);
      return;
    }
    update("applicationCase", text);
    setVoiceMessage("Transkript wurde automatisch in die Konstruktionsbeschreibung übernommen.");
  };

  const startRecording = async () => {
    setVoiceError("");
    setVoiceMessage("");
    if (!navigator.mediaDevices?.getUserMedia) {
      setVoiceError("Mikrofonaufnahme ist in dieser Anwendung nicht verfügbar.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      chunks.current = [];
      const next = new MediaRecorder(stream);
      recorder.current = next;
      next.ondataavailable = event => { if (event.data.size) chunks.current.push(event.data); };
      next.onstop = async () => {
        stream.getTracks().forEach(track => track.stop());
        setVoiceState("processing");
        setVoiceMessage("Aufnahme gespeichert. Lokales Whisper verarbeitet das Transkript …");
        try {
          const text = await transcribeLocalWhisper(DEFAULT_LOCAL_AI_SETTINGS, new Blob(chunks.current, { type: "audio/webm" }));
          applyVoiceTranscript(text);
        } catch (error) {
          setVoiceError(error instanceof Error ? error.message : "Die lokale Whisper-Transkription ist fehlgeschlagen.");
        } finally {
          setVoiceState("idle");
        }
      };
      next.start();
      setVoiceState("recording");
      setVoiceMessage("Aufnahme läuft – das Mikrofon ist aktiv. Sprechen Sie jetzt den Projektnamen oder die Konstruktionsbeschreibung.");
    } catch {
      setVoiceError("Mikrofonzugriff wurde nicht erteilt.");
      setVoiceState("idle");
    }
  };

  const stopRecording = () => {
    if (!recorder.current) return;
    recorder.current.stop();
    recorder.current = null;
    setVoiceState("processing");
  };

  const download = () => {
    const blob = new Blob([JSON.stringify(packageResult, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${answers.projectName || "inventor-dialog"}-manifest.json`;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const launchInventor = async () => {
    if (packageResult.status !== "ready" || !packageResult.manifest || !humanApproved) return;
    setLaunching(true);
    setLaunchMessage("Menschliche Freigabe erfasst. Inventor wird lokal geöffnet und der Auftrag übergeben …");
    const result = await launchInventorExecutionManifest(answers.projectName || "Konstruktionsprojekt", { ...packageResult.manifest, status: "approved", projectDescription: answers.applicationCase, projectFolder: activeProject?.projectFolder });
    setLaunchMessage(result.message);
    setLaunching(false);
  };

  return <div className="min-h-screen bg-background p-6 text-foreground"><div className="mx-auto max-w-6xl space-y-6"><div><Badge variant="outline">Inventor · Dialog · Rückfragen · Übergabe</Badge><h1 className="mt-3 text-3xl font-semibold">Dialogischer Inventor-Eingabedialog</h1><p className="mt-2 text-muted-foreground">Die GUI fragt fehlende Pflichtdaten nach, macht Vorschläge und erzeugt erst bei ausreichender Vollständigkeit ein prüfbares Übergabemanifest.</p></div><div className="grid gap-4 lg:grid-cols-[1.3fr_0.7fr]"><Card><CardHeader><CardTitle className="flex items-center gap-2"><MessageCircle className="h-5 w-5" />Ihre Konstruktionsbeschreibung</CardTitle></CardHeader><CardContent className="space-y-4"><div className={`rounded-lg border p-3 ${voiceState === "recording" ? "border-red-300 bg-red-50" : voiceState === "processing" ? "border-blue-300 bg-blue-50" : "border-primary/20 bg-primary/5"}`}><div className="flex flex-wrap items-center justify-between gap-2"><div><p className="flex items-center gap-2 text-sm font-medium">{voiceState === "recording" && <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-red-600" />}{voiceState === "recording" ? "Aufnahme läuft" : voiceState === "processing" ? "Aufnahme wird verarbeitet" : "Konstruktionsbeschreibung sprechen"}</p><p className="text-xs text-muted-foreground">{voiceState === "recording" ? "Mikrofon aktiv · sprechen Sie den Projektnamen oder Ihre Beschreibung." : "Whisper verarbeitet lokal und übernimmt das Ergebnis automatisch in das passende Feld."}</p></div><Button type="button" variant={voiceState === "recording" ? "destructive" : "outline"} onClick={voiceState === "recording" ? stopRecording : startRecording} disabled={voiceState === "processing"}>{voiceState === "processing" ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : voiceState === "recording" ? <Square className="mr-2 h-4 w-4" /> : <Mic className="mr-2 h-4 w-4" />}{voiceState === "recording" ? "Aufnahme stoppen" : voiceState === "processing" ? "Verarbeitung läuft …" : "Spracheingabe starten"}</Button></div>{voiceMessage && <p className="mt-2 text-xs text-blue-800">{voiceMessage}</p>}{voiceError && <p className="mt-2 text-xs text-red-700">{voiceError}</p>}{launchMessage && <p className="mt-2 text-xs text-emerald-800">{launchMessage}</p>}</div><div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 p-3 text-xs text-slate-500">Projektname und Projektbeschreibung kommen aus dem aktiven Projekt. Nummernregeln, Lastfälle und Fertigungsarten kommen aus den globalen beziehungsweise projektbezogenen Einstellungen. Die grauen Hinweise markieren nur noch echte Ergänzungen wie Hauptmaße, Skeleton-Module oder Werkstoffe. Sie müssen nichts doppelt beschreiben; ergänzen Sie nur, was in der Beschreibung noch nicht enthalten ist.</div>{questionBank.filter(item => (!activeProject || !["projectName", "applicationCase", "loadCases", "manufacturing", "fileNumberRule", "drawingNumberRule"].includes(item.field)) && !answers[item.field]?.trim()).map(item => <label key={item.field} className="block text-sm"><span className="mb-1 block font-medium">{item.question}{item.required && <span className="text-red-600"> *</span>}</span><span className="mb-1 block text-xs text-muted-foreground">{item.why} Vorschlag: {item.suggestions[0]}</span><Input value={answers[item.field] ?? ""} onChange={e => update(item.field, e.target.value)} placeholder={item.suggestions[0]} /></label>)}</CardContent></Card><div className="space-y-4"><Card><CardHeader><CardTitle>Dialogstatus</CardTitle></CardHeader><CardContent className="space-y-3"><div className="text-3xl font-semibold">{result.completeness} %</div><div className="h-2 rounded bg-muted"><div className="h-2 rounded bg-primary" style={{ width: `${result.completeness}%` }} /></div>{result.summary.map(line => <div key={line} className="text-sm text-muted-foreground">{line}</div>)}{result.readyForManifest ? <div className="flex items-center gap-2 rounded border border-green-300 bg-green-50 p-3 text-sm text-green-950"><CheckCircle2 className="h-4 w-4" />Übergabemanifest ist vorbereitet, aber noch prüfpflichtig.</div> : <div className="rounded border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950">Offene Fragen: {result.questions.length}. Die KI erzeugt bewusst noch keinen ausführbaren Inventor-Auftrag.</div>}</CardContent></Card><Card><CardHeader><CardTitle>Namensvorschau</CardTitle></CardHeader><CardContent className="space-y-2 text-sm">{names.map(name => <div key={name} className="rounded border p-2 font-mono">{name}</div>)}<p className="text-xs text-muted-foreground">Diese Vorschläge werden bei vollständigem Dialog in das prüfpflichtige Manifest übernommen und können im Namensjournal geändert werden.</p></CardContent></Card><Card><CardHeader><CardTitle>Offene Rückfragen</CardTitle></CardHeader><CardContent><ul className="list-disc space-y-2 pl-5 text-sm text-muted-foreground">{result.questions.map(question => <li key={question.field}>{question.question}</li>)}</ul></CardContent></Card><Card><CardHeader><CardTitle>Übergabe</CardTitle></CardHeader><CardContent className="space-y-3"><div className="rounded bg-muted/30 p-3 text-xs">Status: {packageResult.status === "ready" ? (humanApproved ? "approved" : "review_required") : "incomplete"}<br />Inventor-Dateien werden erst nach menschlicher Prüfung und Freigabe erzeugt.</div><p className="text-xs text-amber-800">1. „Nur Manifest speichern“ legt lediglich die Prüfdatei ab. 2. „Manifest menschlich freigeben“ bestätigt Ihre Prüfung. 3. Erst „Freigeben, Inventor öffnen und Auftrag ausführen“ übergibt den freigegebenen Auftrag an die native Windows-/Inventor-Brücke.</p><p className="text-xs text-slate-600">Die Eingaben werden lokal zum aktiven Projekt gespeichert und beim nächsten Öffnen vorausgefüllt. Mit „Als Varianten-Vorlage speichern“ können Sie sie später in ein neues Projekt übernehmen.</p><div className="flex flex-wrap gap-2"><Button disabled={!result.readyForManifest} onClick={download} variant="outline"><Download className="mr-2 h-4 w-4" />Nur Manifest speichern</Button><Button disabled={!result.readyForManifest} onClick={() => { saveInventorDialogue(answers, activeProject?.id, true); setLaunchMessage("Inventor-Eingaben wurden lokal als Varianten-Vorlage gespeichert."); }} variant="outline">Als Varianten-Vorlage speichern</Button><Button disabled={!result.readyForManifest || humanApproved || launching} onClick={() => { setHumanApproved(true); setLaunchMessage("Manifest wurde menschlich freigegeben. Jetzt kann der Inventor-Auftrag ausgeführt werden."); }} variant="secondary"><CheckCircle2 className="mr-2 h-4 w-4" />Manifest menschlich freigeben</Button><Button disabled={!result.readyForManifest || !humanApproved || launching} onClick={launchInventor} className="bg-[#173b57] hover:bg-[#204c6c]">{launching ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <CheckCircle2 className="mr-2 h-4 w-4" />}Freigeben, Inventor öffnen und erzeugen</Button></div></CardContent></Card></div></div></div></div>;
}
