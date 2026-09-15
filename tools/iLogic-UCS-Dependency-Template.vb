' Konstruktionsprogramm – UCS- und Abhängigkeitsvorlage
' Erstellt benannte Benutzerkoordinatensysteme im aktiven Skeleton.
' Parent-/Child-Abhängigkeiten werden nur als Plan übernommen; keine automatische Zwangsbedingung.

Function ParseNumber(value As String) As Double
  Dim result As Double = 0
  Double.TryParse(value.Trim(""""c), Globalization.NumberStyles.Any, Globalization.CultureInfo.InvariantCulture, result)
  Return result
End Function

Function RotateEuler(vector As Object, rxDeg As Double, ryDeg As Double, rzDeg As Double, tg As Object) As Object
  Dim rx As Double = rxDeg * Math.PI / 180
  Dim ry As Double = ryDeg * Math.PI / 180
  Dim rz As Double = rzDeg * Math.PI / 180
  Dim x As Double = vector.X
  Dim y As Double = vector.Y
  Dim z As Double = vector.Z
  ' X-, danach Y-, danach Z-Rotation.
  Dim y1 As Double = y * Math.Cos(rx) - z * Math.Sin(rx)
  Dim z1 As Double = y * Math.Sin(rx) + z * Math.Cos(rx)
  Dim x2 As Double = x * Math.Cos(ry) + z1 * Math.Sin(ry)
  Dim z2 As Double = -x * Math.Sin(ry) + z1 * Math.Cos(ry)
  Dim x3 As Double = x2 * Math.Cos(rz) - y1 * Math.Sin(rz)
  Dim y3 As Double = x2 * Math.Sin(rz) + y1 * Math.Cos(rz)
  Return tg.CreateVector(x3, y3, z2)
End Function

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
Dim skipped As Integer = 0
Dim rows() As String = System.IO.File.ReadAllLines(placementFile)
For i As Integer = 1 To rows.Length - 1
  Dim fields() As String = rows(i).Split(","c)
  If fields.Length < 7 Then skipped += 1 : Continue For
  Dim ucsName As String = fields(3).Trim(""""c)
  If String.IsNullOrWhiteSpace(ucsName) Then skipped += 1 : Continue For
  If ucsName.Length > 40 Then ucsName = ucsName.Substring(0, 40)
  Try
    Dim existing = doc.ComponentDefinition.UserCoordinateSystems.Item(ucsName)
    Continue For
  Catch
  End Try
  Dim xMm As Double = ParseNumber(fields(4))
  Dim yMm As Double = ParseNumber(fields(5))
  Dim zMm As Double = ParseNumber(fields(6))
  Dim rxDeg As Double = If(fields.Length > 7, ParseNumber(fields(7)), 0)
  Dim ryDeg As Double = If(fields.Length > 8, ParseNumber(fields(8)), 0)
  Dim rzDeg As Double = If(fields.Length > 9, ParseNumber(fields(9)), 0)
  ' Inventor verwendet Zentimeter; der Übergabeplan verwendet Millimeter.
  Dim origin = tg.CreatePoint(xMm / 10, yMm / 10, zMm / 10)
  Dim xAxis = RotateEuler(tg.CreateVector(1, 0, 0), rxDeg, ryDeg, rzDeg, tg)
  Dim yAxis = RotateEuler(tg.CreateVector(0, 1, 0), rxDeg, ryDeg, rzDeg, tg)
  Dim zAxis = RotateEuler(tg.CreateVector(0, 0, 1), rxDeg, ryDeg, rzDeg, tg)
  Dim ucs = doc.ComponentDefinition.UserCoordinateSystems.Add(origin, xAxis, yAxis, zAxis, True)
  ucs.Name = ucsName
  created += 1
Next
ThisDoc.Document.Update2(True)
MessageBox.Show("UCS-Prüfung abgeschlossen." & vbCrLf & "Neu erstellt: " & created & vbCrLf & "Übersprungen: " & skipped & vbCrLf & "Drehungen aus dem räumlichen Plan wurden berücksichtigt. Parent-/Child-Abhängigkeiten und Zwangsbedingungen bleiben bis zur Freigabe getrennt.", "Konstruktionsprogramm – UCS")
