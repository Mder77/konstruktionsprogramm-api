@echo off
setlocal
cd /d "%~dp0"
title Konstruktionsprogramm - Inventor Projekt erzeugen
set "PROJECT=%~1"
if "%PROJECT%"=="" (
  echo Verwendung:
  echo create-inventor-project.cmd "C:\Pfad\zum\Projektordner"
  echo.
  echo Standard ist Dry-Run. Fuer echte Erzeugung:
  echo create-inventor-project.cmd "C:\Pfad\zum\Projektordner" -Execute
  pause
  exit /b 1
)
set "EXECUTE="
if /I "%~2"=="-Execute" set "EXECUTE=-Execute"
set "PROFILE="
if not "%~3"=="" set PROFILE=-CadProfilePath "%~3"
set "PARTTEMPLATE="
if not "%~4"=="" set PARTTEMPLATE=-TemplatePartPath "%~4"
set "ASMTEMPLATE="
if not "%~5"=="" set ASMTEMPLATE=-TemplateAssemblyPath "%~5"
echo ================================================================
echo Konstruktionsprogramm - Inventor-Projekterzeuger
echo ================================================================
echo Projekt: %PROJECT%
if defined EXECUTE (echo Modus: ECHTE ERZEUGUNG) else (echo Modus: DRY-RUN - keine CAD-Dateien)
echo.
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0create-inventor-project.ps1" -ProjectDir "%PROJECT%" %EXECUTE% %PROFILE% %PARTTEMPLATE% %ASMTEMPLATE%
echo.
echo Bericht: %PROJECT%\inventor-generation-report.json
echo UCS-Vorlage: %PROJECT%\iLogic-UCS-Dependency-Template.vb
pause
