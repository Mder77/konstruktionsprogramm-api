# Konstruktionsprogramm – Windows-Installer

## Bedienung

Nur die Datei **Install-Konstruktionsprogramm.cmd** per Doppelklick starten. Der Anwender muss keine PowerShell- oder CMD-Befehle eingeben. Der Assistent prüft Ollama, aktualisiert es bei Bedarf, richtet `qwen3:14b` ein, kopiert die lokale Programmoberfläche, startet den integrierten lokalen PowerShell-Webstarter und öffnet anschließend die Anwendung.

Das Paket benötigt für die Programmoberfläche keine separate Python-Installation und keinen manuellen Windows-Connector. PowerShell wird ausschließlich intern und verborgen vom Installer verwendet.

## Funktionsumfang dieses Pakets

Der installierte Stand enthält den generischen sprach- und textgesteuerten Konstruktionsarbeitsbereich, lokale KI-Verbindungsprüfung, Whisper-Aufnahme, Skeleton-Planung, prüfpflichtige Übergabemanifeste sowie die vorbereiteten Module für Inventor, AutoCAD, Excel/iLogic, 3ds Max, Audio, Referenz-Neuaufbau und CAD-Verarbeitungsjournal.

Die echte Inventor-, AutoCAD-, 3ds-Max- und Windows-Agent-Ausführung wird erst aktiviert, wenn die jeweilige Anwendung erkannt wurde und ein menschlich freigegebenes Manifest vorliegt. Der Installer erstellt keine ungeprüften CAD-Dateien und führt keine beliebige Shell aus.

## R1/R2/R3

- **R1:** lokaler Prototyp und kontrollierter PC-Test; dieser Paketstand.
- **R2:** Unternehmensdaten, Mehrbenutzerbetrieb, Firmenwissen oder serverseitige Persistenz; zusätzliche Threat-Model-, Datenschutz-, Rollen-, Audit- und Review-Gates erforderlich.
- **R3:** vertrauliche, personenbezogene, geschäftskritische oder sicherheits-/fertigungsrelevante Daten; signierter Installer/Agent, formale Freigabe, Backup-/Recovery-Test, Lizenzprüfung, Sicherheitsreview und dokumentierter Ziel-PC-Test erforderlich.

Die Programmier-Policy und das Harness blockieren eine Einstufung als Produktionsfreigabe, solange Signatur-, Sicherheits- und Ziel-PC-Abnahmetests fehlen.
