[CmdletBinding()]
param(
  [string]$RequiredOllamaVersion = "",
  [switch]$InstallModel,
  [string]$Model = "qwen3:14b",
  [switch]$WhatIf
)

$ErrorActionPreference = "Stop"
$installerUrl = "https://ollama.com/download/windows"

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

function Invoke-OllamaInstaller {
  if ($WhatIf) { Write-Host "WHATIF: Offizielle Ollama-Windows-Installation würde geöffnet."; return }
  Write-Host "Ollama fehlt. Öffne die offizielle Windows-Downloadseite: $installerUrl"
  Start-Process $installerUrl
  Write-Host "Installieren Sie Ollama und starten Sie dieses Skript danach erneut."
}

function Update-Ollama {
  if ($WhatIf) { Write-Host "WHATIF: Ollama-Aktualisierung würde über die offizielle Downloadseite geöffnet."; return }
  Write-Host "Ollama ist installiert, aber die geforderte Version ist neuer. Öffne die offizielle Aktualisierungsseite."
  Start-Process $installerUrl
}

$state = Get-OllamaVersion
if (-not $state.Installed) {
  Write-Output ([pscustomobject]@{ Status = "missing"; Message = "Ollama ist nicht installiert." } | ConvertTo-Json -Compress)
  Invoke-OllamaInstaller
  exit 10
}

$comparison = Compare-Version $state.Version $RequiredOllamaVersion
if ($comparison -lt 0) {
  Write-Output ([pscustomobject]@{ Status = "update_required"; Version = $state.Version; RequiredVersion = $RequiredOllamaVersion; Path = $state.Path } | ConvertTo-Json -Compress)
  Update-Ollama
  exit 11
}

Write-Output ([pscustomobject]@{ Status = "installed"; Version = $state.Version; Path = $state.Path; Message = "Ollama ist installiert und aktuell genug." } | ConvertTo-Json -Compress)
if ($InstallModel) {
  if ($WhatIf) { Write-Host "WHATIF: Modell $Model würde geladen." }
  else { Write-Host "Prüfe Modell $Model ..."; & ollama pull $Model }
}
exit 0
