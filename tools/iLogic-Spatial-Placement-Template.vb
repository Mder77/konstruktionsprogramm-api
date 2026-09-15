' Konstruktionsprogramm – räumliche Skeleton-Platzierung
' Diese Vorlage liest den Platzierungsplan und verändert keine Dateien automatisch.
' Sie dient zur Prüfung der Koordinaten vor der echten Inventor-API-Anbindung.
Dim placementFile As String = ThisDoc.Path & "\inventor-spatial-placements.csv"
If Not System.IO.File.Exists(placementFile) Then
  MessageBox.Show("inventor-spatial-placements.csv nicht gefunden.", "Konstruktionsprogramm")
  Return
End If
Dim rows() As String = System.IO.File.ReadAllLines(placementFile)
Dim report As String = "Räumlicher Platzierungsplan" & vbCrLf & "Zeilen: " & Math.Max(0, rows.Length - 1) & vbCrLf & vbCrLf
If rows.Length > 1 Then
  report &= "Erste Platzierung:" & vbCrLf & rows(1) & vbCrLf & vbCrLf
End If
report &= "Prüfen: ParentSkeleton, CoordinateSystem, XYZ, Rotation und Dependencies." & vbCrLf & "Es wurde keine Baugruppe verändert."
MessageBox.Show(report, "Konstruktionsprogramm – Spatial Readback")
