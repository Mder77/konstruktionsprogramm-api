@echo off
setlocal EnableExtensions
cd /d "%~dp0"
title Konstruktionsprogramm R1.1.7 – Installation
start "" powershell.exe -NoLogo -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File "%~dp0runtime\Install-Konstruktionsprogramm.ps1" -PackageRoot "%~dp0runtime" -InstallRoot "%LOCALAPPDATA%\Konstruktionsprogramm"
exit /b 0
