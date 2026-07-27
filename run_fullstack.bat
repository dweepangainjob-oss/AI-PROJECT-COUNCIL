@echo off
setlocal EnableExtensions

title AI Council v3 - Ollama
set "ROOT=%~dp0"
cd /d "%ROOT%"
mode con cols=95 lines=30 >nul 2>&1
color 0B
cls

echo.
echo ============== AI COUNCIL v3 - OLLAMA ==============
echo Frontend :3000  Backend API :8000  Ollama :11434
echo =========================================================
echo.

where node >nul 2>&1
if errorlevel 1 (
    echo [X] Node.js not found. Install from https://nodejs.org
    pause
    exit /b 1
)
echo [v] Node.js found

where python >nul 2>&1
if errorlevel 1 (
    echo [X] Python not found. Install from https://python.org
    pause
    exit /b 1
)
echo [v] Python found

set "PYTHON_EXE=%ROOT%.venv\Scripts\python.exe"
if not exist "%PYTHON_EXE%" set "PYTHON_EXE=python"

where ollama >nul 2>&1
if errorlevel 1 (
    echo [!] Ollama CLI not found. Install from https://ollama.com
) else (
    ollama list >nul 2>&1
    if errorlevel 1 (
        echo [!] Ollama daemon is not running. Start it first.
    ) else (
        echo [v] Ollama daemon running.
    )
)

echo.
echo Installing Python dependencies...
if exist "%ROOT%requirements.txt" (
    "%PYTHON_EXE%" -m pip install -r "%ROOT%requirements.txt"
    if errorlevel 1 (
        echo [!] pip install had issues.
    ) else (
        echo [v] Python dependencies installed.
    )
)

echo Installing Node dependencies...
if exist "%ROOT%package.json" (
    if not exist "%ROOT%node_modules" (
        call npm install --no-fund --no-audit
        if errorlevel 1 (
            echo [!] npm install had issues.
        ) else (
            echo [v] Node dependencies installed.
        )
    ) else (
        echo [v] Node modules already present.
    )
)

echo.
set "BACKEND_PORT=8000"
set "FRONTEND_PORT=3000"

>nul 2>&1 curl.exe -s http://localhost:%BACKEND_PORT%/api/health
if errorlevel 1 (
    echo Starting backend on port %BACKEND_PORT%...
    start "AI Council Backend" /D "%ROOT%" cmd /c "%PYTHON_EXE% -m uvicorn api.main:app --host 0.0.0.0 --port %BACKEND_PORT% --log-level info"
    echo   Backend starting (waiting up to 15s)...
    for /l %%i in (1,1,15) do (
        >nul 2>&1 ping -n 1 127.0.0.1
        >nul 2>&1 curl.exe -s http://localhost:%BACKEND_PORT%/api/health
        if not errorlevel 1 goto backend_ok
    )
    echo [!] Backend did not respond on port %BACKEND_PORT%.
    echo     Check logs at logs\council.log
    goto check_frontend
) else (
    echo [v] Backend already running on port %BACKEND_PORT%.
    goto backend_ok
)

:backend_ok
echo [v] Backend health check OK.

:check_frontend
>nul 2>&1 curl.exe -s http://localhost:%FRONTEND_PORT%
if errorlevel 1 (
    echo Starting frontend on port %FRONTEND_PORT%...
    start "AI Council Frontend" /D "%ROOT%" cmd /c "npm run dev"
    echo   Frontend starting...
) else (
    echo [v] Frontend already running on port %FRONTEND_PORT%.
)

echo.
echo =========================================================
echo   Frontend : http://localhost:3000
echo   Backend  : http://localhost:8000/docs
echo   Models   : ollama list
echo =========================================================
echo.
echo Close this window to stop both servers.
echo.
pause >nul
taskkill /fi "windowtitle eq AI Council Backend*" >nul 2>&1
taskkill /fi "windowtitle eq AI Council Frontend*" >nul 2>&1