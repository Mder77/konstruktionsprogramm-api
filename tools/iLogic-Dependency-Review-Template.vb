' Konstruktionsprogramm – Parent-/Child-Abhängigkeitsprüfung
' Erstellt nur eine Prüfdatei. Es werden keine Inventor-Zwangsbedingungen aktiviert.
Dim placementFile As String = ThisDoc.Path & "\inventor-spatial-placements.csv"
If Not System.IO.File.Exists(placementFile) Then
  MessageBox.Show("inventor-spatial-placements.csv nicht gefunden.", "Konstruktionsprogramm")
  Return
End If

Dim outputFile As String = ThisDoc.Path & "\inventor-dependency-review.csv"
Dim rows() As String = System.IO.File.ReadAllLines(placementFile)
Dim output As New System.Text.StringBuilder()
output.AppendLine("ChildModule,ParentSkeleton,CoordinateSystem,Dependencies,ReviewStatus,ConstraintStatus")
Dim reviewed As Integer = 0
For i As Integer = 1 To rows.Length - 1
  Dim fields() As String = rows(i).Split(","c)
  If fields.Length < 11 Then Continue For
  Dim child As String = fields(0).Trim(""""c)
  Dim parent As String = fields(2).Trim(""""c)
  Dim ucs As String = fields(3).Trim(""""c)
  Dim dependencies As String = fields(10).Trim(""""c)
  If String.IsNullOrWhiteSpace(child) Then Continue For
  output.AppendLine(child & "," & parent & "," & ucs & "," & dependencies & ",PENDING_REVIEW,NOT_ACTIVATED")
  reviewed += 1
Next
System.IO.File.WriteAllText(outputFile, output.ToString(), System.Text.Encoding.UTF8)
MessageBox.Show("Abhängigkeitsprüfung vorbereitet." & vbCrLf & "Zeilen: " & reviewed & vbCrLf & "Datei: " & outputFile & vbCrLf & "Keine Zwangsbedingungen wurden aktiviert.", "Konstruktionsprogramm – Abhängigkeiten")
