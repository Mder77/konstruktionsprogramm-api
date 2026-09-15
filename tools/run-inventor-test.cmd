@echo off
setlocal EnableExtensions
cd /d "%~dp0"
title Konstruktionsprogramm - Gefuehrter Inventor-Testlauf
set "PROJECT=%~1"
if "%PROJECT%"=="" (
  echo Verwendung: run-inventor-test.cmd "C:\Users\...\Dokumente\Konstruktionsprogramm-Projekte\Projektname"
  pause
  exit /b 1
)
if not exist "%PROJECT%" (
  echo Projektordner nicht gefunden: %PROJECT%
  pause
  exit /b 1
)
echo ================================================================
echo Konstruktionsprogramm - gefuehrter Testlauf
echo ================================================================
echo Projekt: %PROJECT%
echo.

powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0detect-cad-profile.ps1" -OutputPath "%PROJECT%\cad-profile.json"
if errorlevel 1 echo WARNUNG: CAD-Profil konnte nicht vollstaendig erzeugt werden.

echo.
echo [1/4] Dateien pruefen
for %%F in (inventor-handoff.json inventor-spatial-placements.csv inventor-spatial-plan.json Uebergabe.csv inventor-parameter-mapping.csv iLogic-Diagnose.vb iLogic-Spatial-Placement-Template.vb iLogic-UCS-Dependency-Template.vb iLogic-Dependency-Review-Template.vb iLogic-Approved-Dependencies-Template.vb iLogic-Parameter-Readback.vb iLogic-Single-Parameter-Test.vb) do (
  if exist "%PROJECT%\%%F" (echo OK  %%F) else (echo FEHLT  %%F)
)

echo.
echo [2/4] Mapping-Freigabe pruefen
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0validate-inventor-mapping.ps1" -MappingPath "%PROJECT%\inventor-parameter-mapping.csv" -ParameterPath "%PROJECT%\Uebergabe.csv" -OutputPath "%PROJECT%\iLogic-Parameter-Assignments-Approved.vb"
if errorlevel 2 echo HINWEIS: Noch nicht alle Parameter sind freigegeben. Das ist vor dem Testlauf normal.
if errorlevel 1 if not errorlevel 2 echo FEHLER: Mapping konnte nicht geprueft werden.

echo.
echo [2b/4] Inventor-Erzeugung als Dry-Run pruefen
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0create-inventor-project.ps1" -ProjectDir "%PROJECT%"

echo.
echo [2c/4] Gepruefte Abhaengigkeitsfreigabe validieren
if exist "%PROJECT%\inventor-dependency-approval.json" (
  powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0validate-dependency-approval.ps1" -ApprovalPath "%PROJECT%\inventor-dependency-approval.json" -OutputPath "%PROJECT%\inventor-approved-dependencies.csv"
) else (
  echo HINWEIS: Keine Dependency-Freigabe vorhanden. Erst in der Review exportieren.
)

echo.
echo [3/4] Inventor-Testreihenfolge
echo 1. Inventor-Skeleton oeffnen und sichern.
echo 2. iLogic-Diagnose.vb einfuegen und ausfuehren.
echo 3. iLogic-Spatial-Placement-Template.vb einfuegen und UCS/XYZ/Abhaengigkeiten pruefen.
echo 4. iLogic-UCS-Dependency-Template.vb im Haupt-Skeleton ausfuehren.
echo 5. iLogic-Dependency-Review-Template.vb ausfuehren und Review-Datei pruefen.
echo 6. iLogic-Parameter-Readback.vb einfuegen und ausfuehren.
echo 7. Erst bei erfolgreichem Readback den Einzelparameter-Test ausfuehren.
echo 8. Mehrparameterregel erst nach vollstaendiger Review-Freigabe erzeugen.
echo 9. iLogic-Approved-Dependencies-Template.vb erst nach erfolgreicher Freigabe manuell ausfuehren.

echo.
echo [4/4] Ergebnis
echo Testlauf vorbereitet am %date% %time% > "%PROJECT%\TESTLAUF-STATUS.txt"
echo Diagnose, Spatial-Readback, Parameter-Readback, Schreibtest. >> "%PROJECT%\TESTLAUF-STATUS.txt"
echo.
echo Statusdatei geschrieben: %PROJECT%\TESTLAUF-STATUS.txt
echo Dieser Launcher fuehrt keine Inventor-Regel automatisch aus.
echo.
pause
