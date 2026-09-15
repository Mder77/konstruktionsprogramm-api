' Konstruktionsprogramm – iLogic-Parameter-Leseprüfung
' Liest nur Mapping und Excel-Wert. Es werden keine Parameter verändert.
Dim mappingFile As String = ThisDoc.Path & "\inventor-parameter-mapping.csv"
Dim parameterFile As String = ThisDoc.Path & "\Uebergabe.csv"
If Not System.IO.File.Exists(mappingFile) Then
  MessageBox.Show("Mapping nicht gefunden: " & mappingFile, "Konstruktionsprogramm")
  Return
End If
If Not System.IO.File.Exists(parameterFile) Then
  MessageBox.Show("Uebergabe.csv nicht gefunden: " & parameterFile, "Konstruktionsprogramm")
  Return
End If
Dim mappingRows() As String = System.IO.File.ReadAllLines(mappingFile)
Dim parameterRows() As String = System.IO.File.ReadAllLines(parameterFile)
If mappingRows.Length < 2 OrElse parameterRows.Length < 2 Then
  MessageBox.Show("Mapping oder Uebergabe.csv enthält keine Datenzeile.", "Konstruktionsprogramm")
  Return
End If
Dim mappingFields() As String = mappingRows(1).Split(","c)
Dim excelName As String = mappingFields(0).Trim(""""c)
Dim inventorName As String = mappingFields(1).Trim(""""c)
Dim excelValue As String = "nicht gelesen"
Dim parameterFields() As String = parameterRows(1).Split(","c)
If parameterFields.Length >= 3 Then excelValue = parameterFields(2).Trim(""""c)
Dim report As String = "Excel-Parameter: " & excelName & vbCrLf & "Inventor-Parameter: " & inventorName & vbCrLf & "Excel-Wert: " & excelValue
Try
  Dim currentExpression As String = Parameter.Param(inventorName).Expression
  report &= vbCrLf & "Inventor-Parameter gefunden." & vbCrLf & "Aktueller Wert: " & currentExpression
Catch ex As Exception
  report &= vbCrLf & "Inventor-Parameter NICHT gefunden." & vbCrLf & ex.Message
End Try
MessageBox.Show(report, "Konstruktionsprogramm – Parameterprüfung")
