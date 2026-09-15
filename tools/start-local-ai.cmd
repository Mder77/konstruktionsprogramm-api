@echo off
setlocal EnableExtensions
cd /d "%~dp0"
set "LOG=%~dp0local-ai-install.log"

title Konstruktionsprogramm - lokale KI Einrichtung

echo ================================================================
echo  Konstruktionsprogramm - lokale KI Einrichtung
echo ================================================================
echo.
echo Dieses Fenster bleibt nach dem Vorgang geoeffnet.
echo Ausgabe wird zusaetzlich gespeichert in:
echo %LOG%
echo.
echo Startzeit: %date% %time%
echo.

powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0install-local-ai.ps1" -UpdateIfInstalled -InstallModel 2>&1 | Tee-Object -FilePath "%LOG%"
set "EXITCODE=%ERRORLEVEL%"

echo.
echo ================================================================
if "%EXITCODE%"=="0" (
  echo  Vorgang beendet. Bitte pruefen Sie unten die Ollama-Version.
) else (
  echo  Vorgang mit Fehlercode %EXITCODE% beendet.
  echo  Die vollstaendige Meldung steht in:
  echo  %LOG%
)
echo ================================================================
echo.
where ollama >nul 2>&1
if "%ERRORLEVEL%"=="0" (
  echo Erkannte Ollama-Version:
  ollama --version
  echo.
  echo Installierte Modelle:
  ollama list
) else (
  echo Ollama ist in diesem Fenster noch nicht im PATH sichtbar.
  echo Bitte dieses Fenster schliessen, ein neues PowerShell-Fenster oeffnen
  echo und dort 'ollama --version' ausfuehren.
)
echo.
echo Druecken Sie eine Taste, um dieses Fenster zu schliessen.
pause >nul
exit /b %EXITCODE%
