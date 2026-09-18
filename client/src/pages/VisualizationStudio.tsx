import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { DEFAULT_LOCAL_AI_SETTINGS, generateConstructionPlan } from "@/lib/localAiClient";
import { buildVisualizationScenarioManifest, scenarioFromQwen, type VisualizationScenario } from "@/../../server/services/visualizationScenario";
import { Download, Film, Loader2, Sparkles } from "lucide-react";
import { useState } from "react";

const example = "Industriekamin mit 20-Fuß-Bürocontainer und Wärmekraftwerk. Im Container stehen Server, daneben das Wärmekraftwerk. Eine isolierte Abluftleitung führt zum Industriekamin. Zeige beim Rundgang den Container innen, die Leitungsanbindung, die Isolierung, den Kaminflug und die Trafostation. Ergänze Betonfläche, Gras und Wolken.";

function download(name: string, value: unknown) { const blob = new Blob([JSON.stringify(value, null, 2)], { type: "application/json" }); const url = URL.createObjectURL(blob); const a = document.createElement("a"); a.href = url; a.download = name; a.click(); URL.revokeObjectURL(url); }

export default function VisualizationStudio() {
  const [description, setDescription] = useState(example);
  const [scenario, setScenario] = useState<VisualizationScenario | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function analyze() {
    setBusy(true); setError("");
    try { const result = await generateConstructionPlan(DEFAULT_LOCAL_AI_SETTINGS, `Plane eine 3ds-Max-Filmszene aus dieser Beschreibung. Inventor liefert die CAD-Modelle; 3ds Max erhält Umgebung, Materialien, Licht und Kamerafahrten. Antworte als JSON mit title, cadAssets, environmentAssets, materials (target, material, color), shots (title, description, durationSeconds, path) und render (resolution, frameRate, outputFormat). Keine Statik- oder Fertigungsfreigabe behaupten. Beschreibung: ${description}`); setScenario(scenarioFromQwen(result.parsed, description)); } catch (e) { setError(e instanceof Error ? e.message : "Lokale KI konnte das Szenario nicht analysieren."); } finally { setBusy(false); }
  }
  const manifest = scenario ? buildVisualizationScenarioManifest(scenario) : null;
  return <div className="min-h-screen bg-background text-foreground p-6"><div className="mx-auto max-w-6xl space-y-6"><div><Badge variant="outline">Lokale KI · 3ds Max</Badge><h1 className="mt-3 text-3xl font-semibold">Visualisierungsstudio</h1><p className="mt-2 text-muted-foreground">Freie Beschreibung eingeben, lokale Qwen-Analyse ausführen und einen geprüften Szenen- und Videoauftrag für Inventor und Autodesk 3ds Max erzeugen.</p></div><Card><CardHeader><CardTitle className="flex items-center gap-2"><Sparkles className="h-5 w-5" />Filmszenario beschreiben</CardTitle></CardHeader><CardContent className="space-y-4"><Textarea value={description} onChange={e => setDescription(e.target.value)} className="min-h-36" /><Button onClick={analyze} disabled={busy || !description.trim()}>{busy ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}Mit lokaler KI analysieren</Button>{error && <p className="text-sm text-destructive">{error}</p>}</CardContent></Card>{scenario && <div className="grid gap-4 md:grid-cols-2"><Card><CardHeader><CardTitle>{scenario.title}</CardTitle></CardHeader><CardContent className="space-y-3"><p className="text-sm text-muted-foreground">Inventor-CAD: {scenario.cadAssets.join(", ") || "wird aus Projekt-Export übernommen"}</p><p className="text-sm text-muted-foreground">Umgebung: {scenario.environmentAssets.join(", ") || "keine angegeben"}</p><div className="flex flex-wrap gap-2">{scenario.materials.map(m => <Badge key={`${m.target}-${m.material}`} variant="secondary">{m.target}: {m.material}{m.color ? ` · ${m.color}` : ""}</Badge>)}</div><p className="text-xs text-muted-foreground">Render: {scenario.render.resolution} · {scenario.render.frameRate} fps · {scenario.render.outputFormat}</p></CardContent></Card><Card><CardHeader><CardTitle className="flex items-center gap-2"><Film className="h-5 w-5" />Kamerafahrten</CardTitle></CardHeader><CardContent className="space-y-3">{scenario.shots.map(shot => <div key={shot.id} className="rounded-lg border p-3"><div className="font-medium">{shot.title} · {shot.durationSeconds}s</div><div className="text-sm text-muted-foreground">{shot.description} · {shot.path}</div></div>)}<Button variant="outline" onClick={() => manifest && download(`${scenario.title.replace(/[^a-z0-9]+/gi, "-")}-3dsmax-szenario.json`, manifest)}><Download className="mr-2 h-4 w-4" />3ds-Max-Szenario herunterladen</Button></CardContent></Card></div>}</div></div>;
}
