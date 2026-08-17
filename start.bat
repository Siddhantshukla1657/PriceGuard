@echo off
title Starting PriceGuard (Backend + Frontend)
echo ========================================================
echo               Starting PriceGuard Advisor
echo ========================================================
echo.

cd /d "%~dp0"

echo [1/2] Launching Python FastAPI Backend on http://localhost:8000...
start "PriceGuard Backend (FastAPI)" cmd /k "cd backend && python run_server.py"

echo [2/2] Launching Next.js Frontend on http://localhost:3000...
start "PriceGuard Frontend (Next.js)" cmd /k "cd frontend && npm run dev"

echo.
echo ========================================================
echo   PriceGuard services are launching!
echo   - Frontend:  http://localhost:3000
echo   - Backend:   http://localhost:8000
echo   - API Docs:  http://localhost:8000/docs
echo ========================================================
echo.
echo Opening dashboard in default browser in 4 seconds...
timeout /t 4 /nobreak >nul
start http://localhost:3000
