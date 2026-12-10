@echo off
setlocal EnableExtensions
cd /d "%~dp0"
title Konstruktionsprogramm – Installation
start "" powershell.exe -NoLogo -NoProfile -ExecutionPolicy Bypass -STA -WindowStyle Normal -File "%~dp0runtime\Install-Konstruktionsprogramm.ps1" -PackageRoot "%~dp0runtime" -InstallRoot "%LOCALAPPDATA%\Konstruktionsprogramm"
exit /b 0
