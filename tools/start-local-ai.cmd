@echo off
setlocal
cd /d "%~dp0"
echo Konstruktionsprogramm - lokale KI Einrichtung
echo.
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0install-local-ai.ps1" -UpdateIfInstalled -InstallModel
if errorlevel 1 (
  echo.
  echo Einrichtung wurde mit einem Fehler beendet. Siehe Meldung oben.
  pause
  exit /b 1
)
echo.
echo Ollama und das Modell sind vorbereitet.
pause
