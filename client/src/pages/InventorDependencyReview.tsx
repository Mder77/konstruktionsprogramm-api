import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertTriangle, ArrowLeft, Check, FileCheck2, Link2, Rotate3D, ShieldCheck } from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "wouter";
import { plannerModulesFromQwen } from "@/lib/qwenPlan";
import { planSpatialModules } from "@/lib/spatialSkeleton";

export default function InventorDependencyReview() {
  const [approved, setApproved] = useState<Record<string, boolean>>({});
  const data = useMemo(() => {
    try {
      const raw = localStorage.getItem("constructionPlannerQwenResult");
      const storedModules = localStorage.getItem("constructionPlannerModules");
      const modules = storedModules ? JSON.parse(storedModules) : plannerModulesFromQwen(raw ? JSON.parse(raw) : null);
      const projectName = localStorage.getItem("constructionProjectName") || "Neue Industrieanlage";
      return { projectName, modules: planSpatialModules(modules, `${projectName}_Skeleton.ipt`) };
    } catch {
      return { projectName: "Neue Industrieanlage", modules: [] };
    }
  }, []);

  const reviewedCount = Object.values(approved).filter(Boolean).length;
  const allReviewed = data.modules.length > 0 && reviewedCount === data.modules.length;
  const completeReview = () => {
    if (!allReviewed) return;
    const approval = { format: "konstruktionsprogramm.inventor-dependency-approval.v1", projectName: data.projectName, approvedAt: new Date().toISOString(), constraintStatus: "NOT_ACTIVATED", modules: data.modules.map((module) => ({ name: module.name, parentSkeleton: module.placement.parentSkeleton, coordinateSystem: module.placement.coordinateSystem, x: module.placement.x, y: module.placement.y, z: module.placement.z, rotationX: module.placement.rotationX, rotationY: module.placement.rotationY, rotationZ: module.placement.rotationZ, dependencies: module.placement.dependencies, reviewStatus: "APPROVED" })) };
    localStorage.setItem("inventorDependencyApproval", JSON.stringify(approval));
    const blob = new Blob([JSON.stringify(approval, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a"); anchor.href = url; anchor.download = `${data.projectName.replace(/\s+/g, "_")}_dependency-approval.json`; anchor.click(); URL.revokeObjectURL(url);
  };

  return (
    <main className="min-h-screen bg-[#f4f7f8] px-6 py-8 text-slate-900">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <Link href="/skeleton-planer" className="mb-3 inline-flex items-center gap-2 text-sm text-slate-500 hover:text-slate-900"><ArrowLeft className="h-4 w-4" /> Zurück zum Skeleton-Planer</Link>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-cyan-700">Inventor-Übergabe · Review</p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight">Parent-/Child-Abhängigkeiten prüfen</h1>
            <p className="mt-2 max-w-3xl text-slate-600">Kontrollieren Sie UCS, räumliche Lage und Abhängigkeiten, bevor eine Inventor-Regel später echte Zwangsbedingungen erzeugen darf.</p>
          </div>
          <div className="flex gap-2">
            <Badge variant="outline" className="h-9 gap-2 px-3"><ShieldCheck className="h-4 w-4 text-emerald-600" /> Zwangsbedingungen deaktiviert</Badge>
            <Button disabled={!allReviewed} onClick={completeReview} className="gap-2"><FileCheck2 className="h-4 w-4" /> Freigabe exportieren</Button>
          </div>
        </div>

        <Card className="border-amber-200 bg-amber-50/70">
          <CardContent className="flex gap-3 p-4 text-sm text-amber-950"><AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" /><div><strong>Freigabegrenze:</strong> Diese Oberfläche prüft nur den Plan. Es werden keine Inventor-Dateien verändert und keine Abhängigkeiten aktiviert.</div></CardContent>
        </Card>

        <div className="grid gap-4 md:grid-cols-3">
          <Card><CardContent className="p-5"><p className="text-sm text-slate-500">Projekt</p><p className="mt-1 text-xl font-semibold">{data.projectName}</p><p className="mt-1 text-sm text-slate-500">Haupt-Skeleton als Parent</p></CardContent></Card>
          <Card><CardContent className="p-5"><p className="text-sm text-slate-500">Module im Plan</p><p className="mt-1 text-3xl font-semibold">{data.modules.length}</p><p className="mt-1 text-sm text-slate-500">{reviewedCount} von {data.modules.length} geprüft</p></CardContent></Card>
          <Card><CardContent className="p-5"><p className="text-sm text-slate-500">Nächster Exportstatus</p><p className="mt-1 text-xl font-semibold text-amber-700">{allReviewed ? "Review bereit" : "Prüfung erforderlich"}</p><p className="mt-1 text-sm text-slate-500">Danach manuelle Inventor-Freigabe</p></CardContent></Card>
        </div>

        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><Link2 className="h-5 w-5 text-cyan-700" /> Räumliche Abhängigkeiten</CardTitle></CardHeader>
          <CardContent className="p-0">
            {data.modules.length === 0 ? <div className="p-8 text-center text-slate-500">Noch kein lokaler Qwen-Plan gespeichert. Bitte zuerst den Skeleton-Planer analysieren.</div> : <div className="overflow-x-auto"><table className="w-full min-w-[980px] text-sm"><thead className="border-y bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500"><tr><th className="px-5 py-3">Child-Modul</th><th className="px-5 py-3">Parent-Skeleton</th><th className="px-5 py-3">UCS</th><th className="px-5 py-3">Position mm</th><th className="px-5 py-3">Rotation °</th><th className="px-5 py-3">Abhängigkeiten</th><th className="px-5 py-3">Review</th></tr></thead><tbody>{data.modules.map((module) => { const key = module.name; const isApproved = Boolean(approved[key]); return <tr key={key} className="border-b last:border-0"><td className="px-5 py-4 font-medium">{module.name}<div className="mt-1 text-xs text-slate-500">{module.kind}</div></td><td className="px-5 py-4 text-slate-600">{module.placement.parentSkeleton}</td><td className="px-5 py-4"><Badge variant="outline">{module.placement.coordinateSystem}</Badge></td><td className="px-5 py-4 font-mono text-xs">{module.placement.x} / {module.placement.y} / {module.placement.z}</td><td className="px-5 py-4 font-mono text-xs"><span className="inline-flex items-center gap-1"><Rotate3D className="h-3.5 w-3.5" />{module.placement.rotationX} / {module.placement.rotationY} / {module.placement.rotationZ}</span></td><td className="px-5 py-4 text-slate-600">{module.placement.dependencies.length ? module.placement.dependencies.join(", ") : "Keine"}</td><td className="px-5 py-4"><Button size="sm" variant={isApproved ? "default" : "outline"} className="gap-1.5" onClick={() => setApproved((current) => ({ ...current, [key]: !current[key] }))}>{isApproved ? <><Check className="h-4 w-4" /> Geprüft</> : "Prüfen"}</Button></td></tr>; })}</tbody></table></div>}
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
