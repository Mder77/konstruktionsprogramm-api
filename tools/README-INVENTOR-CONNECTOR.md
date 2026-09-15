# Lokaler Inventor-Connector – erste Stufe

Der Connector liest die vom Skeleton-Planer heruntergeladene Datei `*_inventor-handoff.json` ein und bereitet einen lokalen Projektordner vor. In dieser ersten Stufe arbeitet er bewusst als **Dry-Run**: Er erzeugt keine CAD-Dateien und überschreibt keine vorhandenen Dateien.

## Verwendung

1. Laden Sie im Skeleton-Planer den Inventor-Auftrag herunter.
2. Entpacken Sie das Windows-Launcher-Paket vollständig.
3. Ziehen Sie die JSON-Datei mit der Maus auf `run-inventor-handoff.cmd`.
4. Der Connector legt unter `Dokumente\Konstruktionsprogramm-Projekte\<Projektname>` an:
   - `inventor-handoff.json`
   - `inventor-actions.csv`
   - `inventor-spatial-placements.csv` – UCS, XYZ, Rotation, Parent-Skeleton und Abhängigkeiten
   - `inventor-spatial-plan.json` – strukturierter räumlicher Übergabeplan
   - `Uebergabe.csv` – Excel-kompatible Schlüsselparameter
   - `inventor-parameter-mapping.csv` – Excel-Name zu vorgeschlagenem Inventor-Parameter
   - `iLogic-Parameter-Assignments.vb` – kommentierte Zuweisungsvorlage
   - `iLogic-Diagnose.vb` – sichtbare Testregel ohne CAD-Änderung
   - `iLogic-Parameter-Readback.vb` – liest den ersten Mapping-Parameter ohne Änderung
   - `iLogic-Single-Parameter-Test.vb` – ändert nach Bestätigung genau einen Parameter
   - `iLogic-Spatial-Placement-Template.vb` – liest den räumlichen Plan ohne Änderung
   - `iLogic-UCS-Dependency-Template.vb` – legt benannte UCS an den geplanten XYZ-Positionen und Drehungen an
   - `iLogic-Dependency-Review-Template.vb` – erzeugt eine Parent-/Child-Review-Datei ohne Zwangsbedingungen
   - `iLogic-Approved-Dependencies-Template.vb` – verarbeitet ausschließlich ausdrücklich freigegebene Module
   - `<Projektname>-Produktdaten.xlsx` – Arbeitsmappe mit `Uebergabe`, `Module`, `Parameter_Mapping`, `iLogic_Plan` und `Hinweise`
   - `ilogic-plan.json` – geplanter iLogic-Ablauf
   - `iLogic-Import-Template.vb` – bewusst nicht automatisch ausgeführte Vorlage
   - `run-inventor-test.cmd` – gebündelter Prüf- und Testlauf
   - `README.txt`
5. Wenn Autodesk Inventor installiert ist, wird Inventor geöffnet. Die konkrete Dateierzeugung bleibt bis zur Festlegung von Inventor-Version, Vorlagenpfaden und Nummernregeln deaktiviert.

Für den späteren gemeinsamen Test statt einzelner Versionen `run-inventor-test.cmd "C:\Pfad\zum\Projektordner"` starten. Der Launcher prüft alle benötigten Dateien, erzeugt das CAD-Profil, prüft den Freigabestatus und schreibt `TESTLAUF-STATUS.txt`. Die eigentlichen iLogic-Regeln werden weiterhin manuell in der angegebenen Reihenfolge ausgeführt.

## Erste echte Inventor-Erzeugung

Der neue `create-inventor-project.cmd` arbeitet standardmäßig als Dry-Run:

```cmd
create-inventor-project.cmd "C:\Pfad\zum\Projektordner"
```

Dabei wird nur `inventor-generation-report.json` erzeugt. Für die erste echte Erzeugung muss der Schalter ausdrücklich gesetzt werden:

```cmd
create-inventor-project.cmd "C:\Pfad\zum\Projektordner" -Execute
```

Optional können danach CAD-Profil und Vorlagen übergeben werden:

```cmd
create-inventor-project.cmd "C:\Pfad\zum\Projektordner" -Execute "C:\Pfad\cad-profile.json" "C:\Vorlagen\Skeleton.ipt" "C:\Vorlagen\Baugruppe.iam"
```

Der Erzeuger erstellt dann das Haupt-Skeleton, die Baugruppe und Skeleton-Dateien für Module mit `create_skeleton`. Wenn Vorlagen angegeben sind, werden diese als Ausgangsdokumente verwendet. Das CAD-Profil blockiert die Ausführung, wenn Inventor-COM nicht bestätigt ist. Vorhandene CAD-Dateien werden nicht überschrieben; vorhandene Dateien führen zum Abbruch. Vorherige CAD-Dateien werden zusätzlich in einen Zeitstempel-Backupordner kopiert. Die Manifestwerte werden als Millimeter geführt und für Inventors interne Zentimeter-Einheiten umgerechnet. XYZ-Translation und geplante X/Y/Z-Drehungen werden in die Vorkommensmatrix übertragen. Fehlende Quellen für Fertigteile werden nur als `pending_source_file` protokolliert und nicht automatisch eingefügt. Verwendete Profil- und Vorlagenpfade stehen im `inventor-generation-report.json`.

Die räumliche Prüfung erfolgt vor dem ersten Schreibtest: `iLogic-Spatial-Placement-Template.vb` zeigt die erste Platzierungszeile und damit Parent-Skeleton, UCS, XYZ, Rotation und Abhängigkeiten. Danach legt `iLogic-UCS-Dependency-Template.vb` benannte Benutzerkoordinatensysteme am Haupt-Skeleton an und berücksichtigt X/Y/Z-Drehungen. `iLogic-Dependency-Review-Template.vb` erzeugt anschließend `inventor-dependency-review.csv` mit Child, Parent, UCS und Abhängigkeiten. Automatische Zwangsbedingungen bleiben bis zur separaten Freigabe deaktiviert. Erst wenn diese Daten im vorgesehenen Modellaufbau stimmen, darf die spätere Inventor-API-Anbindung die Komponenten tatsächlich platzieren.

Zum Testen zuerst in Inventor eine neue iLogic-Regel anlegen, den Inhalt von `iLogic-Diagnose.vb` einfügen und **Ausführen** wählen. Das erste Meldungsfenster muss sofort erscheinen. Ist das Dokument bereits gespeichert, entsteht zusätzlich im Dokumentordner `konstruktionsprogramm-ilogic.log`; bei einem ungespeicherten Dokument wird dafür `%TEMP%` verwendet. Wenn kein Meldungsfenster erscheint, wurde die Regel nicht ausgeführt oder der Inhalt nicht vollständig übernommen.

Anschließend kann `iLogic-Parameter-Readback.vb` als zweite neue Regel eingefügt werden. Sie zeigt Excel-Name, Excel-Wert und den aktuell gelesenen Inventor-Parameter. Sie schreibt keinen Wert und ist damit der sichere nächste Test vor der ersten Änderung.

Wenn der Readback erfolgreich ist, kann `iLogic-Single-Parameter-Test.vb` eingefügt werden. Die Regel zeigt alten und neuen Ausdruck, fragt mit `Ja/Nein` nach und setzt nur den ersten Parameter in der laufenden Sitzung. Sie speichert das Dokument nicht automatisch. Bei falschem Parameter, ungültigem Ausdruck oder Abbruch bleibt die Konstruktion unverändert.

Vor einer echten Regelprüfung starten Sie `detect-cad-profile.cmd`. Das Skript erkennt Inventor- und Excel-Version sowie die verfügbare COM-Schnittstelle und speichert `cad-profile.json` im Projektordner. Die Ausführung bleibt bis zur manuellen Prüfung dieses Profils blockiert.

Alternativ in PowerShell:

```powershell
.\run-inventor-handoff.ps1 -ManifestPath "C:\Pfad\Industrieanlage_inventor-handoff.json" -OpenInventor
```

Wenn die Review im Web-Arbeitsbereich abgeschlossen wurde, kann die exportierte Freigabe beim lokalen Handoff mitgegeben werden:

```powershell
.\run-inventor-handoff.ps1 -ManifestPath "C:\Pfad\Industrieanlage_inventor-handoff.json" -ApprovalPath "C:\Pfad\Industrieanlage_dependency-approval.json"
```

Der Connector kopiert die Freigabe in den Projektordner. `validate-dependency-approval.ps1` prüft Format, Projektname, `APPROVED`-Status und `constraintStatus=NOT_ACTIVATED`. Erst danach entsteht `inventor-approved-dependencies.csv` mit `PENDING_EXECUTION`. Die iLogic-Regel `iLogic-Approved-Dependencies-Template.vb` verarbeitet ausschließlich diese geprüfte Datei, fragt vor der Ausführung nach und schreibt ein Protokoll. Sie speichert das Dokument nicht automatisch.

## Sicherheitsgrenze

Der Connector führt keine unbestätigten Kopier- oder Löschvorgänge aus. Vor der nächsten Stufe müssen Inventor-Version, Speicherort der Vorlagen, Dateinummernlogik, bestehende Dateien und die gewünschte Freigabeaktion festgelegt werden.

Wenn Microsoft Excel installiert ist, erzeugt der Connector zusätzlich automatisch eine mehrblättrige Arbeitsmappe. Falls Excel nicht installiert oder die COM-Erzeugung nicht möglich ist, bleibt `Uebergabe.csv` als Fallback verfügbar. Das Mapping verwendet zunächst denselben Namen auf beiden Seiten. Vor der ersten echten Zuweisung müssen die Parameter im Inventor-Skeleton kontrolliert und die Spalte `Review` abgearbeitet werden. Die iLogic-Vorlage zeigt deshalb nur eine Freigabeabfrage und schreibt in dieser Stufe noch keine Werte.

Nach der Prüfung können Sie die Mapping-Datei validieren:

```powershell
.\validate-inventor-mapping.ps1 -MappingPath "C:\Pfad\zum\Projekt\inventor-parameter-mapping.csv"
```

Solange nicht jede Zeile `Review=freigegeben` enthält, bleibt die Zuweisung deaktiviert. Die erzeugte `iLogic-Parameter-Assignments.vb` enthält deshalb ausschließlich kommentierte Vorschläge.

Wenn alle Zeilen geprüft sind, kann das Validierungsskript zusätzlich eine freigegebene Regelvorlage erzeugen:

```powershell
.\validate-inventor-mapping.ps1 -MappingPath "C:\Pfad\zum\Projekt\inventor-parameter-mapping.csv"
```

Bei vollständiger Freigabe entsteht `iLogic-Parameter-Assignments-Approved.vb`. Diese Datei enthält konkrete `Parameter.Param(...).Expression`-Zeilen. Beim Ausführen zeigt sie Anzahl und Freigabehinweis, fragt einmalig nach `Ja/Nein`, zählt erfolgreiche Änderungen und speichert das Dokument weiterhin **nicht automatisch**. Vor der manuellen Ausführung muss das Inventor-Skeleton gesichert und die Regel in Inventor geprüft werden.
