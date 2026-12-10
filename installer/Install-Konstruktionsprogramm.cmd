@echo off
setlocal EnableExtensions
cd /d "%~dp0"
title Konstruktionsprogramm R1.1.6 – Installation
powershell.exe -NoLogo -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File "%~dp0runtime\Install-Konstruktionsprogramm.ps1" -PackageRoot "%~dp0runtime" -InstallRoot "%LOCALAPPDATA%\Konstruktionsprogramm"
if errorlevel 1 (
  powershell.exe -NoLogo -NoProfile -Command "Add-Type -AssemblyName PresentationFramework; [System.Windows.MessageBox]::Show('Die Installation konnte nicht abgeschlossen werden. Details stehen im lokalen Installationsprotokoll.','Konstruktionsprogramm','OK','Error') | Out-Null"
  exit /b 1
)
exit /b 0
