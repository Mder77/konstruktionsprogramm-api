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
$lines = @("' Konstruktionsprogramm – FREIGEGEBENE iLogic-Zuweisung", "' Erzeugt durch validate-inventor-mapping.ps1; vor Ausführung Inventor-Skeleton sichern.", "")
foreach ($row in $rows) {
  $source = @($parameters | Where-Object { $_.Name -eq $row.ExcelName }) | Select-Object -First 1
  if (-not $source) { throw "Kein Excel-Parameter für Mapping gefunden: $($row.ExcelName)" }
  $name = ([string]$row.InventorParameter).Replace('"', '""')
  $value = ([string]$source.Value).Replace('"', '""')
  $lines += "Parameter.Param(\"$name\").Expression = \"$value\""
}
$lines += ""
$lines += "' Hinweis: Diese Datei wird nicht automatisch ausgeführt."
$lines | Set-Content -LiteralPath $OutputPath -Encoding UTF8
Write-Host "Freigegebene Regelvorlage erzeugt: $OutputPath" -ForegroundColor Green
Write-Warning "Bitte die erzeugte Regel in Inventor prüfen und manuell ausführen."
