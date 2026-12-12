import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import SkeletonPlanner from "@/pages/SkeletonPlanner";
import LocalAiStatus from "@/pages/LocalAiStatus";
import LocalAiSetup from "@/pages/LocalAiSetup";
import LocalAiConnect from "@/pages/LocalAiConnect";
import KnowledgePackageSetup from "@/pages/KnowledgePackageSetup";
import KnowledgeVault from "@/pages/KnowledgeVault";
import InventorDependencyReview from "@/pages/InventorDependencyReview";
import VisualizationStudio from "@/pages/VisualizationStudio";
import ReferenceRebuild from "@/pages/ReferenceRebuild";
import ProjectArtifacts from "@/pages/ProjectArtifacts";
import ProjectWorkspace from "@/pages/ProjectWorkspace";
import PreliminarySizing from "@/pages/PreliminarySizing";
import FlexibleSizing from "@/pages/FlexibleSizing";
import ManufacturingJournal from "@/pages/ManufacturingJournal";
import ProjectManagement from "@/pages/ProjectManagement";
import AudioStudio from "@/pages/AudioStudio";
import InventorDialogue from "@/pages/InventorDialogue";
import SemanticNaming from "@/pages/SemanticNaming";
import DevelopmentProgress from "@/pages/DevelopmentProgress";
import ChangeManagement from "@/pages/ChangeManagement";
import FileRenameRepair from "@/pages/FileRenameRepair";
import ReconstructionBatch from "@/pages/ReconstructionBatch";
import ProjectChat from "@/pages/ProjectChat";
import RemoteQueue from "@/pages/RemoteQueue";
import ConstructionWorkbench from "@/pages/ConstructionWorkbench";
import ProcessingJournal from "@/pages/ProcessingJournal";
import ComplianceAudit from "@/pages/ComplianceAudit";
import ComplianceSettings from "@/pages/ComplianceSettings";
import ProjectSettings from "@/pages/ProjectSettings";
import ITInstallationAudit from "@/pages/ITInstallationAudit";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";

function Router() {
  return (
    <Switch>
      <Route path="/" component={ConstructionWorkbench} />
      <Route path="/index.html" component={ConstructionWorkbench} />
      <Route path="/kopierjournal" component={Home} />
      <Route path="/verarbeitungsjournal" component={ProcessingJournal} />
      <Route path="/compliance-audit" component={ComplianceAudit} />
      <Route path="/einstellungen/compliance" component={ComplianceSettings} />
      <Route path="/einstellungen/projekt" component={ProjectSettings} />
      <Route path="/compliance-it-prueflauf" component={ITInstallationAudit} />
      <Route path="/skeleton-planer" component={SkeletonPlanner} />
      <Route path="/inventor-review" component={InventorDependencyReview} />
      <Route path="/visualisierung" component={VisualizationStudio} />
      <Route path="/referenz-neuaufbau" component={ReferenceRebuild} />
      <Route path="/projektakte" component={ProjectArtifacts} />
      <Route path="/projektarbeitsbereich" component={ProjectWorkspace} />
      <Route path="/vorauslegung" component={PreliminarySizing} />
      <Route path="/flexible-vorauslegung" component={FlexibleSizing} />
      <Route path="/fertigungsjournal" component={ManufacturingJournal} />
      <Route path="/projektleitung" component={ProjectManagement} />
      <Route path="/audio-studio" component={AudioStudio} />
      <Route path="/inventor-dialog" component={InventorDialogue} />
      <Route path="/dateinamen" component={SemanticNaming} />
      <Route path="/fortschritt" component={DevelopmentProgress} />
      <Route path="/aenderungsmanagement" component={ChangeManagement} />
      <Route path="/datei-umbenennen" component={FileRenameRepair} />
      <Route path="/altbestand-rekonstruktion" component={ReconstructionBatch} />
      <Route path="/projektchat" component={ProjectChat} />
      <Route path="/remote-queue" component={RemoteQueue} />
      <Route path="/lokale-ki" component={LocalAiStatus} />
      <Route path="/lokale-ki/einrichten" component={LocalAiSetup} />
      <Route path="/lokale-ki/verbinden" component={LocalAiConnect} />
      <Route path="/lokale-ki/wissenspaket" component={KnowledgePackageSetup} />
      <Route path="/lokale-ki/vault" component={KnowledgeVault} />
      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
