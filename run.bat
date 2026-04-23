@echo off
echo =======================================
echo Trade Blotter Setup ^& Run Script
echo =======================================

echo.
echo Checking Prerequisites...
python --version >nul 2>&1
IF %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Python is not installed or not in PATH.
    echo Please install Python 3.9+ from python.org and try again.
    pause
    exit /b 1
)

node --version >nul 2>&1
IF %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Node.js is not installed or not in PATH.
    echo Please install Node.js v18+ from nodejs.org and try again.
    pause
    exit /b 1
)
echo All prerequisites found!

echo.
echo [1/4] Setting up Python Backend...
cd backend
if not exist "venv\Scripts\activate.bat" (
    echo Creating virtual environment...
    python -m venv venv
)
echo Installing backend dependencies...
call venv\Scripts\activate.bat
pip install -r requirements.txt

echo.
echo [2/4] Starting Backend Server in a new window...
start "Trade Blotter - FastAPI Backend" cmd /k "venv\Scripts\activate.bat && uvicorn main:app --reload"
cd ..

echo.
echo [3/4] Setting up Node.js Frontend...
cd frontend
echo Installing frontend dependencies...
call npm install

echo.
echo [4/4] Starting Frontend Server in a new window...
start "Trade Blotter - Vite Frontend" cmd /k "npm run dev"
cd ..

echo.
echo =======================================
echo All services started!
echo Backend API   : http://localhost:8000
echo Frontend App  : http://localhost:5173
echo =======================================
echo Waiting 3 seconds for servers to initialize...
timeout /t 3 /nobreak >nul

echo Opening Trade Blotter in your default browser...
start http://localhost:5173

echo.
echo Close this window to exit the setup script.
echo (The servers will keep running in their own windows until you close them)
pause
