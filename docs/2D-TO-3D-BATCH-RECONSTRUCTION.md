# Batch-Rekonstruktion von 2D-Altbestand zu 3D

Der Rekonstruktionsworkflow ist in vier Durchläufe geteilt. Im ersten Durchlauf werden PDF- und DWG-Quellen, Blätter beziehungsweise Layouts, Drei-Tafel-Ansichten, Schnitte, Details, OCR-Bedarf und Quellenqualität erfasst. Im zweiten Durchlauf erzeugt die Anwendung gezielte Rückfragen zu fehlenden Maßen, verdeckter Geometrie, Werkstoffen, Toleranzen, schlechter Lesbarkeit und fehlenden Stücklisten. Blockierende Fragen verhindern eine stille Freigabe.

Im dritten Durchlauf werden Batch-Aufträge priorisiert, sortiert, pausiert, wieder aufgenommen und bis zu einer begrenzten Anzahl erneut gestartet. Der Cursor merkt sich den nächsten unvollständigen Auftrag. Fehlgeschlagene Aufträge werden nach dem konfigurierten Wiederholungslimit blockiert statt endlos erneut ausgeführt.

Im vierten Durchlauf wird die erkannte Stückliste mit den rekonstruierten Teilen abgeglichen. Mengenabweichungen, nicht zugeordnete Positionen und fehlende Teile werden als Prüfstatus geführt. Erst wenn Ansichten, parametrische Geometrie, Stückliste, Baugruppenabhängigkeiten und 3D-Zeichnung geprüft sind, darf ein Auftrag in den Status „freigegeben“ wechseln.

Die Zielausgaben sind parametrische IPT-Modelle, IAM-Baugruppen, IDW/PDF-Zeichnungen und eine aktualisierte Stückliste. Die aktuelle Ausbaustufe modelliert und steuert diese Aufträge; sie führt noch keine echte Inventor-Geometrieerzeugung aus. Diese muss später auf dem Windows-PC mit realen PDF-/DWG-Dateien und Inventor getestet werden. Verdeckte Geometrie, fehlende Maße und widersprüchliche Altzeichnungen bleiben grundsätzlich menschlich freigabepflichtig.
