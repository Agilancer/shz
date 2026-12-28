@echo off
title Secret Handshake Z
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo.
  echo   Secret Handshake Z needs Node.js, a free program.
  echo   Get it from https://nodejs.org , install it, then double-click PLAY again.
  echo.
  pause
  exit /b 1
)
node server.js --open
pause
