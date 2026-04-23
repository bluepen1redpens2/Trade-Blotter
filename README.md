# Real-Time Trade Blotter

A full-stack, real-time "Trade Blotter" application using FastAPI (Python) and React. It demonstrates high-frequency data handling, bi-directional WebSockets, and a premium UI with real-time flashing updates, a pivot view, column filtering, and a Price/Volume trend chart.

## Prerequisites
- Node.js (v18+ recommended)
- Python (3.9+ recommended)

## Quick Start (Windows)
The easiest way to start the application is using the provided automated script:
1. Double-click the `run.bat` file in the root directory.
2. The script will automatically check for prerequisites, create a virtual environment, install all backend and frontend dependencies, launch both servers in separate windows, and open your web browser to the application!

## Manual Backend Setup (FastAPI)

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Create and activate a virtual environment:
   ```bash
   python -m venv venv
   # On Windows:
   .\venv\Scripts\activate
   # Note: If you get an ExecutionPolicy error on Windows, run this first:
   # Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
   
   # On macOS/Linux:
   source venv/bin/activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Run the FastAPI server:
   ```bash
   uvicorn main:app --reload
   ```
   The backend will start on `http://localhost:8000` and the WebSocket endpoint will be available at `ws://localhost:8000/ws/trades`.

## Manual Frontend Setup (React/Vite)

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install NPM dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
   The frontend will be available at `http://localhost:5173`.

## Features
- **Real-Time Data**: Bi-directional WebSocket connection for instant updates.
- **Chaos Mode**: Toggle the automated background trade generator and adjust the frequency (0.5s - 5.0s) directly from the UI.
- **Premium UI**: Tailwind CSS styling with dynamic row flashing (Green for Buy, Red for Sell) for newly incoming trades or status updates.
- **Pivot View**: Aggregates trades by Symbol to show Average Price, Total Volume, and Total Notional Value.
- **Chart View**: Recharts-powered real-time Price and Volume trend visualization.
- **Manual Trade Entry**: Fully functional form to submit new trades.
- **Column Filtering**: Toggle which columns you see in the Blotter Grid.
