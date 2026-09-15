' Konstruktionsprogramm – kontrollierter Einzelparameter-Test
' Ändert genau einen Parameter in der aktuellen Inventor-Sitzung.
' Es wird nicht automatisch gespeichert.
Dim mappingFile As String = ThisDoc.Path & "\inventor-parameter-mapping.csv"
Dim parameterFile As String = ThisDoc.Path & "\Uebergabe.csv"
If Not System.IO.File.Exists(mappingFile) OrElse Not System.IO.File.Exists(parameterFile) Then
  MessageBox.Show("Mapping oder Uebergabe.csv nicht gefunden.", "Konstruktionsprogramm")
  Return
End If
Dim mappingRows() As String = System.IO.File.ReadAllLines(mappingFile)
Dim parameterRows() As String = System.IO.File.ReadAllLines(parameterFile)
If mappingRows.Length < 2 OrElse parameterRows.Length < 2 Then
  MessageBox.Show("Mapping oder Uebergabe.csv enthält keine Datenzeile.", "Konstruktionsprogramm")
  Return
End If
Dim mappingFields() As String = mappingRows(1).Split(","c)
Dim parameterFields() As String = parameterRows(1).Split(","c)
Dim inventorName As String = mappingFields(1).Trim(""""c)
Dim newExpression As String = parameterFields(2).Trim(""""c)
Dim oldExpression As String
Try
  oldExpression = Parameter.Param(inventorName).Expression
Catch ex As Exception
  MessageBox.Show("Inventor-Parameter nicht gefunden: " & inventorName & vbCrLf & ex.Message, "Konstruktionsprogramm")
  Return
End Try
Dim question As String = "Einzelparameter-Test" & vbCrLf & "Parameter: " & inventorName & vbCrLf & "Alt: " & oldExpression & vbCrLf & "Neu: " & newExpression & vbCrLf & vbCrLf & "Wert jetzt in der Sitzung setzen?"
Dim answer = MessageBox.Show(question, "Konstruktionsprogramm", MessageBoxButtons.YesNo)
If answer = DialogResult.No Then
  MessageBox.Show("Keine Änderung durchgeführt.", "Konstruktionsprogramm")
  Return
End If
Try
  Parameter.Param(inventorName).Expression = newExpression
  ThisDoc.Document.Update2(True)
  MessageBox.Show("Parameter geändert: " & inventorName & vbCrLf & "Neuer Wert: " & Parameter.Param(inventorName).Expression & vbCrLf & "Nicht gespeichert.", "Konstruktionsprogramm")
Catch ex As Exception
  MessageBox.Show("Parameter konnte nicht geändert werden: " & ex.Message, "Konstruktionsprogramm")
End Try
