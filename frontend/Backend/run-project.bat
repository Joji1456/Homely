@echo off
echo Killing existing processes...
for /f "tokens=5" %%a in ('netstat -ano ^| findstr ":3001"') do taskkill /PID %%a /F 2>nul
for /f "tokens=5" %%a in ('netstat -ano ^| findstr ":5173"') do taskkill /PID %%a /F 2>nul

echo Starting Backend...
start "Backend" cmd /k "cd /d c:\Homely\backend && npm run dev"

timeout /t 3 /nobreak >nul

echo Starting Frontend...
start "Frontend" cmd /k "cd /d c:\Homely\Frontend && npm run dev"

echo Both servers starting...
echo Backend: http://localhost:3001
echo Frontend: http://localhost:5173