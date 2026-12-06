@echo off
chcp 65001 >nul
title Hilol Nashr - GitHub
cd /d "%~dp0"
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\github.ps1"
echo.
pause
