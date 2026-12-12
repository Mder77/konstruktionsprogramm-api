import { ArrowLeft, Save } from "lucide-react";
import { useState } from "react";
import { Link } from "wouter";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { getActiveProject, getProjectRoot, setProjectRoot } from "@/lib/projectRegistry";
import { DEFAULT_PROJECT_DEFAULTS, loadProjectDefaults, saveProjectDefaults, type ProjectDefaults } from "@/lib/projectDefaults";

const fields: Array<{ key: keyof ProjectDefaults; label: string; multiline?: boolean }> = [
  { key: "fileNumberRule", label: "Dateinummernregel" },
  { key: "drawingNumberRule", label: "Separate Zeichnungsnummernregel" },
  { key: "manufacturing", label: "Fertigungsarten", multiline: true },
  { key: "loadCases", label: "Lastfälle und Betriebsbedingungen", multiline: true },
];

export default function ProjectSettings() {
  const active = getActiveProject();
  const [root, setRoot] = useState(getProjectRoot());
  const [globalValues, setGlobalValues] = useState<ProjectDefaults>(() => loadProjectDefaults());
  const [projectValues, setProjectValues] = useState<ProjectDefaults>(() => active ? loadProjectDefaults(active.id) : DEFAULT_PROJECT_DEFAULTS);
  const [saved, setSaved] = useState(false);
  const update = (scope: "global" | "project", key: keyof ProjectDefaults, value: string) => {
    (scope === "global" ? setGlobalValues : setProjectValues)(old => ({ ...old, [key]: value }));
    setSaved(false);
  };
  const save = () => {
    setProjectRoot(root);
    saveProjectDefaults(globalValues);
    if (active) saveProjectDefaults(projectValues, active.id);
    setSaved(true);
  };
  return <div className="min-h-screen bg-[#f5f7fa] p-6 text-[#17202b]"><header className="mx-auto flex max-w-5xl items-center justify-between gap-4"><div><Badge variant="outline">Einstellungen · lokal</Badge><h1 className="mt-3 text-3xl font-semibold text-[#18364a]">Projekt- und Konstruktionsstandards</h1><p className="mt-2 text-sm text-[#6c7d89]">Globale Vorgaben gelten als Standard. Werte im aktiven Projekt überschreiben sie nur für dieses Projekt.</p></div><Link href="/"><Button variant="outline"><ArrowLeft className="mr-2 h-4 w-4" />Zum Arbeitsbereich</Button></Link></header><main className="mx-auto mt-6 max-w-5xl space-y-5"><Card><CardHeader><CardTitle>Übergeordnete Standards</CardTitle></CardHeader><CardContent className="grid gap-4 md:grid-cols-2"><label className="text-sm md:col-span-2">Projektpfad<Input value={root} onChange={event => { setRoot(event.target.value); setSaved(false); }} placeholder="Dokumente/Konstruktionsprogramm Projekte" /></label>{fields.map(field => <label key={field.key} className={`text-sm ${field.multiline ? "md:col-span-2" : ""}`}>{field.label}{field.multiline ? <Textarea value={globalValues[field.key]} onChange={event => update("global", field.key, event.target.value)} /> : <Input value={globalValues[field.key]} onChange={event => update("global", field.key, event.target.value)} />}</label>)}</CardContent></Card><Card><CardHeader><CardTitle>Aktives Projekt: {active?.name || "kein Projekt ausgewählt"}</CardTitle></CardHeader><CardContent className="grid gap-4 md:grid-cols-2">{active ? fields.map(field => <label key={field.key} className={`text-sm ${field.multiline ? "md:col-span-2" : ""}`}>{field.label} · Projekt-Override{field.multiline ? <Textarea value={projectValues[field.key]} onChange={event => update("project", field.key, event.target.value)} /> : <Input value={projectValues[field.key]} onChange={event => update("project", field.key, event.target.value)} />}</label>) : <p className="text-sm text-[#557281] md:col-span-2">Legen Sie zuerst ein Projekt an oder öffnen Sie ein gespeichertes Projekt. Ohne aktives Projekt werden nur globale Standards gespeichert.</p>}</CardContent></Card><div className="flex items-center justify-between"><p className="text-xs text-muted-foreground">{saved ? "Standards lokal gespeichert." : "Änderungen sind noch nicht gespeichert."}</p><Button onClick={save}><Save className="mr-2 h-4 w-4" />Standards speichern</Button></div></main></div>;
}
