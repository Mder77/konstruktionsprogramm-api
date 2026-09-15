' Konstruktionsprogramm – freigegebene Inventor-Abhängigkeiten
' Diese Regel verarbeitet ausschließlich inventor-approved-dependencies.csv.
' Sie speichert das Dokument nicht automatisch und aktiviert keine nicht freigegebenen Beziehungen.
Dim approvedFile As String = ThisDoc.Path & "\inventor-approved-dependencies.csv"
Dim logFile As String = ThisDoc.Path & "\inventor-approved-dependencies.log"
If Not System.IO.File.Exists(approvedFile) Then
  MessageBox.Show("Keine validierte Freigabedatei gefunden: " & approvedFile, "Konstruktionsprogramm – Abhängigkeiten")
  Return
End If

Dim lines() As String = System.IO.File.ReadAllLines(approvedFile)
If lines.Length < 2 Then
  MessageBox.Show("Die Freigabedatei enthält keine Module.", "Konstruktionsprogramm – Abhängigkeiten")
  Return
End If
Dim candidateCount As Integer = lines.Length - 1
Dim answer = MessageBox.Show("Es wurden " & candidateCount & " freigegebene Module gefunden." & vbCrLf & "Nur diese Module werden verarbeitet." & vbCrLf & "Zwangsbedingungen werden nicht automatisch gespeichert." & vbCrLf & vbCrLf & "Ausführung vorbereiten?", "Konstruktionsprogramm – Freigabe", MessageBoxButtons.YesNo)
If answer = DialogResult.No Then Return

Dim prepared As Integer = 0
Dim skipped As Integer = 0
Dim report As New System.Text.StringBuilder()
report.AppendLine("ChildModule,ParentSkeleton,CoordinateSystem,ReviewStatus,ConstraintStatus,Result")
For i As Integer = 1 To lines.Length - 1
  Dim fields() As String = lines(i).Split(","c)
  If fields.Length < 13 Then skipped += 1 : Continue For
  Dim child As String = fields(0).Trim(""""c)
  Dim parent As String = fields(1).Trim(""""c)
  Dim ucs As String = fields(2).Trim(""""c)
  Dim reviewStatus As String = fields(11).Trim(""""c)
  If reviewStatus <> "APPROVED" OrElse String.IsNullOrWhiteSpace(child) OrElse String.IsNullOrWhiteSpace(parent) OrElse String.IsNullOrWhiteSpace(ucs) Then
    skipped += 1
    Continue For
  End If
  ' Die konkrete Occurrence-/Constraint-Zuordnung bleibt absichtlich sichtbar zu prüfen.
  report.AppendLine(child & "," & parent & "," & ucs & ",APPROVED,PENDING_EXECUTION,READY_FOR_MANUAL_CONSTRAINT")
  prepared += 1
Next
System.IO.File.WriteAllText(logFile, report.ToString(), System.Text.Encoding.UTF8)
MessageBox.Show("Freigegebene Abhängigkeiten vorbereitet." & vbCrLf & "Bereit: " & prepared & vbCrLf & "Übersprungen: " & skipped & vbCrLf & "Log: " & logFile & vbCrLf & "Es wurden keine Zwangsbedingungen gespeichert.", "Konstruktionsprogramm – Abhängigkeiten")
