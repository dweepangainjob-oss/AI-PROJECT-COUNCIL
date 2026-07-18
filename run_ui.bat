@echo off
title AI Council v2 - Web UI
cd /d "%~dp0"

echo.
echo ============================================
echo  AI COUNCIL v2 - Launching Web UI
echo ============================================
echo.

python -c "import streamlit" 2>nul
if %errorlevel% neq 0 (
    pip install -r requirements.txt
)

start "" http://localhost:8501
python -m streamlit run ui/streamlit_app.py
