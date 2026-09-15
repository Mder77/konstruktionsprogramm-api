' Konstruktionsprogramm – UCS- und Abhängigkeitsvorlage
' Erstellt benannte Benutzerkoordinatensysteme im aktiven Skeleton.
' Die Vorkommen werden noch nicht automatisch zwangsbemaßt.
Dim placementFile As String = ThisDoc.Path & "\inventor-spatial-placements.csv"
If Not System.IO.File.Exists(placementFile) Then
  MessageBox.Show("inventor-spatial-placements.csv nicht gefunden.", "Konstruktionsprogramm")
  Return
End If

Dim doc As PartDocument = TryCast(ThisDoc.Document, PartDocument)
If doc Is Nothing Then
  MessageBox.Show("Bitte ein Part-Skeleton öffnen.", "Konstruktionsprogramm – UCS")
  Return
End If

Dim tg = ThisApplication.TransientGeometry
Dim created As Integer = 0
Dim rows() As String = System.IO.File.ReadAllLines(placementFile)
For i As Integer = 1 To rows.Length - 1
  Dim fields() As String = rows(i).Split(","c)
  If fields.Length < 6 Then Continue For
  Dim ucsName As String = fields(3).Trim(""""c)
  If String.IsNullOrWhiteSpace(ucsName) Then Continue For
  If ucsName.Length > 40 Then ucsName = ucsName.Substring(0, 40)
  Try
    Dim existing = doc.ComponentDefinition.UserCoordinateSystems.Item(ucsName)
    Continue For
  Catch
  End Try
  Dim xMm As Double = 0
  Dim yMm As Double = 0
  Dim zMm As Double = 0
  Double.TryParse(fields(4).Trim(""""c), Globalization.NumberStyles.Any, Globalization.CultureInfo.InvariantCulture, xMm)
  Double.TryParse(fields(5).Trim(""""c), Globalization.NumberStyles.Any, Globalization.CultureInfo.InvariantCulture, yMm)
  Double.TryParse(fields(6).Trim(""""c), Globalization.NumberStyles.Any, Globalization.CultureInfo.InvariantCulture, zMm)
  ' Inventor verwendet Zentimeter; der Übergabeplan verwendet Millimeter.
  Dim origin = tg.CreatePoint(xMm / 10, yMm / 10, zMm / 10)
  Dim xAxis = tg.CreateVector(1, 0, 0)
  Dim yAxis = tg.CreateVector(0, 1, 0)
  Dim zAxis = tg.CreateVector(0, 0, 1)
  Dim ucs = doc.ComponentDefinition.UserCoordinateSystems.Add(origin, xAxis, yAxis, zAxis, True)
  ucs.Name = ucsName
  created += 1
Next
ThisDoc.Document.Update2(True)
MessageBox.Show("UCS-Prüfung abgeschlossen." & vbCrLf & "Neu erstellt: " & created & vbCrLf & "Die UCS wurden an den XYZ-Positionen des räumlichen Plans angelegt. Abhängigkeiten und Zwangsbedingungen bleiben bis zur Freigabe getrennt.", "Konstruktionsprogramm – UCS")
