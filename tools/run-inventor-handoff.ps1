[CmdletBinding(SupportsShouldProcess)]
param(
  [Parameter(Mandatory = $true)]
  [string]$ManifestPath,
  [string]$OutputRoot = "$env:USERPROFILE\Documents\Konstruktionsprogramm-Projekte",
  [switch]$OpenInventor,
  [string]$ApprovalPath
)

$ErrorActionPreference = "Stop"
if (-not (Test-Path -LiteralPath $ManifestPath)) { throw "Manifestdatei nicht gefunden: $ManifestPath" }
$manifest = Get-Content -LiteralPath $ManifestPath -Raw -Encoding UTF8 | ConvertFrom-Json
if ($manifest.format -ne "konstruktionsprogramm.inventor-handoff.v1") { throw "Unbekanntes Manifestformat: $($manifest.format)" }

$projectName = [string]$manifest.projectName
$safeName = ($projectName -replace '[^a-zA-Z0-9ÄÖÜäöüß _-]', '_').Trim()
if ([string]::IsNullOrWhiteSpace($safeName)) { $safeName = "Neue_Industrieanlage" }
$projectDir = Join-Path $OutputRoot $safeName
New-Item -ItemType Directory -Force -Path $projectDir | Out-Null
Copy-Item -LiteralPath $ManifestPath -Destination (Join-Path $projectDir "inventor-handoff.json") -Force
if (-not [string]::IsNullOrWhiteSpace($ApprovalPath)) {
  if (-not (Test-Path -LiteralPath $ApprovalPath)) { throw "Freigabedatei nicht gefunden: $ApprovalPath" }
  Copy-Item -LiteralPath $ApprovalPath -Destination (Join-Path $projectDir "inventor-dependency-approval.json") -Force
  Write-Host "Dependency-Freigabe kopiert: inventor-dependency-approval.json"
}

$actions = @()
$actions += [pscustomobject]@{ Reihenfolge = 1; Aktion = "create_skeleton"; Datei = [string]$manifest.mainSkeleton; Status = "vorbereitet" }
$i = 2
foreach ($module in @($manifest.modules)) {
  $actions += [pscustomobject]@{ Reihenfolge = $i; Aktion = [string]$module.inventorAction; Datei = [string]$module.suggestedFileName; Status = "vorbereitet" }
  $i++
}
$actions | Export-Csv -Path (Join-Path $projectDir "inventor-actions.csv") -NoTypeInformation -Encoding UTF8
$placements = @()
foreach ($module in @($manifest.modules)) {
  $p = $module.placement
  $placements += [pscustomobject]@{
    Name = [string]$module.name
    SuggestedFileName = [string]$module.suggestedFileName
    ParentSkeleton = [string]$p.parentSkeleton
    CoordinateSystem = [string]$p.coordinateSystem
    X_mm = [double]$p.x
    Y_mm = [double]$p.y
    Z_mm = [double]$p.z
    RotationX_deg = [double]$p.rotationX
    RotationY_deg = [double]$p.rotationY
    RotationZ_deg = [double]$p.rotationZ
    Dependencies = (@($p.dependencies) -join ";")
    Pattern = if ($p.pattern) { "$($p.pattern.columns)x$($p.pattern.rows) @ $($p.pattern.spacingX)/$($p.pattern.spacingY) mm" } else { "" }
  }
}
$placements | Export-Csv -Path (Join-Path $projectDir "inventor-spatial-placements.csv") -NoTypeInformation -Encoding UTF8
@([pscustomobject]@{ MainCoordinateSystem = [string]$manifest.mainCoordinateSystem; MainSkeleton = [string]$manifest.mainSkeleton; Placements = $placements }) | ConvertTo-Json -Depth 8 | Set-Content -Path (Join-Path $projectDir "inventor-spatial-plan.json") -Encoding UTF8
$parameters = @([pscustomobject]@{ ParameterId = "PROJECT.NAME"; Name = "Projektname"; Value = $projectName; Unit = "text"; Direction = "Excel -> Inventor" })
$index = 1
foreach ($module in @($manifest.modules)) {
  $slug = ([string]$module.name -replace '[^a-zA-Z0-9ÄÖÜäöüß]', '_').ToUpper()
  $parameters += [pscustomobject]@{ ParameterId = "MODULE.$index.NAME"; Name = "MODULE_${slug}_NAME"; Value = [string]$module.name; Unit = "text"; Direction = "Excel -> Inventor" }
  $parameters += [pscustomobject]@{ ParameterId = "MODULE.$index.QUANTITY"; Name = "MODULE_${slug}_QTY"; Value = [int]$module.quantity; Unit = "Stk"; Direction = "Excel -> Inventor" }
  $parameters += [pscustomobject]@{ ParameterId = "MODULE.$index.DECISION"; Name = "MODULE_${slug}_MODE"; Value = [string]$module.decision; Unit = "text"; Direction = "Excel -> Inventor" }
  $index++
}
$parameters | Export-Csv -Path (Join-Path $projectDir "Uebergabe.csv") -NoTypeInformation -Encoding UTF8
$mapping = @()
foreach ($parameter in $parameters) {
  $mapping += [pscustomobject]@{ ExcelName = [string]$parameter.Name; InventorParameter = [string]$parameter.Name; Conversion = "direct"; Unit = [string]$parameter.Unit; Review = "prüfen" }
}
$mapping | Export-Csv -Path (Join-Path $projectDir "inventor-parameter-mapping.csv") -NoTypeInformation -Encoding UTF8
$assignmentLines = @("' Konstruktionsprogramm – iLogic-Zuweisungsvorlage", "' Alle Zeilen sind standardmäßig deaktiviert. Nur nach Parameterprüfung das führende ' entfernen.", "' Beispiel: Parameter.Param(\"NAME\").Expression = \"WERT\"", "")
foreach ($parameter in $parameters) {
  $escapedName = ([string]$parameter.Name).Replace('"', '""')
  $assignmentLines += "' Parameter.Param(\"$escapedName\").Expression = \"<WERT_AUS_EXCEL>\""
}
$assignmentLines | Set-Content -Path (Join-Path $projectDir "iLogic-Parameter-Assignments.vb") -Encoding UTF8
$ilogicPlan = [pscustomobject]@{
  format = "konstruktionsprogramm.ilogic-plan.v1"
  parameterFile = "Uebergabe.csv"
  skeletonFile = [string]$manifest.mainSkeleton
  ruleName = "Konstruktionsprogramm_Excel_Uebergabe"
  execution = "manual_review_required"
  actions = @("Parameter aus Uebergabe.csv lesen", "Skeleton-Parameter aktualisieren", "Modulentscheidungen protokollieren", "Rebuild nach manueller Freigabe")
}
$xlsxPath = Join-Path $projectDir "$safeName-Produktdaten.xlsx"
try {
  $excel = New-Object -ComObject Excel.Application
  $excel.Visible = $false
  $workbook = $excel.Workbooks.Add()
  while ($workbook.Worksheets.Count -lt 5) { $workbook.Worksheets.Add() | Out-Null }
  $sheets = @("Uebergabe", "Module", "Parameter_Mapping", "iLogic_Plan", "Hinweise")
  for ($s = 0; $s -lt 5; $s++) { $workbook.Worksheets.Item($s + 1).Name = $sheets[$s] }
  $writeSheet = {
    param($sheet, $headers, $rows)
    for ($c = 0; $c -lt $headers.Count; $c++) { $sheet.Cells.Item(1, $c + 1) = $headers[$c] }
    $r = 2
    foreach ($row in $rows) {
      for ($c = 0; $c -lt $headers.Count; $c++) { $sheet.Cells.Item($r, $c + 1) = [string]$row.($headers[$c]) }
      $r++
    }
    $sheet.Rows.Item(1).Font.Bold = $true
    $sheet.UsedRange.Columns.AutoFit() | Out-Null
  }
  & $writeSheet $workbook.Worksheets.Item(1) @("ParameterId", "Name", "Value", "Unit", "Direction") $parameters
  & $writeSheet $workbook.Worksheets.Item(2) @("Id", "Name", "Kind", "Quantity", "Decision", "SuggestedFileName") (@($manifest.modules) | ForEach-Object { [pscustomobject]@{ Id = $_.id; Name = $_.name; Kind = $_.kind; Quantity = $_.quantity; Decision = $_.decision; SuggestedFileName = $_.suggestedFileName } })
  & $writeSheet $workbook.Worksheets.Item(3) @("ExcelName", "InventorParameter", "Conversion", "Unit", "Review") $mapping
  & $writeSheet $workbook.Worksheets.Item(4) @("RuleName", "ParameterFile", "SkeletonFile", "Execution", "Action") (@($ilogicPlan.actions) | ForEach-Object { [pscustomobject]@{ RuleName = $ilogicPlan.ruleName; ParameterFile = $ilogicPlan.parameterFile; SkeletonFile = $ilogicPlan.skeletonFile; Execution = $ilogicPlan.execution; Action = $_ } })
  $notes = @([pscustomobject]@{ Thema = "Status"; Inhalt = "Vorbereitet; manuelle Prüfung erforderlich" }, [pscustomobject]@{ Thema = "Sicherheit"; Inhalt = "Keine CAD-Dateien automatisch überschrieben" }, [pscustomobject]@{ Thema = "Nächster Schritt"; Inhalt = "Parameterzuordnung im Skeleton und iLogic-Regel prüfen" })
  & $writeSheet $workbook.Worksheets.Item(5) @("Thema", "Inhalt") $notes
  $workbook.SaveAs($xlsxPath, 51)
  $workbook.Close($true)
  $excel.Quit()
  [System.Runtime.InteropServices.Marshal]::ReleaseComObject($workbook) | Out-Null
  [System.Runtime.InteropServices.Marshal]::ReleaseComObject($excel) | Out-Null
  Write-Host "Excel-Arbeitsmappe erzeugt: $xlsxPath"
} catch {
  Write-Warning "Excel-Arbeitsmappe konnte nicht erzeugt werden. Uebergabe.csv bleibt verfügbar: $($_.Exception.Message)"
  if ($excel) { try { $excel.Quit() } catch {} }
}
$ilogicPlan | ConvertTo-Json -Depth 5 | Set-Content -Path (Join-Path $projectDir "ilogic-plan.json") -Encoding UTF8
@"
' Konstruktionsprogramm – iLogic-Vorlage
' Diese Vorlage ist ein Plan und wird nicht automatisch ausgeführt.
' Vor der Nutzung in Inventor: Parameter- und Dateinamen prüfen.

Dim parameterFile As String = ThisDoc.Path & "\Uebergabe.csv"
Dim mappingFile As String = ThisDoc.Path & "\inventor-parameter-mapping.csv"
If Not System.IO.File.Exists(parameterFile) Then
  MessageBox.Show("Uebergabe.csv nicht gefunden: " & parameterFile, "Konstruktionsprogramm")
  Return
End If
If Not System.IO.File.Exists(mappingFile) Then
  MessageBox.Show("inventor-parameter-mapping.csv nicht gefunden: " & mappingFile, "Konstruktionsprogramm")
  Return
End If
Dim answer = MessageBox.Show("Excel-Übergabe und Mapping gefunden. Parameter jetzt in das Skeleton schreiben?", "Konstruktionsprogramm", MessageBoxButtons.YesNo)
If answer = DialogResult.No Then Return
' Bewusste Sicherheitsgrenze: Mapping muss vor der ersten Ausführung geprüft werden.
' Die tatsächliche Parameterzuweisung wird erst nach Prüfung der Inventor-Parameternamen aktiviert.
MessageBox.Show("Mapping geprüft. Bitte die Parameterzuweisung im Skeleton freigeben und ergänzen.", "Konstruktionsprogramm")
"@ | Set-Content -Path (Join-Path $projectDir "iLogic-Import-Template.vb") -Encoding UTF8
@"
' Konstruktionsprogramm – sichtbare iLogic-Diagnose
' Diese Regel erzeugt keine CAD-Änderung.
Dim documentPath As String = ThisDoc.Path
If String.IsNullOrWhiteSpace(documentPath) Then documentPath = System.IO.Path.GetTempPath()
Dim logFile As String = System.IO.Path.Combine(documentPath, "konstruktionsprogramm-ilogic.log")
Dim message As String = "iLogic-Regel wurde ausgeführt." & vbCrLf & "Dokument: " & ThisDoc.Document.DisplayName & vbCrLf & "Zeit: " & DateTime.Now.ToString("s")
MessageBox.Show(message, "Konstruktionsprogramm – Diagnose")
Try
  System.IO.File.AppendAllText(logFile, message & vbCrLf)
  MessageBox.Show("Logdatei geschrieben: " & logFile, "Konstruktionsprogramm – Diagnose")
Catch ex As Exception
  MessageBox.Show("Regel wurde ausgeführt, aber die Logdatei konnte nicht geschrieben werden." & vbCrLf & ex.Message, "Konstruktionsprogramm – Diagnose")
End Try
"@ | Set-Content -Path (Join-Path $projectDir "iLogic-Diagnose.vb") -Encoding UTF8
@'
' Konstruktionsprogramm – iLogic-Parameter-Leseprüfung
' Liest nur Mapping und Excel-Wert. Es werden keine Parameter verändert.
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
'@ | Set-Content -Path (Join-Path $projectDir "iLogic-Parameter-Readback.vb") -Encoding UTF8
Copy-Item -LiteralPath (Join-Path $PSScriptRoot "ilogic-single-parameter-test.vb") -Destination (Join-Path $projectDir "iLogic-Single-Parameter-Test.vb") -Force
Copy-Item -LiteralPath (Join-Path $PSScriptRoot "iLogic-Spatial-Placement-Template.vb") -Destination (Join-Path $projectDir "iLogic-Spatial-Placement-Template.vb") -Force
Copy-Item -LiteralPath (Join-Path $PSScriptRoot "iLogic-UCS-Dependency-Template.vb") -Destination (Join-Path $projectDir "iLogic-UCS-Dependency-Template.vb") -Force
Copy-Item -LiteralPath (Join-Path $PSScriptRoot "iLogic-Dependency-Review-Template.vb") -Destination (Join-Path $projectDir "iLogic-Dependency-Review-Template.vb") -Force
Copy-Item -LiteralPath (Join-Path $PSScriptRoot "iLogic-Approved-Dependencies-Template.vb") -Destination (Join-Path $projectDir "iLogic-Approved-Dependencies-Template.vb") -Force
@"
Konstruktionsprogramm – Inventor-Übergabe

Projekt: $projectName
Status: Dry-Run vorbereitet

Es wurden noch keine Inventor-Dateien überschrieben oder erzeugt.
Die geplanten Aktionen stehen in inventor-actions.csv.
Das Manifest liegt als inventor-handoff.json bei.

Nächster Schritt: Inventor-Connector mit konkreter Inventor-Version und Vorlagenpfaden konfigurieren.
"@ | Set-Content -Path (Join-Path $projectDir "README.txt") -Encoding UTF8

Write-Host "Übergabe vorbereitet: $projectDir" -ForegroundColor Green
Write-Host "Manifest kopiert: inventor-handoff.json"
Write-Host "Aktionsliste erzeugt: inventor-actions.csv"
Write-Host "Räumlicher Platzierungsplan erzeugt: inventor-spatial-placements.csv / inventor-spatial-plan.json"
Write-Host "Excel-Übergabe erzeugt: Uebergabe.csv"
Write-Host "Parameter-Mapping erzeugt: inventor-parameter-mapping.csv"
Write-Host "iLogic-Zuweisungsvorlage erzeugt: iLogic-Parameter-Assignments.vb"
Write-Host "Sichtbare iLogic-Diagnose erzeugt: iLogic-Diagnose.vb"
Write-Host "Parameter-Leseprüfung erzeugt: iLogic-Parameter-Readback.vb"
Write-Host "Einzelparameter-Test kopiert: iLogic-Single-Parameter-Test.vb"
Write-Host "Räumliche iLogic-Prüfvorlage kopiert: iLogic-Spatial-Placement-Template.vb"
Write-Host "UCS- und Abhängigkeitsvorlage kopiert: iLogic-UCS-Dependency-Template.vb"
Write-Host "Parent-Child-Prüfvorlage kopiert: iLogic-Dependency-Review-Template.vb"
Write-Host "Freigegebene Abhängigkeiten-Vorlage kopiert: iLogic-Approved-Dependencies-Template.vb"
Write-Host "iLogic-Plan erzeugt: ilogic-plan.json"
Write-Warning "Dry-Run: Es wurden keine CAD-Dateien erzeugt oder überschrieben."

if ($OpenInventor) {
  try {
    $inventor = New-Object -ComObject Inventor.Application
    $inventor.Visible = $true
    Write-Host "Autodesk Inventor wurde erkannt und geöffnet." -ForegroundColor Green
    Write-Warning "Die eigentliche Dateierzeugung bleibt bis zur Vorlagen- und Versionsfreigabe deaktiviert."
  } catch {
    Write-Warning "Autodesk Inventor konnte nicht per COM geöffnet werden: $($_.Exception.Message)"
  }
}
