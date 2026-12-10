import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft, Download, FileCheck2, RefreshCw, Settings, ShieldCheck } from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "wouter";
import { createClaudeAuditPayload, createFinalComplianceReport, evaluateCompliance } from "@/lib/complianceAudit";
import { loadComplianceOrganizationProfile, profileToEvidence } from "@/lib/complianceSettings";

function download(name: string, payload: unknown) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(payload, null, 2)], { type: "application/json;charset=utf-8" }));
  const anchor = document.createElement("a"); anchor.href = url; anchor.download = name; anchor.click(); URL.revokeObjectURL(url);
}

export default function ComplianceAudit() {
  const [profile] = useState(() => loadComplianceOrganizationProfile());
  const [runAt, setRunAt] = useState(() => new Date().toISOString());
  const [claudeReviewText, setClaudeReviewText] = useState("");
  const audit = useMemo(() => evaluateCompliance(profileToEvidence(profile), runAt), [profile, runAt]);
  const payload = useMemo(() => createClaudeAuditPayload(audit), [audit]);
  const pass = audit.controls.filter(control => control.status === "pass").length;
  const open = audit.controls.length - pass;
  const finalize = () => {
    let review: unknown = undefined;
    if (claudeReviewText.trim()) {
      try { review = JSON.parse(claudeReviewText); } catch { review = { rawResponse: claudeReviewText }; }
    }
    download("compliance-final-report.json", createFinalComplianceReport(audit, { organizationName: profile.organizationName, auditOwner: profile.auditOwner, reviewDue: profile.reviewDue, scope: profile.scope }, review));
  };
  return <div className="min-h-screen bg-[#f5f7fa] p-6 text-[#17202b]"><header className="mx-auto flex max-w-6xl items-center justify-between gap-4"><div><Badge variant="outline">IT-Prüfbarkeit · lokal</Badge><h1 className="mt-3 text-3xl font-semibold text-[#18364a]">Compliance-Audit</h1><p className="mt-2 text-sm text-[#6c7d89]">Automatische Vorprüfung aus den lokal gespeicherten Unternehmensnachweisen.</p></div><div className="flex gap-2"><Link href="/compliance-it-prueflauf"><Button variant="outline"><ShieldCheck className="mr-2 h-4 w-4" />IT-Prüflauf</Button></Link><Link href="/einstellungen/compliance"><Button variant="outline"><Settings className="mr-2 h-4 w-4" />Nachweise einstellen</Button></Link><Link href="/"><Button variant="outline"><ArrowLeft className="mr-2 h-4 w-4" />Arbeitsbereich</Button></Link></div></header><main className="mx-auto mt-6 grid max-w-6xl gap-5 lg:grid-cols-[1fr_350px]"><Card><CardHeader><CardTitle className="flex items-center gap-2"><FileCheck2 className="h-5 w-5 text-[#37758c]" />Kontrollkatalog <Badge variant="outline" className="ml-auto">{profile.organizationName || "Unternehmen nicht eingetragen"}</Badge></CardTitle></CardHeader><CardContent className="space-y-2">{audit.controls.map(control => <div key={control.id} className="flex items-start justify-between gap-3 rounded-lg border bg-white p-3"><div><p className="text-sm font-medium">{control.id} · {control.title}</p><p className="mt-1 text-xs text-muted-foreground">{control.source} · {control.recommendation}</p></div><Badge className={control.status === "pass" ? "bg-[#edf8f1] text-[#347653]" : control.status === "fail" ? "bg-[#fff1ef] text-[#a25f35]" : "bg-[#fff8e8] text-[#8a6820]"}>{control.status}</Badge></div>)}</CardContent></Card><div className="space-y-5"><Card className="border-[#dce3ea]"><CardHeader><CardTitle className="flex items-center gap-2 text-base"><ShieldCheck className="h-5 w-5 text-[#347653]" />Prüfstatus</CardTitle></CardHeader><CardContent className="space-y-3 text-sm"><div className="rounded-lg bg-[#f7fafb] p-3">Gesamtstatus<strong className="block text-lg">{audit.overall}</strong></div><div className="grid grid-cols-2 gap-2 text-xs"><div className="rounded bg-[#f3fbf6] p-3">Erfüllt<strong className="block text-lg">{pass}</strong></div><div className="rounded bg-[#fff8e8] p-3">Offen<strong className="block text-lg">{open}</strong></div></div><p className="text-xs text-muted-foreground">Berichtzeitpunkt: {new Date(runAt).toLocaleString()}</p><Button className="w-full" variant="outline" onClick={() => setRunAt(new Date().toISOString())}><RefreshCw className="mr-2 h-4 w-4" />Auditbericht neu erstellen</Button></CardContent></Card><Card><CardHeader><CardTitle className="text-base">Claude-Prüfung und Fertigstellung</CardTitle></CardHeader><CardContent className="space-y-3"><p className="text-xs leading-5 text-muted-foreground">Das Prüfpaket enthält keine Unternehmensbezeichnung und keine Projektdaten. Übertrage es nur nach sichtbarer Freigabe an Claude. Die Claude-Antwort kann anschließend lokal eingefügt und mit dem Auditbericht zusammengeführt werden.</p><Button className="w-full justify-start" variant="outline" onClick={() => download("claude-audit-payload.json", payload)}><Download className="mr-2 h-4 w-4" />Claude-Prüfpaket speichern</Button><Textarea value={claudeReviewText} onChange={event => setClaudeReviewText(event.target.value)} placeholder="Optionale Claude-Antwort als JSON oder Text einfügen …" /><Button className="w-full justify-start" onClick={finalize}><Download className="mr-2 h-4 w-4" />Fertigen Auditbericht speichern</Button><Button className="w-full justify-start" variant="outline" onClick={() => download("compliance-audit.json", audit)}><Download className="mr-2 h-4 w-4" />Nur lokalen Auditbericht speichern</Button></CardContent></Card></div></main></div>;
}
