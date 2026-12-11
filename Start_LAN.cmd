@echo off
setlocal
REM DOC 001 - Look for Node before trying to run the game.
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js 20 or newer is required.
  pause
  exit /b 1
)
REM DOC 002 - Switch to the server folder inside this extracted copy.
cd /d "%~dp0server"
REM DOC 003 - Listen on the network interfaces of this host. Use only on a trusted local network.
set "HOST=0.0.0.0"
REM DOC 004 - Set the number both browser windows use in the game address.
set "PORT=8090"
REM DOC 005 - Start the game host. Keep the terminal running during the match.
node gameServer.js
pause
