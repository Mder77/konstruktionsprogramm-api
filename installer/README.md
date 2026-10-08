# Konstruktionsprogramm – Windows-Installer für den kontrollierten PC-Test

## Bedienung

Nur die Datei **Install-Konstruktionsprogramm.cmd** per Doppelklick starten. Der Anwender muss keine PowerShell- oder CMD-Befehle eingeben. Der Assistent prüft Ollama, aktualisiert es bei Bedarf, richtet `qwen3:14b` ein, prüft den lokalen Programmstarter und öffnet anschließend die Oberfläche.

## Wichtiger Status

Dies ist ein **R1-Prototyp-Paket für den kontrollierten PC-Test**, noch kein signierter R2/R3-Produktionsinstaller. Die integrierte lokale Weboberfläche benötigt für diesen Zwischenstand eine vorhandene Python-Laufzeit. Ein vollständig selbstenthaltener Installer muss Python bzw. einen gebündelten lokalen Laufzeitstarter einschließen, digital signiert werden und auf einem sauberen Windows-PC getestet werden.

Die internen PowerShell-Dateien werden ausschließlich vom Installer verborgen aufgerufen. Sie sind kein manueller Bedienweg.

## R1/R2/R3

- **R1:** lokaler Prototyp, synthetische oder ausdrücklich freigegebene Testdaten; dieser Paketstand.
- **R2:** Unternehmensdaten, Mehrbenutzerbetrieb, Firmenwissen oder serverseitige Persistenz; zusätzliche Threat-Model-, Datenschutz-, Rollen-, Audit- und Review-Gates erforderlich.
- **R3:** vertrauliche, personenbezogene, geschäftskritische oder sicherheits-/fertigungsrelevante Daten; signierter Installer/Agent, formale Freigabe, Backup-/Recovery-Test, Lizenzprüfung, Sicherheitsreview und dokumentierter Ziel-PC-Test erforderlich.

Die Programmier-Policy und das Harness blockieren eine Einstufung als Produktionsfreigabe, solange diese Ziel-PC- und Signaturprüfungen fehlen.
