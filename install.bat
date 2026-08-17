@echo off
title PriceGuard — Install Dependencies
echo.
echo ========================================================
echo           PriceGuard -- Dependency Installer
echo ========================================================
echo.

cd /d "%~dp0"

echo [1/2] Installing Python dependencies (backend/requirements.txt)...
echo.
cd backend
pip install -r requirements.txt
cd ..

echo.
echo ========================================================
echo.
echo [2/2] Installing Node.js dependencies (frontend/node_modules)...
echo.
cd frontend
npm install
cd ..

echo.
echo ========================================================
echo  Done! All dependencies installed.
echo  Run start.bat to launch PriceGuard.
echo ========================================================
echo.
pause
