[CmdletBinding(SupportsShouldProcess)]
param(
  [string]$RequiredOllamaVersion = "",
  [switch]$InstallModel,
  [string]$Model = "qwen3:14b",
  [switch]$UpdateIfInstalled,
  [switch]$SkipRestart
)

$ErrorActionPreference = "Stop"
$installerScriptUrl = "https://ollama.com/install.ps1"
$downloadPage = "https://ollama.com/download/windows"

function Get-OllamaVersion {
  try {
    $command = Get-Command ollama -ErrorAction Stop
    $output = & $command.Source --version 2>&1 | Out-String
    $version = [regex]::Match($output, "(\d+\.\d+\.\d+)").Value
    return [pscustomobject]@{ Installed = $true; Version = $version; Path = $command.Source; Raw = $output.Trim() }
  } catch {
    return [pscustomobject]@{ Installed = $false; Version = ""; Path = ""; Raw = "" }
  }
}

function Compare-Version([string]$Current, [string]$Required) {
  if ([string]::IsNullOrWhiteSpace($Required)) { return 0 }
  try { return ([version]$Current).CompareTo([version]$Required) } catch { return -1 }
}

function Invoke-OfficialOllamaInstall {
  param([string]$Reason)
  Write-Host $Reason -ForegroundColor Cyan
  Write-Host "Verwende das offizielle Ollama-Installationsskript: $installerScriptUrl"
  if ($PSCmdlet.ShouldProcess("Ollama für Windows", "Offizielles Installations-/Aktualisierungsskript ausführen")) {
    $script = Invoke-RestMethod -Uri $installerScriptUrl -UseBasicParsing
    & ([scriptblock]::Create($script))
    if ($LASTEXITCODE -and $LASTEXITCODE -ne 0) { throw "Ollama-Installationsskript meldete Exitcode $LASTEXITCODE." }
  }
}

$before = Get-OllamaVersion
if (-not $before.Installed) {
  Write-Output ([pscustomobject]@{ Status = "missing"; Action = "install"; Message = "Ollama fehlt; Installation wird gestartet." } | ConvertTo-Json -Compress)
  Invoke-OfficialOllamaInstall "Ollama wurde nicht gefunden. Starte Installation."
} elseif ((Compare-Version $before.Version $RequiredOllamaVersion) -lt 0) {
  Write-Output ([pscustomobject]@{ Status = "update_required"; Action = "update"; Version = $before.Version; RequiredVersion = $RequiredOllamaVersion } | ConvertTo-Json -Compress)
  Invoke-OfficialOllamaInstall "Ollama $($before.Version) ist älter als die erforderliche Version $RequiredOllamaVersion. Starte Aktualisierung."
} elseif ($UpdateIfInstalled) {
  Write-Output ([pscustomobject]@{ Status = "installed"; Action = "update"; Version = $before.Version; Path = $before.Path; Message = "Ollama ist vorhanden; starte den offiziellen Aktualisierungslauf." } | ConvertTo-Json -Compress)
  Invoke-OfficialOllamaInstall "Ollama $($before.Version) wurde erkannt. Starte Aktualisierung ohne Neuinstallationsfrage."
} else {
  Write-Output ([pscustomobject]@{ Status = "installed"; Action = "none"; Version = $before.Version; Path = $before.Path; Message = "Ollama ist bereits installiert und aktuell genug. Keine Installation erforderlich." } | ConvertTo-Json -Compress)
}

if (-not $SkipRestart) {
  $after = Get-OllamaVersion
  if (-not $after.Installed) {
    Write-Warning "Ollama ist nach dem Installationslauf noch nicht im PATH sichtbar. Öffnen Sie PowerShell neu und starten Sie das Skript erneut."
  } else {
    Write-Host "Ollama-Version: $($after.Version)" -ForegroundColor Green
    if ($InstallModel) {
      Write-Host "Prüfe Modell $Model ..." -ForegroundColor Cyan
      & ollama pull $Model
      if ($LASTEXITCODE -and $LASTEXITCODE -ne 0) { throw "Modell konnte nicht geladen werden." }
    }
  }
}

Write-Host "Fertig. Hilfe und Downloads: $downloadPage" -ForegroundColor Green
