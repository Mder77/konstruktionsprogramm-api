@echo off
setlocal EnableExtensions
cd /d "%~dp0"
title Konstruktionsprogramm – Installation
echo Konstruktionsprogramm wird gestartet. Bitte warten...
set "INSTALL_ERROR_LOG=%TEMP%\Konstruktionsprogramm-install-error.log"
del /q "%INSTALL_ERROR_LOG%" >nul 2>&1
powershell.exe -NoLogo -NoProfile -ExecutionPolicy Bypass -STA -WindowStyle Normal -File "%~dp0runtime\Install-Konstruktionsprogramm.ps1" -PackageRoot "%~dp0runtime" -InstallRoot "%LOCALAPPDATA%\Konstruktionsprogramm" 1>"%INSTALL_ERROR_LOG%" 2>&1
set "INSTALL_EXIT_CODE=%ERRORLEVEL%"
if not "%INSTALL_EXIT_CODE%"=="0" (
  echo.
  echo Die Installation wurde mit einem Fehler beendet. Dieses Fenster bleibt zur Kontrolle geoeffnet.
  echo Der genaue Fehlertext folgt:
  echo ------------------------------------------------------------
  if exist "%INSTALL_ERROR_LOG%" (type "%INSTALL_ERROR_LOG%") else (echo Kein Fehlertext wurde von PowerShell ausgegeben.)
  echo ------------------------------------------------------------
  echo Fehlerprotokoll: %INSTALL_ERROR_LOG%
  echo Bitte diesen gesamten Abschnitt weitergeben.
) else (
  echo.
  echo Der Installationsprozess wurde beendet. Rueckgabecode: %INSTALL_EXIT_CODE%
  echo Installationsprotokoll: %LOCALAPPDATA%\Konstruktionsprogramm\install.log
  exit /b 0
)
echo.
echo Diagnoseende. Druecken Sie eine beliebige Taste, um dieses Fenster zu schliessen.
pause >nul
exit /b 0
