@echo off
chcp 65001 >nul
title Pizza - Ishlayapti (yopsangiz to'xtaydi)
cd /d "%~dp0"
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\start.ps1"
echo.
pause
