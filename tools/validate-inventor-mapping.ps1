[CmdletBinding()]
param(
  [Parameter(Mandatory = $true)]
  [string]$MappingPath,
  [string]$ParameterPath,
  [string]$OutputPath
)
$ErrorActionPreference = "Stop"
if (-not (Test-Path -LiteralPath $MappingPath)) { throw "Mappingdatei nicht gefunden: $MappingPath" }
if ([string]::IsNullOrWhiteSpace($ParameterPath)) { $ParameterPath = Join-Path (Split-Path -Parent $MappingPath) "Uebergabe.csv" }
if ([string]::IsNullOrWhiteSpace($OutputPath)) { $OutputPath = Join-Path (Split-Path -Parent $MappingPath) "iLogic-Parameter-Assignments-Approved.vb" }
$rows = @(Import-Csv -LiteralPath $MappingPath)
$parameters = @(Import-Csv -LiteralPath $ParameterPath)
if ($rows.Count -eq 0) { throw "Mappingdatei ist leer." }
if ($parameters.Count -eq 0) { throw "Parameterdatei ist leer." }
$pending = @($rows | Where-Object { $_.Review -ne "freigegeben" })
$invalid = @($rows | Where-Object { [string]::IsNullOrWhiteSpace($_.ExcelName) -or [string]::IsNullOrWhiteSpace($_.InventorParameter) })
Write-Host "Mapping-Zeilen: $($rows.Count)"
Write-Host "Freigegeben: $($rows.Count - $pending.Count)"
Write-Host "Noch zu prüfen: $($pending.Count)"
if ($invalid.Count -gt 0) { throw "Ungültige Mapping-Zeile(n): $($invalid.Count)" }
if ($pending.Count -gt 0) {
  Write-Warning "Noch nicht alle Mapping-Zeilen tragen Review=freigegeben. Es wird keine aktive Regel erzeugt."
  exit 2
}
$q = [char]34
$lines = @("' Konstruktionsprogramm – FREIGEGEBENE iLogic-Zuweisung", "' Erzeugt durch validate-inventor-mapping.ps1; vor Ausführung Inventor-Skeleton sichern.", "Dim approval = MessageBox.Show(${q}$($rows.Count) freigegebene Parameter sollen geändert werden. Dokument vorher sichern. Fortfahren?${q}, ${q}Konstruktionsprogramm – Freigabe${q}, MessageBoxButtons.YesNo)", "If approval = DialogResult.No Then Return", "Dim backupPath As String = System.IO.Path.Combine(System.IO.Path.GetDirectoryName(ThisDoc.Document.FullFileName), System.IO.Path.GetFileNameWithoutExtension(ThisDoc.Document.FullFileName) & ${q}.bak-${q} & DateTime.Now.ToString(${q}yyyyMMdd-HHmmss${q}) & System.IO.Path.GetExtension(ThisDoc.Document.FullFileName))", "Try", "  System.IO.File.Copy(ThisDoc.Document.FullFileName, backupPath, True)", "Catch ex As Exception", "  MessageBox.Show(${q}Sicherung konnte nicht erzeugt werden: ${q} & ex.Message, ${q}Konstruktionsprogramm – Abbruch${q})", "  Return", "End Try", "Dim changed As Integer = 0", "")
foreach ($row in $rows) {
  $source = @($parameters | Where-Object { $_.Name -eq $row.ExcelName }) | Select-Object -First 1
  if (-not $source) { throw "Kein Excel-Parameter für Mapping gefunden: $($row.ExcelName)" }
  $name = ([string]$row.InventorParameter).Replace('"', '""')
  $value = ([string]$source.Value).Replace('"', '""')
  $lines += "Try"
  $lines += "  Parameter.Param(${q}$name${q}).Expression = ${q}$value${q}"
  $lines += "  changed += 1"
  $lines += "Catch ex As Exception"
  $lines += "  MessageBox.Show(${q}Parameter $name konnte nicht geändert werden: ${q} & ex.Message, ${q}Konstruktionsprogramm – Fehler${q})"
  $lines += "End Try"
}
$lines += "ThisDoc.Document.Update2(True)"
$lines += "MessageBox.Show(${q}Geänderte Parameter: ${q} & changed & ${q} von $($rows.Count)${q} & vbCrLf & ${q}Dokument wurde nicht gespeichert. Sicherung: ${q} & backupPath, ${q}Konstruktionsprogramm – Ergebnis${q})"
$lines += ""
$lines += "' Hinweis: Diese Datei wird nicht automatisch ausgeführt."
$lines | Set-Content -LiteralPath $OutputPath -Encoding UTF8
Write-Host "Freigegebene Regelvorlage erzeugt: $OutputPath" -ForegroundColor Green
Write-Warning "Bitte die erzeugte Regel in Inventor prüfen und manuell ausführen."
