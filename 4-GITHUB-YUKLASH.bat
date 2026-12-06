@echo off
chcp 65001 >nul
title Hilol Nashr - GitHubga yuklash
cd /d "%~dp0"
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\github-yuklash.ps1"
echo.
pause
