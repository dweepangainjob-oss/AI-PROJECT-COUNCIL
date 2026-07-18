@echo off
title AI Council v2
cd /d "%~dp0"

mode con cols=90 lines=30 2>nul
color 0B

cls
echo.
echo   ╔══════════════════════════════════════════════════════╗
echo   ║           AI COUNCIL v2 - Multi-Agent System         ║
echo   ║       Strategy  .  Coding  .  Design  .  Security     ║
echo   ║       Testing  .  RAG     .  Voice   .  Images       ║
echo   ╚══════════════════════════════════════════════════════╝
echo.

:: ── Check Node.js ──
where node >nul 2>&1
if %errorlevel% neq 0 (
    echo   [X] Node.js is not installed.
    echo       Download from: https://nodejs.org/
    pause
    exit /b 1
)
for /f "delims=" %%v in ('node -v') do echo   [v] Node %%v

:: ── Check npm ──
where npm >nul 2>&1
if %errorlevel% neq 0 (
    echo   [X] npm is not available.
    pause
    exit /b 1
)

:: ── Install frontend deps if needed ──
if not exist "frontend\node_modules" (
    echo.
    echo   Installing frontend dependencies (one-time)...
    cd /d "%~dp0frontend"
    call npm install --no-audit --no-fund
    if %errorlevel% neq 0 (
        echo.
        echo   [X] npm install failed. Try running manually:
        echo       cd frontend ^&^& npm install
        pause
        exit /b 1
    )
    cd /d "%~dp0"
    echo   [v] Dependencies installed
)

:: ── Check .env and GEMINI_API_KEY ──
if not exist "frontend\.env" (
    echo.
    echo   [i] Creating default .env file...
    echo GEMINI_API_KEY="">"frontend\.env"
    echo APP_URL="http://localhost:3000">>"frontend\.env"
)

:: Check if key is empty or placeholder
set "KEY_EMPTY=1"
for /f "tokens=2 delims==" %%a in ('findstr /B "GEMINI_API_KEY" "frontend\.env" 2^>nul') do (
    set "VAL=%%a"
    if not "%%a"=="" (
        if not "%%a"=="""""" (
            if not "%%a"=="^"^"" (
                set "KEY_EMPTY=0"
            )
        )
    )
)

if "%KEY_EMPTY%"=="1" (
    echo   [i] GEMINI_API_KEY not set. App runs in simulation/demo mode.
    echo       Get a free key at: https://aistudio.google.com/apikey
) else (
    echo   [v] GEMINI_API_KEY configured
)

:: ── Verify key files exist ──
set "MISSING="
if not exist "frontend\server.ts" set "MISSING=server.ts"
if not exist "frontend\package.json" set "MISSING=package.json"
if not exist "frontend\src\App.tsx" set "MISSING=App.tsx"
if defined MISSING (
    echo.
    echo   [X] Missing core file: %MISSING%
    echo       The frontend folder appears incomplete.
    pause
    exit /b 1
)

echo.
echo   ╔══════════════════════════════════════════════════════╗
echo   ║        Starting AI Council on http://localhost:3000   ║
echo   ║                                                    ║
echo   ║        . Open your browser to http://localhost:3000  ║
echo   ║        . Press Ctrl+C in this window to stop        ║
echo   ╚══════════════════════════════════════════════════════╝
echo.

:: ── Start the Express/Vite server ──
cd /d "%~dp0frontend"
call npm run dev

:: ── On exit ──
echo.
echo   Council server stopped.
pause
