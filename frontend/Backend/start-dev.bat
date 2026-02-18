@echo off
echo Starting Homely Development Environment...
echo.

REM Start Backend in new terminal
echo Starting Backend Server...
start "Homely Backend" cmd /k "cd /d c:\Homely\backend && npm run dev"

REM Wait a moment for backend to start
timeout /t 3 /nobreak >nul

REM Start Frontend in new terminal
echo Starting Frontend Server...
start "Homely Frontend" cmd /k "cd /d c:\Homely\Frontend && npm run dev"

echo.
echo Both servers are starting...
echo Backend: http://localhost:3001
echo Frontend: http://localhost:5173
echo.
pause