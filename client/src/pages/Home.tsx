import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { trpc } from "@/lib/trpc";
import {
  AlertTriangle,
  ArrowRight,
  Check,
  ChevronRight,
  CircleDashed,
  FileSpreadsheet,
  FolderKanban,
  Hash,
  Link2,
  LockKeyhole,
  PanelLeft,
  RefreshCw,
  ShieldCheck,
  Wrench,
} from "lucide-react";
import { useState } from "react";
import { useLocation } from "wouter";
import { journalFromLocalQwen } from "@/lib/projectJournal";
import { buildCopyRepairWorkflow } from "@/lib/copyRepairWorkflow";

const journalSeed = [
  { id: 1, type: "Skeleton", source: "Fahrzeug_A_Skeleton.ipt", target: "24010001_Fahrzeug_B_Skeleton.ipt", number: "24010001", action: "Kopieren", status: "Geprüft" },
  { id: 2, type: "Baugruppe", source: "Rahmen_A.iam", target: "24010002_Rahmen_B.iam", number: "24010002", action: "Kopieren", status: "Geprüft" },
  { id: 3, type: "Bauteil", source: "Seitenplatte_L_A.ipt", target: "24010003_Seitenplatte_L_B.ipt", number: "24010003", action: "Kopieren", status: "Prüfung" },
  { id: 4, type: "Excel", source: "Fahrzeug_A.xlsx", target: "Fahrzeug_B.xlsx", number: "—", action: "Kopieren", status: "Verknüpft" },
  { id: 5, type: "Normteil", source: "Lager_6205.ipt", target: "Lager_6205.ipt", number: "—", action: "Wiederverwenden", status: "Bibliothek" },
];

const parameters = [
  ["FRAME.LENGTH", "Rahmenlänge", "2000", "mm", "Excel → CAD"],
  ["FRAME.WIDTH", "Rahmenbreite", "1000", "mm", "Excel → CAD"],
  ["FRAME.HEIGHT", "Fahrzeughöhe", "650", "mm", "Excel → CAD"],
  ["LOAD.PAYLOAD", "Nutzlast", "800", "kg", "Berechnung → CAD"],
];

export default function Home() {
  const health = trpc.health.useQuery(undefined, { retry: false });
  const [, navigate] = useLocation();
  const [activeTab, setActiveTab] = useState("journal");
  const localProject = journalFromLocalQwen();
  const [rows, setRows] = useState(localProject?.rows || journalSeed);
  const [projectName] = useState(localProject?.projectName || "Fahrzeug_B");
  const [selectedId, setSelectedId] = useState(localProject ? 2 : 3);
  const [approvalState, setApprovalState] = useState<Record<number, "freigegeben" | "zurückgewiesen" | "manuell">>({});
  const [journalMessage, setJournalMessage] = useState("");

  const updateTarget = (id: number, target: string) => {
    setRows(current => current.map(row => row.id === id ? { ...row, target, status: "Reparatur offen" } : row));
  };

  const copyWorkflow = buildCopyRepairWorkflow(
    `${projectName}_Quelle`,
    `${projectName}_Kopie`,
    rows.map(row => ({
      sourceFile: row.source,
      targetFile: row.target,
      fileType: row.source.toLowerCase().endsWith(".ipt") ? "ipt" as const : row.source.toLowerCase().endsWith(".iam") ? "iam" as const : row.source.toLowerCase().endsWith(".idw") ? "idw" as const : row.source.toLowerCase().endsWith(".xlsx") ? "xlsx" as const : "other" as const,
      action: row.action === "Wiederverwenden" ? "reuse" as const : "copy" as const,
      references: row.status === "Reparatur offen" ? [row.source] : [],
      repairedReferences: row.status === "Reparatur offen" ? [row.target] : [],
      status: row.status === "Reparatur offen" ? "planned" as const : "verified" as const,
      note: row.status === "Reparatur offen" ? "Neue Zielreferenz prüfen" : "Alt-zu-Neu-Zuordnung vorhanden",
    })),
  );

  const selected = rows.find(row => row.id === selectedId) ?? rows[0];
  const checked = rows.filter(row => row.status === "Geprüft" || row.status === "Verknüpft" || row.status === "Bibliothek").length;
  const pendingApprovals = rows.filter(row => !approvalState[row.id] && row.action !== "Wiederverwenden").length;
  const conflicts = rows.filter(row => row.status === "Reparatur offen" || approvalState[row.id] === "manuell");
  const approveRow = (id: number) => setApprovalState(current => ({ ...current, [id]: "freigegeben" }));
  const rejectRow = (id: number) => setApprovalState(current => ({ ...current, [id]: "zurückgewiesen" }));
  const markManual = (id: number) => setApprovalState(current => ({ ...current, [id]: "manuell" }));
  const approveConflictFree = () => setApprovalState(current => Object.fromEntries(rows.map(row => [row.id, row.status === "Reparatur offen" ? (current[row.id] ?? "manuell") : "freigegeben"])));
  const reanalyze = () => { const refreshed = journalFromLocalQwen(); setRows(refreshed?.rows || journalSeed); setSelectedId(refreshed ? 2 : 3); setApprovalState({}); setJournalMessage("Das Kopierjournal wurde aus den lokalen Projektdaten neu analysiert."); };
  const releaseJournal = () => { approveConflictFree(); setJournalMessage("Das Journal ist für die nächste menschliche Prüfung vorbereitet. Es wurde kein CAD-Auftrag automatisch ausgeführt."); };
  const exportAudit = () => { const payload = { format: "konstruktionsprogramm.copy-audit.v1", projectName, workflow: copyWorkflow, approvals: approvalState, rows, exportedAt: new Date().toISOString() }; const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" }); const url = URL.createObjectURL(blob); const anchor = document.createElement("a"); anchor.href = url; anchor.download = `${projectName}_kopier-audit.json`; anchor.click(); URL.revokeObjectURL(url); };

  return (
    <div className="min-h-screen bg-[#f5f7fa] text-[#17202b]">
      <header className="flex h-16 items-center justify-between border-b border-[#dce3ea] bg-white px-7">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#173b57] text-white shadow-sm"><Wrench className="h-4 w-4" /></div>
          <div><p className="text-[11px] font-semibold uppercase tracking-[0.19em] text-[#6b7b89]">Konstruktionsprogramm</p><h1 className="text-[17px] font-semibold tracking-tight">Produktdaten & CAD-Automatisierung</h1></div>
        </div>
        <div className="flex items-center gap-3">
          <Badge variant="outline" className="border-[#bad7c6] bg-[#f2fbf5] px-3 py-1 text-[#28734b]"><span className="mr-2 h-1.5 w-1.5 rounded-full bg-[#3f9d68]" /> API online</Badge>
          <Button variant="outline" size="sm" className="gap-2" onClick={() => navigate("/projektarbeitsbereich")}><PanelLeft className="h-4 w-4" /> Arbeitsbereich</Button>
        </div>
      </header>

      <div className="grid min-h-[calc(100vh-4rem)] grid-cols-[218px_1fr]">
        <aside className="border-r border-[#dce3ea] bg-[#eef2f5] px-3 py-5">
          <p className="px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-[#81909d]">Projekt</p>
          <div className="mt-3 rounded-xl border border-[#cbd8e2] bg-white p-3 shadow-sm"><div className="flex items-start gap-2"><FolderKanban className="mt-0.5 h-4 w-4 text-[#2f668c]" /><div><p className="text-sm font-semibold">{projectName}</p><p className="mt-1 text-[11px] text-[#71808c]">{localProject ? "Lokaler Qwen-Plan" : "Variante aus Fahrzeug_A"}</p></div></div><div className="mt-3 flex justify-between text-[11px] text-[#71808c]"><span>Entwurf</span><span>Revision 0</span></div></div>
          <nav className="mt-5 space-y-1 text-sm"><button onClick={() => setActiveTab("journal")} className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left ${activeTab === "journal" ? "bg-[#d9e8f2] font-semibold text-[#173b57]" : "text-[#536574] hover:bg-white"}`}><Hash className="h-4 w-4" /> Kopierjournal</button><button onClick={() => setActiveTab("parameters")} className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left ${activeTab === "parameters" ? "bg-[#d9e8f2] font-semibold text-[#173b57]" : "text-[#536574] hover:bg-white"}`}><FileSpreadsheet className="h-4 w-4" /> Excel / Parameter</button><button onClick={() => navigate("/referenz-neuaufbau")} className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-[#536574] hover:bg-white"><Link2 className="h-4 w-4" /> Referenzen</button><button onClick={() => navigate("/inventor-dialog")} className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-[#536574] hover:bg-white"><Wrench className="h-4 w-4" /> CAD-Agent</button></nav>
          <Separator className="my-6 bg-[#d5dfe7]" />
          <div className="rounded-lg border border-[#d4dde4] bg-[#f8fafb] p-3"><div className="flex items-center gap-2 text-xs font-semibold text-[#485d6d]"><ShieldCheck className="h-4 w-4 text-[#447b63]" /> Sicherheitsagent extern</div><p className="mt-2 text-[11px] leading-4 text-[#73818c]">Konstruktionsdaten bleiben von der Sicherheitslogik getrennt.</p><Badge variant="secondary" className="mt-3 text-[10px]">Schnittstelle vorbereitet</Badge></div>
        </aside>

        <main className="p-7">
          <div className="mx-auto max-w-[1380px]">
            <div className="mb-7 flex items-end justify-between"><div><div className="flex items-center gap-2 text-xs text-[#748490]"><span>Projekte</span><ChevronRight className="h-3 w-3" /><span>{projectName}</span><ChevronRight className="h-3 w-3" /><span className="text-[#273c4b]">Vorbereitung</span></div><h2 className="mt-3 text-[29px] font-semibold tracking-tight text-[#18364a]">Kopierjournal vorbereiten</h2><p className="mt-1.5 text-sm text-[#6c7d89]">{localProject ? "Aktueller lokaler Qwen-Plan · Dateinamen und Skeleton-Verknüpfungen prüfen." : "Kontrollieren Sie Dateinamen, Nummern und Referenzen, bevor der CAD-Agent kopiert."}</p>{journalMessage && <p className="mt-2 text-xs text-[#347653]">{journalMessage}</p>}</div><div className="flex gap-2"><Button variant="outline" className="gap-2" onClick={reanalyze}><RefreshCw className="h-4 w-4" /> Neu analysieren</Button><Button onClick={releaseJournal} className="gap-2 bg-[#173b57] hover:bg-[#204c6c]"><Check className="h-4 w-4" /> Journal freigeben</Button></div></div>

            <div className="grid gap-4 md:grid-cols-6"><Metric label="Kopierobjekte" value={String(rows.length)} detail={localProject ? "aus Qwen-Plan übernommen" : "5 Dateien erkannt"} icon={<FolderKanban className="h-4 w-4" />} /><Metric label="Nummern vorgeschlagen" value={localProject ? `${rows.filter(row => row.number !== "—").length} / ${rows.filter(row => row.number !== "—").length}` : "3 / 3"} detail="achtstellig & eindeutig" icon={<Hash className="h-4 w-4" />} /><Metric label="Referenzprüfung" value={`${checked} / ${rows.length}`} detail={localProject ? "lokale Qwen-Prüfung" : "1 manuelle Prüfung"} icon={<Link2 className="h-4 w-4" />} /><Metric label="Reparaturstatus" value={copyWorkflow.status === "planned" ? "Bereit" : copyWorkflow.status} detail={`${rows.filter(row => row.status === "Reparatur offen").length} Änderungen offen`} icon={<RefreshCw className="h-4 w-4" />} /><Metric label="Freigaben offen" value={String(pendingApprovals)} detail="Einzelprüfung erforderlich" icon={<Check className="h-4 w-4" />} /><Metric label="Sicherheitsstatus" value="Getrennt" detail="externer Agent" icon={<LockKeyhole className="h-4 w-4" />} /></div>

            <Card className="mt-5 border-[#dce3ea] shadow-[0_3px_12px_rgba(38,61,79,0.04)]"><CardContent className="space-y-4 p-4"><div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-sm font-semibold text-[#284557]">Freigabe- und Konfliktprüfung</p><p className="mt-1 text-xs text-[#71828d]">{pendingApprovals} Dateien warten auf Einzelprüfung · {conflicts.length} Konflikte oder manuelle Korrekturen</p></div><div className="flex flex-wrap gap-2"><Button variant="outline" size="sm" onClick={approveConflictFree}>Konfliktfreie freigeben</Button><Button variant="outline" size="sm" onClick={exportAudit}>Audit exportieren</Button></div></div><div className="flex flex-wrap gap-2">{rows.filter(row => row.action !== "Wiederverwenden").map(row => <div key={row.id} className="flex items-center gap-1 rounded-full border border-[#dce5eb] bg-white px-2 py-1 text-[10px]"><span className="max-w-[130px] truncate text-[#526b79]">{row.target}</span><button onClick={() => approveRow(row.id)} className="rounded px-1 text-[#347653] hover:bg-[#edf8f1]">Freigeben</button><button onClick={() => markManual(row.id)} className="rounded px-1 text-[#9a762e] hover:bg-[#fff7e8]">Manuell</button><button onClick={() => rejectRow(row.id)} className="rounded px-1 text-[#a54e4e] hover:bg-[#fff0f0]">Zurück</button></div>)}</div>{conflicts.length > 0 && <div className="grid gap-2 rounded-lg border border-[#f1ddaf] bg-[#fffaf0] p-3 text-xs text-[#866c35] md:grid-cols-2">{conflicts.map(row => <div key={row.id}><strong>{row.source}</strong> → {row.target}<div className="mt-1 text-[11px]">Referenzreparatur und manuelle Prüfung erforderlich.</div></div>)}</div>}</CardContent></Card>

            <div className="mt-6 grid gap-5 xl:grid-cols-[1fr_330px]">
              <Card className="border-[#dce3ea] shadow-[0_5px_18px_rgba(38,61,79,0.05)]"><CardHeader className="border-b border-[#e6ebef] pb-4"><div className="flex items-center justify-between"><div><CardTitle className="text-base text-[#1e3b4e]">Kontrolljournal</CardTitle><p className="mt-1 text-xs text-[#788894]">Quelle → neue Variante · Änderungen werden protokolliert</p></div><Badge variant="outline" className="border-[#d5e0e7] font-normal text-[#657784]">Entwurf · nicht ausgeführt</Badge></div></CardHeader><CardContent className="p-0"><Tabs value={activeTab} onValueChange={setActiveTab}><div className="border-b border-[#e6ebef] px-5 pt-2"><TabsList className="h-11 bg-transparent"><TabsTrigger value="journal" className="text-xs data-[state=active]:border-b-2 data-[state=active]:border-[#2c718e]">Dateien & Verknüpfungen</TabsTrigger><TabsTrigger value="parameters" className="text-xs data-[state=active]:border-b-2 data-[state=active]:border-[#2c718e]">Übergabeparameter</TabsTrigger></TabsList></div><TabsContent value="journal" className="m-0"><div className="grid grid-cols-[1fr_280px]"><div className="overflow-x-auto"><table className="w-full text-left text-xs"><thead className="bg-[#f8fafb] text-[10px] uppercase tracking-[0.08em] text-[#82919d]"><tr><th className="px-5 py-3 font-semibold">Typ / Quelldatei</th><th className="px-3 py-3 font-semibold">Neue Datei</th><th className="px-3 py-3 font-semibold">Aktion</th><th className="px-3 py-3 font-semibold">Status</th></tr></thead><tbody>{rows.map(row => <tr key={row.id} onClick={() => setSelectedId(row.id)} className={`cursor-pointer border-t border-[#edf0f2] align-top transition-colors ${selectedId === row.id ? "bg-[#f1f7fa]" : "hover:bg-[#fafcfd]"}`}><td className="px-5 py-4"><p className="font-semibold text-[#2b4352]">{row.type}</p><p className="mt-1 whitespace-nowrap text-[#7b8993]">{row.source}</p></td><td className="px-3 py-4"><Input value={row.target} onChange={event => updateTarget(row.id, event.target.value)} className="h-8 min-w-[220px] border-[#dce5eb] bg-white text-[11px]" /></td><td className="px-3 py-4"><span className="inline-flex rounded-full bg-[#edf3f6] px-2 py-1 text-[10px] font-medium text-[#486777]">{row.action}</span>{row.number !== "—" && <p className="mt-2 font-mono text-[10px] text-[#78909e]">{row.number}</p>}</td><td className="px-3 py-4"><Status status={approvalState[row.id] ?? row.status} /></td></tr>)}</tbody></table></div><div className="border-l border-[#e6ebef] bg-[#fbfcfd] p-5"><p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#81909d]">Referenzdetails</p><div className="mt-4 rounded-lg border border-[#dce5eb] bg-white p-3"><p className="text-xs font-semibold text-[#284557]">{selected?.source}</p><div className="my-3 flex items-center gap-2 text-[10px] text-[#82919d]"><ArrowRight className="h-3 w-3 text-[#4f899f]" /> wird zu</div><p className="break-all font-mono text-[11px] text-[#2c6680]">{selected?.target}</p></div><div className="mt-4 space-y-3 text-xs"><DetailRow label="Kopiermodus" value={selected?.action ?? "—"} /><DetailRow label="Dateinummer" value={selected?.number ?? "—"} mono /><DetailRow label="Inventor-Referenz" value={selected?.type === "Normteil" ? "unverändert" : "wird neu aufgebaut"} /></div><div className="mt-5 rounded-lg border border-[#f1ddaf] bg-[#fffaf0] p-3 text-[11px] leading-4 text-[#866c35]"><AlertTriangle className="mb-2 h-4 w-4" />Manuell geänderte Namen werden vor der Ausführung nochmals auf doppelte Referenzen geprüft.</div></div></div></TabsContent><TabsContent value="parameters" className="m-0"><div className="p-5"><div className="mb-4 rounded-lg border border-[#d9e6ec] bg-[#f5fafc] p-4 text-xs text-[#557281]"><FileSpreadsheet className="mr-2 inline h-4 w-4 text-[#37758c]" /> Sheet <strong>Uebergabe</strong> · führende Quelle für die Skeleton-Parameter</div><div className="overflow-hidden rounded-lg border border-[#e1e8ed]"><table className="w-full text-left text-xs"><thead className="bg-[#f8fafb] text-[10px] uppercase tracking-[0.08em] text-[#82919d]"><tr><th className="px-4 py-3">Parameter-ID</th><th className="px-4 py-3">Bezeichnung</th><th className="px-4 py-3">Wert</th><th className="px-4 py-3">Einheit</th><th className="px-4 py-3">Richtung</th></tr></thead><tbody>{parameters.map(row => <tr key={row[0]} className="border-t border-[#edf0f2]"><td className="px-4 py-3 font-mono text-[11px] text-[#2d7189]">{row[0]}</td><td className="px-4 py-3 text-[#4b5f6b]">{row[1]}</td><td className="px-4 py-3 font-semibold text-[#273f4e]">{row[2]}</td><td className="px-4 py-3 text-[#73828d]">{row[3]}</td><td className="px-4 py-3 text-[#718995]">{row[4]}</td></tr>)}</tbody></table></div></div></TabsContent></Tabs></CardContent></Card>
              <div className="space-y-5"><Card className="border-[#dce3ea] shadow-[0_5px_18px_rgba(38,61,79,0.05)]"><CardHeader className="pb-3"><CardTitle className="text-sm text-[#284557]">Prüffortschritt</CardTitle></CardHeader><CardContent><div className="flex items-end justify-between"><span className="text-3xl font-semibold tracking-tight text-[#183b50]">{Math.round((checked / rows.length) * 100)}%</span><span className="text-xs text-[#768895]">vor Freigabe</span></div><Progress value={(checked / rows.length) * 100} className="mt-3 h-2 bg-[#e8eef2]" /><div className="mt-4 space-y-3"><CheckLine label="Dateinamen generiert" done /><CheckLine label="Achtstellige Nummern" done /><CheckLine label="Normteile markiert" done /><CheckLine label="Inventor-Referenzen" done={false} /></div></CardContent></Card><Card className="border-[#dce3ea] bg-[#173b57] text-white shadow-[0_5px_18px_rgba(38,61,79,0.12)]"><CardContent className="p-5"><div className="flex items-center gap-2 text-sm font-semibold"><CircleDashed className="h-4 w-4 text-[#91cfbd]" /> Nächster Schritt</div><p className="mt-3 text-xs leading-5 text-[#c7d8e3]">Nach der Freigabe übernimmt der lokale CAD-Agent die Inventor-kompatible Kopie. Der externe Sicherheitsagent bleibt eine getrennte Kontrollinstanz.</p><Button onClick={() => navigate("/remote-queue")} variant="secondary" className="mt-4 w-full justify-between bg-white text-[#173b57] hover:bg-[#edf6f8]">Agent-Auftrag ansehen <ArrowRight className="h-4 w-4" /></Button></CardContent></Card></div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

function Metric({ label, value, detail, icon }: { label: string; value: string; detail: string; icon: React.ReactNode }) { return <Card className="border-[#dce3ea] shadow-[0_3px_12px_rgba(38,61,79,0.04)]"><CardContent className="p-4"><div className="flex items-center justify-between"><span className="text-[11px] font-medium text-[#71828d]">{label}</span><span className="text-[#4b8499]">{icon}</span></div><p className="mt-2 text-2xl font-semibold tracking-tight text-[#1a3c50]">{value}</p><p className="mt-1 text-[10px] text-[#82919d]">{detail}</p></CardContent></Card>; }
function Status({ status }: { status: string }) { const positive = ["Geprüft", "Verknüpft", "Bibliothek"].includes(status); return <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2 py-1 text-[10px] font-medium ${positive ? "bg-[#edf8f1] text-[#347653]" : "bg-[#fff7e8] text-[#9a762e]"}`}><span className={`h-1.5 w-1.5 rounded-full ${positive ? "bg-[#4fa36d]" : "bg-[#d3a33c]"}`} />{status}</span>; }
function DetailRow({ label, value, mono }: { label: string; value: string; mono?: boolean }) { return <div className="flex items-center justify-between gap-3 border-b border-[#edf0f2] pb-2"><span className="text-[#7c8b95]">{label}</span><span className={`text-right font-medium text-[#3e5867] ${mono ? "font-mono text-[10px]" : ""}`}>{value}</span></div>; }
function CheckLine({ label, done }: { label: string; done: boolean }) { return <div className="flex items-center gap-2 text-xs text-[#667a86]"><span className={`flex h-4 w-4 items-center justify-center rounded-full ${done ? "bg-[#e4f4ea] text-[#3c8a5d]" : "bg-[#f1f3f4] text-[#98a5ad]"}`}>{done ? <Check className="h-3 w-3" /> : <span className="h-1.5 w-1.5 rounded-full bg-[#a8b4bb]" />}</span>{label}</div>; }
