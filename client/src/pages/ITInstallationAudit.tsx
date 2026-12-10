import { ArrowLeft, Download, Play, ShieldCheck } from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "wouter";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { evaluateCompliance } from "@/lib/complianceAudit";
import { loadComplianceOrganizationProfile, profileToEvidence } from "@/lib/complianceSettings";
import { runItInstallationAudit } from "@/lib/itInstallationAudit";

function download(name: string, payload: unknown) { const url = URL.createObjectURL(new Blob([JSON.stringify(payload, null, 2)], { type: "application/json;charset=utf-8" })); const anchor = document.createElement("a"); anchor.href = url; anchor.download = name; anchor.click(); URL.revokeObjectURL(url); }

export default function ITInstallationAudit() {
  const [profile] = useState(() => loadComplianceOrganizationProfile());
  const [runAt, setRunAt] = useState(() => new Date().toISOString());
  const compliance = useMemo(() => evaluateCompliance(profileToEvidence(profile), runAt), [profile, runAt]);
  const report = useMemo(() => runItInstallationAudit(profile, compliance, runAt), [profile, compliance, runAt]);
  const [started, setStarted] = useState(false);
  const passed = report.automatedChecks.filter(check => check.status === "pass").length;
  const run = () => { setStarted(false); window.setTimeout(() => setStarted(true), 0); setRunAt(new Date().toISOString()); };
  return <div className="min-h-screen bg-[#f5f7fa] p-6 text-[#17202b]"><header className="mx-auto flex max-w-5xl items-center justify-between gap-4"><div><Badge variant="outline">Unternehmens-IT · Prüfinstallation</Badge><h1 className="mt-3 text-3xl font-semibold text-[#18364a]">Automatischer IT-Prüflauf</h1><p className="mt-2 max-w-3xl text-sm text-[#6c7d89]">Reproduzierbare Prüfung direkt nach der Installation. Automatisch beobachtbare Ergebnisse werden von erforderlichen IT-Abnahmen getrennt.</p></div><Link href="/compliance-audit"><Button variant="outline"><ArrowLeft className="mr-2 h-4 w-4" />Zum Compliance-Audit</Button></Link></header><main className="mx-auto mt-6 max-w-5xl space-y-5"><Card className="border-[#cfe1e8] bg-[#f7fcfd]"><CardContent className="flex items-center justify-between gap-4 p-4"><div className="flex items-center gap-3"><ShieldCheck className="h-6 w-6 text-[#347653]" /><div><p className="font-medium">Prüfinstallation erkannt</p><p className="text-xs text-muted-foreground">{report.organization || "Unternehmen noch nicht eingetragen"} · Laufzeit {new Date(runAt).toLocaleString()}</p></div></div><Button onClick={run}><Play className="mr-2 h-4 w-4" />Prüflauf starten</Button></CardContent></Card><Card><CardHeader><CardTitle>Automatische Ergebnisse <Badge variant="outline" className="ml-2">{report.overall}</Badge></CardTitle></CardHeader><CardContent className="space-y-3">{report.automatedChecks.map(check => <div key={check.id} className="flex items-start justify-between gap-3 rounded-lg border bg-white p-3"><div><p className="text-sm font-medium">{check.id} · {check.title}</p><p className="mt-1 text-xs text-muted-foreground">{check.evidence} {check.status !== "pass" ? `· ${check.recommendation}` : ""}</p></div><Badge className={check.status === "pass" ? "bg-[#edf8f1] text-[#347653]" : check.status === "fail" ? "bg-[#fff1ef] text-[#a25f35]" : "bg-[#fff8e8] text-[#8a6820]"}>{check.status}</Badge></div>)}<p className="text-xs text-muted-foreground">{started ? `Prüflauf abgeschlossen: ${passed} von ${report.automatedChecks.length} automatischen Checks bestanden.` : "Der Bericht wird beim Öffnen vorbereitet und kann mit dem Button erneut reproduzierbar ausgeführt werden."}</p></CardContent></Card><Card><CardHeader><CardTitle>Verbindliche manuelle IT-Abnahmen</CardTitle></CardHeader><CardContent className="space-y-3">{report.manualGates.map(gate => <div key={gate.id} className="rounded-lg border bg-[#fffaf0] p-3"><p className="text-sm font-medium">{gate.id} · {gate.title}</p><p className="mt-1 text-xs text-muted-foreground">{gate.reason}</p></div>)}<div className="flex justify-end"><Button variant="outline" onClick={() => download("it-installation-audit.json", report)}><Download className="mr-2 h-4 w-4" />IT-Abnahmebericht speichern</Button></div></CardContent></Card></main></div>;
}
