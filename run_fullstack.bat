@echo off
title AI Council v2 - Full Stack
cd /d "%~dp0"

mode con cols=90 lines=30 2>nul
color 0B

cls
echo.
echo   ╔══════════════════════════════════════════════════════╗
echo   ║     AI COUNCIL v2 - Full Stack Mode                 ║
echo   ║     Frontend :3000  +  Backend API :8000            ║
echo   ╚══════════════════════════════════════════════════════╝
echo.

:: Check Node.js
where node >nul 2>&1
if %errorlevel% neq 0 (
    echo   [X] Node.js not found. Install from: https://nodejs.org/
    pause
    exit /b 1
)
echo   [v] Node found

:: Check Python
where python >nul 2>&1
if %errorlevel% neq 0 (
    echo   [i] Python not found - frontend only mode
    set "NO_PYTHON=1"
) else (
    echo   [v] Python found
    set "NO_PYTHON=0"
)

:: Install frontend deps
if not exist "frontend\node_modules" (
    echo   Installing frontend deps...
    cd /d "%~dp0frontend"
    call npm install --no-audit --no-fund
    cd /d "%~dp0"
)

:: Install Python deps
if "%NO_PYTHON%"=="0" (
    python -c "import fastapi" 2>nul
    if %errorlevel% neq 0 (
        echo   Installing Python deps...
        pip install -r requirements.txt --quiet
    )
    echo   [v] Python deps ready
)

:: Start backend (optional)
if "%NO_PYTHON%"=="0" (
    echo   Starting FastAPI backend on port 8000...
    start "Council-API" cmd /c "uvicorn api.main:app --host 0.0.0.0 --port 8000 --reload"
)

:: Start frontend
echo   Starting frontend on http://localhost:3000
echo.
start http://localhost:3000
cd /d "%~dp0frontend"
call npm run dev

:: Cleanup
taskkill /f /fi "WINDOWTITLE eq Council-API" 2>nul
pause
