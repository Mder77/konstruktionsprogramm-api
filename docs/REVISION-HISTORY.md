# Revisionshistorie

## Revisionsregel

Jede Änderung an Quellcode, Installer, Buildquelle, produktwirksamer Dokumentation oder ausgeliefertem Paket erhält eine neue, eindeutig höhere Revision. Revisionsnummern werden nicht wiederverwendet. Release-Manifest, Dateiname, Prüfsumme und Artefakttyp müssen zusammenpassen.

## Einträge

| Revision | Datum | Artefakttyp | Beschreibung |
|---|---|---|---|
| R1.4.0 | 2026-12-10 | Windows-Testpaket | Letzter R1-Teststand mit WPF-Installer und lokaler Browseroberfläche. |
| R1.4.1 | 2026-12-10 | Dokumentationsrevision | Fortlaufende Revisionsregel ergänzt. Buildquelle und fertiger Installer werden ausdrücklich getrennt bezeichnet. Kein neues Installationsartefakt ausgegeben. |
| R1.4.2 | 2026-12-10 | Firmeninstaller-Buildquellenpaket | Buildquellen für den nativen WPF-/WebView2-Firmeninstaller neu ausgegeben. Das Paket enthält ausdrücklich keine fertige EXE oder MSI. |
| R1.4.3 | 2026-12-10 | Automatisierter Windows-Buildworkflow | Privater beziehungsweise freigegebener GitHub-Actions-Workflow für den Windows-Build ergänzt. Der Workflow erzeugt MSI, Setup-EXE, Manifest und SHA-256 als Buildartefakte; eine menschliche Smoke-Prüfung und Signierung bleiben erforderlich. |
| R1.4.4 | 2026-12-10 | Installer-Buildkorrektur | WiX-Burn-Erweiterung für den Bootstrapper-Build explizit eingebunden, damit die Setup-EXE auf dem Windows-Runner erzeugt werden kann. |
| R1.4.5 | 2026-12-10 | WiX-MSI-Buildkorrektur | WiX-v4-ComponentGroup in die zulässige Fragmentstruktur verschoben, nachdem der Windows-Runner die vorherige DirectoryRef-Struktur abgewiesen hatte. |
| R1.4.6 | 2026-12-10 | WiX-Files-Buildkorrektur | WiX-v4-Files direkt als Paketinhalt mit Installationsverzeichnis definiert, nachdem ComponentGroup/Files vom Windows-Runner abgewiesen wurde. |
| R1.4.7 | 2026-12-10 | WiX-Feature-Buildkorrektur | WiX-v4-Files innerhalb des Features definiert; diese Position ist laut WiX-Schema für die automatische Dateiernte zulässig. |
| R1.4.8 | 2026-12-10 | WiX-Komponenten-Buildkorrektur | Die instabile WiX-Files-Kurzsyntax entfernt. Der Windows-Build erzeugt aus den veröffentlichten Dateien ein vollständiges WiX-v4-Fragment mit expliziten Komponenten und bindet dieses über eine ComponentGroup ein. |
| R1.4.9 | 2026-12-10 | WiX-GUID-Buildkorrektur | Für jede Datei werden stabile, aus dem relativen Installationspfad abgeleitete Component-GUIDs erzeugt, damit gleichnamige lokalisierte Ressourcen-DLLs keine doppelten GUIDs mehr erhalten. |
| R1.4.10 | 2026-12-10 | WiX-Burn-Buildkorrektur | Die WiX-Bal-Erweiterung wird im GitHub-Windows-Runner vor dem Bootstrapper-Build explizit installiert. |
| R1.4.11 | 2026-12-10 | WiX-Burn-Buildkorrektur | Die Bal-Erweiterung wird global in den WiX-Erweiterungscache installiert, damit der Bootstrapper sie unabhängig vom Arbeitsverzeichnis findet. |
| R1.4.12 | 2026-12-10 | WiX-Burn-Buildkorrektur | Die Bal-Erweiterung wird passend zur vom Windows-Runner aufgelösten WiX-Version 7.0.1 explizit gepinnt. |
| R1.4.13 | 2026-12-10 | WiX-Burn-Buildkorrektur | Den in WiX 7 umbenannten Erweiterungsnamen `WixToolset.BootstrapperApplications.wixext` im Runner und im Bundle-Build verwendet. |
| R1.4.14 | 2026-12-10 | WiX-Burn-Buildkorrektur | WiX-CLI, Bal-Erweiterung und Bundle-Aufruf konsistent auf WiX 4.0.6 festgelegt; die WiX-7-Umbenennung wird damit nicht mehr im WiX-v4-Buildpfad verwendet. |
| R1.4.15 | 2026-12-10 | WiX-Bundle-Buildkorrektur | Das in WiX v4 nicht unterstützte `DisplayInternalUI`-Attribut aus `MsiPackage` entfernt. |
| R1.4.16 | 2026-12-10 | Auslieferungs- und UI-Korrektur | Der Windows-Build erzeugt vor `dotnet publish` die aktuelle Vite-Oberfläche und kopiert sie ausschließlich nach `desktop/wwwroot`. Der Startarbeitsbereich enthält direkte, echte Wege zu Projektchat, lokaler KI-Verbindung, Skeleton-/Industrieanlagenplanung, Arbeitsbereich und Verarbeitungsjournal. |
| R1.4.17 | 2026-12-10 | Windows-Workflowkorrektur | Die pnpm-Aktion verwendet ausschließlich die im `packageManager` gepinnte und geprüfte Version, damit der Windows-Runner nicht wegen doppelter Versionsangaben abbricht. |
| R1.4.18 | 2026-12-10 | Bedienbarkeits- und Navigationskorrektur | Handlerlose Aktionen im Kopierjournal und Projektarbeitsbereich verkabelt: echte Navigation zu Referenz-Neuaufbau, Inventor-Dialog, Auftragswarteschlange und Arbeitsbereich ergänzt; Neu-Analyse, Journalfreigabe und Einrichtungsmanifest führen sichtbare lokale Aktionen aus. |
| R1.4.19 | 2026-12-11 | Native Desktop-Shell und Bedienbarkeitsprüfung | Die WPF-Anwendung erhält eine eigene native Kopfzeile, Seitenleiste, Statusleiste und echte Modulnavigation. Externe Browserfenster werden weiterhin blockiert; die bestehenden Fachmodule bleiben als lokale WebView2-Übergangsschicht eingebettet. Der Batch-Ausgabemanifest-Button wurde verkabelt und der externe Ollama-Link durch eine native Installeraktion ersetzt. XAML-XML, TypeScript, 34 Tests und Produktionsbuild wurden geprüft; ein Windows-PC-Smoke-Test bleibt vor der Auslieferung erforderlich. |
| R1.4.20 | 2026-12-11 | Installer-Auffindbarkeitskorrektur | Die MSI-Installation legt jetzt eine Startmenügruppe und eine Desktop-Verknüpfung für `Konstruktionsprogramm.exe` an. Die Verknüpfungen werden bei der Deinstallation entfernt; die Anwendung bleibt zusätzlich im Installationsordner unter `C:\Program Files\Konstruktionsprogramm` auffindbar. |
| R1.4.21 | 2026-12-11 | WebView2-Start- und Runtime-Korrektur | Der native Host prüft vor dem Start die WebView2-Runtime und die ausgelieferte `wwwroot/index.html` und zeigt bei fehlenden Komponenten eine verständliche Reparaturmeldung. Der Burn-Installer erkennt die Microsoft-WebView2-Runtime über die offizielle Registry-Kennung und installiert den Evergreen-Bootstrapper bei Bedarf automatisch vor der MSI. |
| R1.4.22 | 2026-12-11 | WiX-v4-WebView2-Buildkorrektur | Die WebView2-Registry-Suche verwendet die WiX-v4-Attribute `Bitness` und `DetectCondition`; der Evergreen-Bootstrapper verwendet `InstallArguments`. Die vorherige R1.4.21-Runnerdiagnose wegen veralteter WiX-v3-Attributnamen ist damit behoben. |
| R1.4.23 | 2026-12-11 | WiX-v4-Bundlekorrektur | Die gemeinsam genutzte WebView2-Runtime wird mit `Permanent="yes"` gekennzeichnet. Dadurch verlangt WiX v4 keine Deinstallationsargumente und die Runtime bleibt nach der Entfernung des Konstruktionsprogramms für andere WebView2-Anwendungen erhalten. |
| R1.4.24 | 2026-12-11 | WiX-Dateipfadkorrektur | Der Generator erhält die relativen Unterordner der veröffentlichten Anwendung. `wwwroot/index.html`, `wwwroot/assets` und `wwwroot/__manus__` werden dadurch im MSI unter dem Installationsordner in ihrer Verzeichnisstruktur abgelegt statt flach kopiert. |
| R1.4.25 | 2026-12-11 | Native Startpfadkorrektur | Die WPF-Shell startet die eingebettete React-Anwendung über die Root-URL statt über `/index.html`, weil der direkte Dateipfad vom React-Router als unbekannte Fachroute zur 404-Seite geführt wurde. Eine kompatible `/index.html`-Route bleibt zusätzlich vorhanden. |
| R1.4.26 | 2026-12-11 | WebView2-Host-Mapping-Korrektur | Der virtuelle Host wird von `app.konstruktionsprogramm.local` auf den reservierten WebView2-kompatiblen Host `appassets.example` umgestellt. Damit wird die Windows-/WebView2-Behandlung von `.local` als lokale Namensauflösung vermieden, die zu `ERR_ACCESS_DENIED` geführt hat. |
| R1.4.27 | 2026-12-11 | WebView2-Startpfadkorrektur | Der virtuelle Host wird auf den nachweislich funktionierenden `app.konstruktionsprogramm.local` zurückgestellt. Die WPF-Shell lädt wieder die konkrete Datei `/index.html`, während die React-Route `/index.html` den Startarbeitsbereich rendert. Dadurch werden sowohl der Router-404 als auch der beim Root-Verzeichnis auftretende `ERR_ACCESS_DENIED` vermieden. |

Die nächste Änderung erhält mindestens R1.4.28. Eine fertige Windows-Setup-Datei erhält zusätzlich eine eigene Artefaktbezeichnung und eine Prüfsumme.
