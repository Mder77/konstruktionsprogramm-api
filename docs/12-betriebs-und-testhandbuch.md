
## 8. CAD-Verarbeitungs- und Kopierprozessor

Im allgemeinen Verarbeitungsjournal werden zuerst Quellordner, Zielordner und Variantenname eingetragen. Danach werden einzelne Dateien ausgewählt. Pro Datei werden Aufgabe, Zielname und Referenzstrategie festgelegt.

Die Auswahl `Reine Variante kopieren` ist für ein SolidWorks-ähnliches Arbeiten mit einem normalen Dateiordner vorgesehen. `Alles unabhängig kopieren` erzeugt neue Dateien und repariert die veränderbaren Referenzen. `Norm-/Kaufteile wiederverwenden` und `Stammreferenz erhalten` entsprechen der kontrollierten Vault-ähnlichen Strategie. Diese Varianten dürfen nur für freigegebene Standard- oder Stammdateien verwendet werden.

Vor der Freigabe sind Zielnamen, Dateinummern, Ausgabearten, externe Referenzen, Backup-Pfad, Rollback-Manifest und Lizenzstatus zu prüfen. Ein Batch darf bei blockierten Dateien nicht ausgeführt werden. Der lokale Agent erzeugt danach eine persistente Auftragsakte und arbeitet den Batch nach Worker-Lease ab.

Die Funktion ist bewusst journalbasiert: Jede Datei kann einen anderen Auftrag erhalten, beispielsweise eine PDF als Neuaufbau, eine IAM als Excel-Stückliste und eine IDW als PDF-Ausgabe. Die Originaldateien werden nicht verändert.
