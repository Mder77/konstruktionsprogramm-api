
## 10. Neuer Meilenstein: Standardorte, Handbücher und Erststart

Der Projektarbeitsbereich verwendet jetzt ein Workspace-Manifest v2. Es beschreibt neben Projekt-, Automatisierungs- und Visualisierungspfaden auch gemeinsame Bibliotheken, Kaufteile, Templates, öffentliche Projekte, Standardhandbuch sowie den benutzerbezogenen Bereich für Projekte, User-Handbuch, persönliches Wissen und Logs.

Die Produktentscheidung lautet: Erststart automatisch, Pfadänderung nur in Einstellungen. Der normale KI-Dialog soll direkt mit der Konstruktion beginnen und keine Dateipfade abfragen. Die WPF-/Windows-Laufzeit muss das Manifest später in tatsächliche Ordner- und Inventor-.ipj-Erstellung umsetzen. Der Webprototyp zeigt und exportiert den Plan; er besitzt in der Linux-Sandbox keinen Zugriff auf Windows-Dateisystem oder Inventor.

Das Standard-Konstruktionshandbuch liegt versioniert unter `handbooks/standard-konstruktionshandbuch.md`. Die Vorlage für persönliche Regeln liegt unter `handbooks/user-konstruktionshandbuch-template.md`. Ein persönliches Handbuch darf durch die KI nur als Kandidat erweitert werden. Der Standard bleibt unverändert; Firmen-, User- und Projektregeln werden getrennt angewendet.

### Architekturentscheidung zur Serverablage

Gemeinsame Bibliotheken, freigegebene Kaufteile, Templates, Standardhandbuch und öffentliche Projekte werden im Serverbetrieb in einem kontrollierten Firmenbereich abgelegt. Benutzer-Handbuch, persönliche Dialoge und persönliche Projekte werden unter einer Benutzer-ID getrennt. Eine öffentliche Projektfreigabe veröffentlicht niemals automatisch persönliches Handbuchwissen.
