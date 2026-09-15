[CmdletBinding(SupportsShouldProcess)]
param(
  [string]$AllowedOrigin = "https://3000-i6xxbgiheic44twio986g-9f00d1fd.us1.manus.computer"
)

$ErrorActionPreference = "Stop"
$origins = "$AllowedOrigin,http://localhost:*,http://127.0.0.1:*"
Write-Host "Ollama-Browserzugriff wird vorbereitet." -ForegroundColor Cyan
Write-Host "Erlaubte Ursprünge: $origins"
Write-Warning "Ollama besitzt standardmäßig keine Benutzeranmeldung. Erlauben Sie nur vertrauenswürdige Ursprünge und verwenden Sie diese Einstellung nicht an einem öffentlich erreichbaren Ollama-Server."

if ($PSCmdlet.ShouldProcess("Benutzervariable OLLAMA_ORIGINS", "Wert setzen")) {
  [Environment]::SetEnvironmentVariable("OLLAMA_ORIGINS", $origins, "User")
  $env:OLLAMA_ORIGINS = $origins
  Write-Host "OLLAMA_ORIGINS wurde für den Benutzer gesetzt." -ForegroundColor Green
  Get-Process ollama -ErrorAction SilentlyContinue | Stop-Process -Force
  Start-Sleep -Seconds 2
  $ollama = Get-Command ollama -ErrorAction SilentlyContinue
  if ($ollama) {
    Start-Process -FilePath $ollama.Source -ArgumentList "serve" -WindowStyle Hidden
    Write-Host "Ollama wurde neu gestartet. Testen Sie danach die Verbindung im Browser erneut." -ForegroundColor Green
  } else {
    Write-Warning "ollama.exe wurde nicht im PATH gefunden. Öffnen Sie Ollama manuell und testen Sie erneut."
  }
}
