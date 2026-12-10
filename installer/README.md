# Konstruktionsprogramm – Windows-Installer R1.3.5

**Revision:** R1.3.5 · **Datum:** 2026-12-10 · **Paketstatus:** R1-Teststand mit WPF-Application-Ereignisschleife und lokaler Browseroberfläche

Diese Revision ersetzt die vorherige Paketfassung. Bitte beim Testen nur das Paket `Konstruktionsprogramm-Windows-R1.3.5.zip` verwenden.

## Bedienung

Nach dem Entpacken liegen im obersten Ordner nur die beiden sichtbaren Startdateien **Install-Konstruktionsprogramm.cmd** und **README.md**. Ausschließlich die CMD-Datei per Doppelklick starten. Die internen PowerShell-, KI- und Programmdateien werden automatisch aus dem Runtime-Unterordner verwendet; sie müssen nicht manuell geöffnet werden. Der Anwender muss keine PowerShell- oder CMD-Befehle eingeben. Der Assistent prüft Ollama, aktualisiert es bei Bedarf, richtet `qwen3:14b` ein, erkennt verfügbare Hardware und Autodesk-Anwendungen, legt die Standardstruktur an, kopiert Standard- und User-Handbuch, startet den integrierten lokalen PowerShell-HTTP-Server und öffnet anschließend die Anwendung.

Während der Installation zeigt ein sichtbarer Fortschrittsdialog den aktuellen Schritt, den Prozentstand, mögliche Fehler und den nächsten Bedienhinweis. Nach erfolgreichem Abschluss zeigt der Dialog Installationspfad, Programmname und Desktop-Verknüpfung, bietet **Fertig – Fenster schließen** an und schließt sich nach kurzer Zeit automatisch. Bei einem Fehler bleibt die CMD geöffnet und wartet auf eine Eingabe, sodass der Fehlertext nicht verschwinden kann.

Das Paket benötigt für die Programmoberfläche keine separate Python-Installation und keinen manuellen Windows-Connector. R1 startet die lokale Programmoberfläche als Browser-Tab in Firefox/Windows unter `http://127.0.0.1:8787/`; Daten und lokale KI bleiben dabei auf dem Rechner. Eine native WPF-/WinUI-Bedienoberfläche ist als spätere Ausbaustufe vorgesehen, aber nicht Bestandteil dieses R1-Installers.

## Automatisch vorbereitete Struktur

Unter `C:\ProgramData\Konstruktionsprogramm` werden Bibliotheken, Kaufteile, Vorlagen, freigegebene Projekte und das Standardhandbuch vorbereitet. Unter `%LOCALAPPDATA%\Konstruktionsprogramm` werden Benutzerprojekte, das User-Handbuch, Wissen und Logs vorbereitet. Ein erster Projektarbeitsbereich mit `_automation`, `_visualization`, `_project` und Logs wird angelegt. Die Datei `workspace-detection.json` dokumentiert erkannte Hardware, Inventor-/3ds-Max-Pfade und Richtlinien. Pfadänderungen bleiben ausschließlich eine bestätigungspflichtige Einstellung.

## Funktionsumfang dieses Pakets

Der installierte Stand enthält den generischen sprach- und textgesteuerten Konstruktionsarbeitsbereich, lokale KI-Verbindungsprüfung, Whisper-Aufnahme, Skeleton-Planung, prüfpflichtige Übergabemanifeste sowie die vorbereiteten Module für Inventor, AutoCAD, Excel/iLogic, 3ds Max, Audio, Referenz-Neuaufbau und CAD-Verarbeitungsjournal.

Die echte Inventor-, AutoCAD-, 3ds-Max- und Windows-Agent-Ausführung wird erst aktiviert, wenn die jeweilige Anwendung erkannt wurde und ein menschlich freigegebenes Manifest vorliegt. Der Installer erstellt keine ungeprüften CAD-Dateien und führt keine beliebige Shell aus.

## R1/R2/R3

- **R1:** lokaler Prototyp und kontrollierter PC-Test; dieser Paketstand.
- **R2:** Unternehmensdaten, Mehrbenutzerbetrieb, Firmenwissen oder serverseitige Persistenz; zusätzliche Threat-Model-, Datenschutz-, Rollen-, Audit- und Review-Gates erforderlich.
- **R3:** vertrauliche, personenbezogene, geschäftskritische oder sicherheits-/fertigungsrelevante Daten; signierter Installer/Agent, formale Freigabe, Backup-/Recovery-Test, Lizenzprüfung, Sicherheitsreview und dokumentierter Ziel-PC-Test erforderlich.

Die Programmier-Policy und das Harness blockieren eine Einstufung als Produktionsfreigabe, solange Signatur-, Sicherheits- und Ziel-PC-Abnahmetests fehlen.

## Compliance- und Claude-Vorprüfung

Das Paket enthält unter `audit/` das Pflichtenheft, die Projektrichtlinien und den Compliance-Bericht mit dem maschinenlesbaren Prüfvertrag. Die lokale Oberfläche stellt unter `/compliance-audit` einen Auditbericht und ein Claude-Prüfpayload bereit. Dieses Payload enthält nur Kontrollmetadaten und Nachweisstatus; Kundendaten, Projektdateien, CAD-Geometrie, Geheimnisse und Zugangsdaten werden nicht exportiert. Fehlende Nachweise bleiben `unknown`.

Eine Claude-Auswertung ist ausschließlich eine automatische Vorprüfung. Sie ist weder Zertifizierung noch Rechtsberatung. Externe Übertragung bleibt standardmäßig blockiert und darf nur nach sichtbarer Ziel-, Zweck-, Umfang-, Aufbewahrungs-, Lösch- und menschlicher Freigabe erfolgen. Die zuständige Unternehmens-IT, Datenschutz- und Informationssicherheitsfunktion muss die konkrete Anwendbarkeit und Freigabe bestätigen.
