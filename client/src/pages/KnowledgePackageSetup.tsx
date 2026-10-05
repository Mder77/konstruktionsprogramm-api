import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { ArrowLeft, CheckCircle2, FileUp, ShieldCheck, UploadCloud } from "lucide-react";
import { useState } from "react";
import { Link } from "wouter";
import { loadKnowledgeStore, saveKnowledgeStore } from "@/lib/knowledgeMemory";
import { buildConsentBasedFeedback, installKnowledgePackage, verifyKnowledgePackageIntegrity, type FeedbackSubmission, type KnowledgePackage } from "@/lib/knowledgePackage";

export default function KnowledgePackageSetup() {
  const [pkg, setPkg] = useState<KnowledgePackage | null>(null);
  const [status, setStatus] = useState("Noch kein Wissenspaket geladen.");
  const [integrity, setIntegrity] = useState<{ valid: boolean; reason: string } | null>(null);
  const [feedbackConsent, setFeedbackConsent] = useState(false);
  const [feedback, setFeedback] = useState<FeedbackSubmission | null>(null);
  const loadPackage = async (file: File) => {
    try {
      const parsed = JSON.parse(await file.text()) as KnowledgePackage;
      setPkg(parsed);
      const result = await verifyKnowledgePackageIntegrity(parsed);
      setIntegrity(result);
      setStatus(result.valid ? "Paket geladen und Integrität bestätigt." : result.reason);
      setFeedback(null);
    } catch (error) { setStatus(error instanceof Error ? error.message : "Wissenspaket konnte nicht gelesen werden."); }
  };
  const install = () => {
    if (!pkg || !integrity?.valid) return;
    saveKnowledgeStore(installKnowledgePackage(loadKnowledgeStore(), pkg));
    setStatus("Installiert: Regeln wurden als Kandidaten abgelegt und müssen noch freigegeben werden.");
  };
  const createFeedback = () => {
    if (!feedbackConsent) return;
    const entries = loadKnowledgeStore().entries;
    setFeedback(buildConsentBasedFeedback(entries, pkg?.packageId ?? "local-feedback", "generic_cad"));
    setStatus("Anonymisiertes Feedback vorbereitet. Es wurde nichts automatisch übertragen.");
  };
  const downloadFeedback = () => {
    if (!feedback) return;
    const blob = new Blob([JSON.stringify(feedback, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob); const anchor = document.createElement("a"); anchor.href = url; anchor.download = "konstruktionsprogramm-knowledge-feedback.json"; anchor.click(); URL.revokeObjectURL(url);
  };
  return <div className="min-h-screen bg-[#f5f7fa] p-6 text-[#17202b]"><header className="mx-auto flex max-w-5xl items-center justify-between"><div><Badge variant="outline">Lokale KI · Wissensverwaltung</Badge><h1 className="mt-3 text-3xl font-semibold text-[#18364a]">Wissenspaket installieren</h1><p className="mt-2 text-sm text-[#6c7d89]">Herstellerwissen wird getrennt vom Kundenprojekt importiert und erst nach Prüfung aktiviert.</p></div><Link href="/lokale-ki"><Button variant="outline"><ArrowLeft className="mr-2 h-4 w-4" />Zur lokalen KI</Button></Link></header><main className="mx-auto mt-6 grid max-w-5xl gap-5 lg:grid-cols-[1fr_360px]"><Card><CardHeader><CardTitle className="flex items-center gap-2"><UploadCloud className="h-5 w-5" />1. Paket auswählen</CardTitle></CardHeader><CardContent className="space-y-4"><label className="flex cursor-pointer items-center gap-3 rounded-lg border border-dashed p-5 text-sm"><FileUp className="h-5 w-5 text-[#37758c]" /><span><strong>JSON-Wissenspaket laden</strong><br /><span className="text-muted-foreground">Zum Beispiel core-cad-knowledge.v1.json</span></span><input className="sr-only" type="file" accept="application/json,.json" onChange={event => { const file = event.target.files?.[0]; if (file) void loadPackage(file); }} /></label>{pkg && <div className="rounded-lg bg-[#f5fafc] p-4 text-sm"><div className="flex items-center justify-between"><strong>{pkg.publisher}</strong><Badge variant="outline">Version {pkg.packageVersion}</Badge></div><div className="mt-2 text-muted-foreground">Paket: {pkg.packageId} · Regeln: {pkg.entries.length} · Ziel: {pkg.targetApplications.join(", ")}</div></div>}<div className={`rounded-lg p-3 text-sm ${integrity?.valid ? "bg-[#f3fbf6] text-[#42755a]" : "bg-[#fff8ec] text-[#8a642e]"}`}><ShieldCheck className="mr-2 inline h-4 w-4" />{status}</div><Button disabled={!pkg || !integrity?.valid} onClick={install} className="gap-2 bg-[#173b57] hover:bg-[#204c6c]"><CheckCircle2 className="h-4 w-4" />Paket installieren</Button></CardContent></Card><Card><CardHeader><CardTitle className="text-base">2. Datenschutz und Feedback</CardTitle></CardHeader><CardContent className="space-y-4 text-sm"><p className="text-muted-foreground">Kundenwissen, Projektnamen und Quellgeometrie bleiben lokal. Eine Rückgabe an den Hersteller wird niemals automatisch ausgeführt.</p><label className="flex items-start gap-2"><Checkbox checked={feedbackConsent} onCheckedChange={value => setFeedbackConsent(value === true)} /><span>Ich erlaube einen ausdrücklich ausgelösten, anonymisierten Feedback-Export von freigegebenen Regeln.</span></label><div className="flex gap-2"><Button variant="outline" disabled={!feedbackConsent} onClick={createFeedback}>Feedback vorbereiten</Button><Button variant="outline" disabled={!feedback} onClick={downloadFeedback}>Feedback exportieren</Button></div>{feedback && <div className="rounded bg-[#f3fbf6] p-3 text-xs text-[#42755a]">Export vorbereitet: keine Projektnamen, keine Quellgeometrie, keine automatische Übertragung.</div>}</CardContent></Card></main></div>;
}
