# Trade Blotter - User Guide, Features & Future Scope

Welcome to the **Trade Blotter**! This document serves as a complete manual on how to start and use the application, outlines its current capabilities, and provides a vision for future enhancements.

## 📖 How to Use the Application

### Starting the Application
1. Open your project folder (e.g., `D:\Trade-Blotter\`).
2. Double-click the `run.bat` file.
3. Two terminal windows will open automatically to bootstrap the Python Backend (FastAPI) and Node.js Frontend (Vite).
4. Wait a few seconds for the servers to start, then open your browser and navigate to `http://localhost:5173`.

### Navigating the UI
- **Submitting Trades**: Use the **"New Trade"** panel on the right side of the screen. Select a Symbol, Side (BUY/SELL), Quantity, and Price, then click **Submit Order**.
- **Chaos Mode (Market Simulator)**: In the top right corner, use the **Chaos Mode** toggle switch to turn the background automated trading simulator on or off. Adjust the slider to increase or decrease the frequency of background trades.
- **Cancelling Trades**: If an order is in the **PENDING** state (highlighted in Amber text), hover over it in the Blotter Grid and click the **Cancel (X) icon** on the far right side of that row. *Note: You only have 15 seconds to cancel pending trades before they automatically fill.*
- **Customizing the Grid**: Click the **Columns** filter icon on the top right of the grid to show or hide specific data columns (like Time, ID, or Price) to declutter your view.
- **Viewing Analytics**: Toggle between the **"Grid"** and **"Pivot"** buttons on the top left of the blotter to switch between the raw data feed and aggregated symbol statistics (average price, total volume, and notional value).

### Application Screenshots

**Main Grid View (Live Trades):**
![Trade Blotter Main Grid](./assets/grid-view.png)

**Aggregated Pivot View:**
![Trade Blotter Pivot View](./assets/pivot-view.png)

---

## 🚀 Current Features

### 1. High-Frequency Market Simulation
- **Automated Event Generator**: A background engine continuously streams simulated market trades at a configurable interval.
- **Chaos Mode**: A dynamic UI toggle allows you to pause the background simulator or adjust its frequency (from 0.5s to 5s) on the fly without refreshing the page.

### 2. Comprehensive Trade Lifecycle
Orders in this system mimic a realistic trading environment:
- **FILLED**: The order was successfully executed.
- **PENDING**: The order is actively waiting in the exchange. Pending orders automatically resolve to `FILLED` after exactly 15 seconds.
- **CANCELLED**: An order that was aborted while in the `PENDING` state. Background traders also randomly simulate cancellations.
- **PARTIAL**: A manual order that was only partially filled by the exchange (simulated probabilistically).
- **FAILED**: A manual order that was rejected outright by the exchange.

### 3. Advanced Trading UI (Blotter Grid)
- **Live Flashing**: Rows instantly flash Green (for new Buys) or Red (for new Sells or status changes) upon receiving WebSocket updates.
- **Dynamic Columns**: Toggle the visibility of any column (ID, Time, Symbol, Side, Qty, Price, Status) on the fly to customize your view.
- **Action Constraints**: The "Cancel" button is context-aware and only appears for trades that are in a `PENDING` state.

### 4. Analytics & Visualization
- **Pivot View**: An aggregated dashboard that calculates your total traded volume, average price, and total notional value grouped by Symbol.
- **Trends Chart**: A live, auto-scrolling line and bar chart tracking real-time price and volume movements across your trades.

### 5. Resilient Architecture
- **Persistent Storage**: All trades are continuously saved to a local `trades.json` file. If the server goes down, your ledger and pending orders seamlessly resume on startup.
- **Input Validation**: The system is locked down against malicious inputs (negative quantities, zero amounts, or massive numbers) through both HTML5 guardrails and backend Pydantic validation.
- **Instant Notifications**: Toast alerts pop up natively to inform you immediately when manual orders fail, partially fill, or succeed.
- **One-Click Startup**: The `run.bat` script handles virtual environments, dependencies, and process management with a single double-click.

---

## 🔮 Future Scope

While the current Trade Blotter is robust, it serves as a foundation that can be scaled into an enterprise-grade platform. 

### 1. Advanced Data Management
- **Database Integration**: Migrate from file-based `trades.json` storage to a relational (PostgreSQL) or time-series (TimescaleDB) database to handle millions of rows without performance degradation.
- **Pagination & Infinite Scroll**: Implement server-side pagination to fetch older historical trades on demand instead of keeping everything in memory.

### 2. Enhanced Trading Features
- **Live Market Data**: Replace the random event simulator with a real-world WebSockets feed (e.g., Binance, Polygon.io, or Alpaca) to blotter real market executions.
- **Order Types**: Expand manual entry to support `LIMIT`, `STOP LOSS`, and `ICEBERG` order types.
- **Authentication & Authorization**: Add secure user logins (OAuth2 / JWT) so different traders have distinct, private blotters.

### 3. UI/UX Improvements
- **Advanced Charting**: Integrate TradingView's Lightweight Charts library for professional candlestick charts and technical indicators.
- **Drill-down Analytics**: Allow users to click on the Pivot View metrics to filter the main grid exclusively to those aggregated trades.
- **Exporting**: Add functionality to export the visible blotter to CSV or Excel for external accounting.

### 4. Cloud & DevOps
- **Dockerization**: Create a `docker-compose.yml` to spin up the frontend, backend, and a database inside isolated, scalable containers.
- **CI/CD Pipeline**: Add GitHub Actions to run automated testing (pytest/Vitest) and auto-deploy to cloud providers like Vercel (Frontend) and Render/AWS (Backend).
