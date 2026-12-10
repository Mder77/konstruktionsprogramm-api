
## 9. Neuer Meilenstein: CAD-Verarbeitungs- und Kopierprozessor

Der bisherige Kopierjournal-Ansatz wird zu einem allgemeinen Datei- und CAD-Verarbeitungsprozessor erweitert. Der Benutzer kann Dateien auswählen und je Datei zwischen reiner Variantenkopie, PDF-/2D-Neuaufbau, Fremd-CAD-/STEP-Neuaufbau, IPT/IAM→IDW, IDW→PDF und IAM→Excel-Stückliste wählen.

Das neue Journal protokolliert Zielname, erwartete Ausgaben, Referenzstrategie und Status. Drei Referenzstrategien sind vorgesehen: vollständige unabhängige Kopie, Wiederverwendung freigegebener Norm-/Kaufteile und Erhalt ausdrücklich freigegebener Stammreferenzen. Backup und Rollback werden bereits beim Plan erzeugt.

Die Oberfläche und die Planungslogik sind implementiert. Die eigentliche Dateiverarbeitung bleibt wie alle CAD-Ausführungen ein freigegebenes Windows-Agentenmanifes. Der Agent muss auf dem Ziel-PC gegen Inventor-Version, Autodesk-Vault-Umgebung, lokale Dateirechte und Projektpfade geprüft werden.

### Traceability dieses Meilensteins

| Anforderung | Artefakt/Nachweis |
|---|---|
| Ordner-/Dateiauswahl | `client/src/pages/ProcessingJournal.tsx` |
| Aufgaben pro Datei | `client/src/lib/processingJournal.ts` |
| PDF/2D → IPT/IAM/IDW | Prozessoraufgabe `pdf_to_inventor_rebuild` |
| IPT/IAM → IDW | Prozessoraufgabe `inventor_to_idw` |
| IDW → PDF | Prozessoraufgabe `idw_to_pdf` |
| IAM → Excel-Stückliste | Prozessoraufgabe `iam_to_excel_bom` |
| Variantenkopie | `copy_variant` und `independent_copy` |
| Stammreferenzen erhalten | `preserve_external_reference` |
| Backup/Rollback | Journalfelder `backupPath` und `rollbackManifest` |
| Freigabe vor Ausführung | `humanReviewRequired=true`, Status `ready_for_approval` |

Der aktuelle Nachweis ist ein R1-Planungs- und UI-Nachweis. Echte IPT/IAM/IDW/PDF/Excel-Erzeugung und Inventor-Referaturreparatur sind noch auf dem Windows-PC abzunehmen.
