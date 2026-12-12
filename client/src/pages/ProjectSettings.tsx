import { ArrowLeft, Mic, Save, Square } from "lucide-react";
import { useRef, useState } from "react";
import { Link } from "wouter";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { getActiveProject, getProjectRoot, setProjectRoot } from "@/lib/projectRegistry";
import { DEFAULT_PROJECT_DEFAULTS, loadProjectDefaults, saveProjectDefaults, type ProjectDefaults } from "@/lib/projectDefaults";
import { transcribeLocalWhisper } from "@/lib/localAiClient";

const fields: Array<{ key: keyof ProjectDefaults; label: string; multiline?: boolean }> = [
  { key: "fileNumberRule", label: "Dateinummernregel" },
  { key: "drawingNumberRule", label: "Separate Zeichnungsnummernregel" },
  { key: "manufacturing", label: "Fertigungsarten", multiline: true },
  { key: "loadCases", label: "Lastfälle und Betriebsbedingungen", multiline: true },
];
const GLOBAL_HANDBOOK_KEY = "konstruktionsprogramm.handbook.global";
const projectHandbookKey = (id: string) => `konstruktionsprogramm.handbook.project.${id}`;
const DEFAULT_HANDBOOK = `Verbindliche lokale Handlungsregeln\n\n- CAD-, Kunden- und Firmendaten bleiben lokal oder im freigegebenen Firmenserverbereich.\n- Die KI fragt fehlende Daten ab und macht Vorschläge; die technische Endfreigabe erfolgt durch Menschen.\n- Große Baugruppen werden als Skeleton-Struktur mit gemeinsamen Nullpunkten geplant.\n- Neue Erkenntnisse werden als Regelkandidat gespeichert und erst nach menschlicher Prüfung aktiviert.`;

function HandbookEditor({ title, value, onChange, onVoice }: { title: string; value: string; onChange: (value: string) => void; onVoice: (text: string) => void }) {
  const [recording, setRecording] = useState(false);
  const recorder = useRef<MediaRecorder | null>(null);
  const chunks = useRef<Blob[]>([]);
  const start = async () => {
    if (!navigator.mediaDevices?.getUserMedia) return;
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const next = new MediaRecorder(stream, { mimeType: "audio/webm" });
    chunks.current = [];
    next.ondataavailable = event => { if (event.data.size) chunks.current.push(event.data); };
    next.onstop = async () => { stream.getTracks().forEach(track => track.stop()); setRecording(false); const text = await transcribeLocalWhisper({ ollamaUrl: "", whisperUrl: "http://127.0.0.1:8178", model: "qwen3:14b" }, new Blob(chunks.current, { type: "audio/webm" })); if (text.trim()) onVoice(text.trim()); };
    recorder.current = next; next.start(); setRecording(true);
  };
  return <Card><CardHeader><CardTitle>{title}</CardTitle></CardHeader><CardContent><p className="mb-2 text-xs text-[#557281]">Einsehbar und lokal editierbar. Sprache wird als prüfpflichtiger Entwurf ergänzt.</p><Textarea className="min-h-64" value={value} onChange={event => onChange(event.target.value)} /><div className="mt-3 flex gap-2"><Button type="button" variant={recording ? "destructive" : "outline"} onClick={() => recording ? recorder.current?.stop() : start()}>{recording ? <><Square className="mr-2 h-4 w-4" />Aufnahme beenden</> : <><Mic className="mr-2 h-4 w-4" />Regel einsprechen</>}</Button><Badge variant="outline">lokal · Entwurf bis Freigabe</Badge></div></CardContent></Card>;
}

export default function ProjectSettings() {
  const active = getActiveProject();
  const [root, setRoot] = useState(getProjectRoot());
  const [globalValues, setGlobalValues] = useState<ProjectDefaults>(() => loadProjectDefaults());
  const [projectValues, setProjectValues] = useState<ProjectDefaults>(() => active ? loadProjectDefaults(active.id) : DEFAULT_PROJECT_DEFAULTS);
  const [globalHandbook, setGlobalHandbook] = useState(() => localStorage.getItem(GLOBAL_HANDBOOK_KEY) || DEFAULT_HANDBOOK);
  const [projectHandbook, setProjectHandbook] = useState(() => active ? localStorage.getItem(projectHandbookKey(active.id)) || "" : "");
  const [saved, setSaved] = useState(false);
  const update = (scope: "global" | "project", key: keyof ProjectDefaults, value: string) => { (scope === "global" ? setGlobalValues : setProjectValues)(old => ({ ...old, [key]: value })); setSaved(false); };
  const append = (scope: "global" | "project", text: string) => { (scope === "global" ? setGlobalHandbook : setProjectHandbook)(old => `${old}${old.endsWith("\n") ? "" : "\n"}\n[Sprachentwurf] ${text}`); setSaved(false); };
  const save = () => { setProjectRoot(root); saveProjectDefaults(globalValues); localStorage.setItem(GLOBAL_HANDBOOK_KEY, globalHandbook); if (active) { saveProjectDefaults(projectValues, active.id); localStorage.setItem(projectHandbookKey(active.id), projectHandbook); } setSaved(true); };
  return <div className="min-h-screen bg-[#f5f7fa] p-6 text-[#17202b]"><header className="mx-auto flex max-w-5xl items-center justify-between gap-4"><div><Badge variant="outline">Einstellungen · lokal</Badge><h1 className="mt-3 text-3xl font-semibold text-[#18364a]">Projekt- und Konstruktionsstandards</h1><p className="mt-2 text-sm text-[#6c7d89]">Globale Vorgaben gelten als Standard. Projektregeln überschreiben sie nur im aktiven Projekt.</p></div><Link href="/"><Button variant="outline"><ArrowLeft className="mr-2 h-4 w-4" />Zum Arbeitsbereich</Button></Link></header><main className="mx-auto mt-6 max-w-5xl space-y-5"><Card><CardHeader><CardTitle>Übergeordnete Standards</CardTitle></CardHeader><CardContent className="grid gap-4 md:grid-cols-2"><label className="text-sm md:col-span-2">Projektpfad<Input value={root} onChange={event => { setRoot(event.target.value); setSaved(false); }} placeholder="Dokumente/Konstruktionsprogramm Projekte" /></label>{fields.map(field => <label key={field.key} className={`text-sm ${field.multiline ? "md:col-span-2" : ""}`}>{field.label}{field.multiline ? <Textarea value={globalValues[field.key]} onChange={event => update("global", field.key, event.target.value)} /> : <Input value={globalValues[field.key]} onChange={event => update("global", field.key, event.target.value)} />}</label>)}</CardContent></Card><HandbookEditor title="Allgemeines Projekthandbuch · globaler Firmenstandard" value={globalHandbook} onChange={value => { setGlobalHandbook(value); setSaved(false); }} onVoice={text => append("global", text)} /><Card><CardHeader><CardTitle>Aktives Projekt: {active?.name || "kein Projekt ausgewählt"}</CardTitle></CardHeader><CardContent className="grid gap-4 md:grid-cols-2">{active ? fields.map(field => <label key={field.key} className={`text-sm ${field.multiline ? "md:col-span-2" : ""}`}>{field.label} · Projekt-Override{field.multiline ? <Textarea value={projectValues[field.key]} onChange={event => update("project", field.key, event.target.value)} /> : <Input value={projectValues[field.key]} onChange={event => update("project", field.key, event.target.value)} />}</label>) : <p className="text-sm text-[#557281] md:col-span-2">Legen Sie zuerst ein Projekt an oder öffnen Sie ein gespeichertes Projekt.</p>}</CardContent></Card>{active && <HandbookEditor title="Projekthandbuch · lokaler Projektstandard" value={projectHandbook} onChange={value => { setProjectHandbook(value); setSaved(false); }} onVoice={text => append("project", text)} />}<div className="flex items-center justify-between"><p className="text-xs text-muted-foreground">{saved ? "Standards und Handbuchentwürfe lokal gespeichert." : "Änderungen sind noch nicht gespeichert."}</p><Button onClick={save}><Save className="mr-2 h-4 w-4" />Standards und Handbücher speichern</Button></div></main></div>;
}
