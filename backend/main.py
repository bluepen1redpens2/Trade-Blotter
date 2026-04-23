import asyncio
import json
import random
import os
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from typing import List
from typing import List
from models import Trade, ChaosConfig
from fastapi.responses import RedirectResponse

app = FastAPI()

@app.get("/")
async def root():
    return RedirectResponse(url="/docs")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

TRADES_FILE = "trades.json"

def load_trades():
    if os.path.exists(TRADES_FILE):
        try:
            with open(TRADES_FILE, "r") as f:
                data = json.load(f)
                return [Trade(**t) for t in data]
        except Exception:
            pass
    return []

def save_trades():
    with open(TRADES_FILE, "w") as f:
        json.dump([t.dict() for t in trades_db], f)

trades_db: List[Trade] = load_trades()
MAX_TRADES = 100
clients: List[WebSocket] = []

chaos_config = ChaosConfig(enabled=True, interval=2.0)
SYMBOLS = ["AAPL", "NVDA", "TSLA", "MSFT", "BTC", "ETH", "AMZN", "GOOGL", "META", "NFLX"]

def generate_random_trade() -> Trade:
    symbol = random.choice(SYMBOLS)
    base_prices = {"AAPL": 170.0, "NVDA": 800.0, "TSLA": 180.0, "MSFT": 400.0, "BTC": 65000.0, "ETH": 3500.0, "AMZN": 175.0, "GOOGL": 140.0, "META": 500.0, "NFLX": 600.0}
    price = base_prices[symbol] * (1 + random.uniform(-0.01, 0.01))
    quantity = random.randint(1, 100) if symbol not in ["BTC", "ETH"] else random.uniform(0.01, 2.0)
    side = random.choice(["BUY", "SELL"])
    status = random.choices(["FILLED", "PENDING", "CANCELLED"], weights=[0.7, 0.2, 0.1])[0]
    return Trade(symbol=symbol, side=side, quantity=round(quantity, 4), price=round(price, 2), status=status)

async def broadcast(message: dict):
    if not clients:
        return
    disconnected = []
    for client in clients:
        try:
            await client.send_json(message)
        except Exception:
            disconnected.append(client)
    for client in disconnected:
        clients.remove(client)

async def resolve_pending_trade(trade_id: str):
    await asyncio.sleep(15)
    for t in trades_db:
        if t.id == trade_id:
            if t.status == "PENDING":
                t.status = "FILLED"
                save_trades()
                await broadcast({"type": "TRADE_UPDATED", "data": t.dict()})
            break

async def event_generator():
    while True:
        if chaos_config.enabled:
            trade = generate_random_trade()
            trades_db.insert(0, trade)
            if len(trades_db) > MAX_TRADES:
                trades_db.pop()
            save_trades()
            await broadcast({"type": "NEW_TRADE", "data": trade.dict()})
            if trade.status == "PENDING":
                asyncio.create_task(resolve_pending_trade(trade.id))
        await asyncio.sleep(chaos_config.interval)

@app.on_event("startup")
async def startup_event():
    # If starting fresh, we can seed. Otherwise we just use loaded trades.
    if not trades_db:
        for _ in range(20):
            trades_db.insert(0, generate_random_trade())
        save_trades()
    
    for t in trades_db:
        if t.status == "PENDING":
            asyncio.create_task(resolve_pending_trade(t.id))
            
    asyncio.create_task(event_generator())

@app.websocket("/ws/trades")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    clients.append(websocket)
    try:
        # Send initial state
        await websocket.send_json({"type": "INIT", "data": [t.dict() for t in trades_db]})
        await websocket.send_json({"type": "CHAOS_UPDATED", "data": chaos_config.dict()})
        while True:
            data = await websocket.receive_text()
            message = json.loads(data)
            msg_type = message.get("type")
            
            if msg_type == "UPDATE_CHAOS":
                chaos_config.enabled = message["data"].get("enabled", chaos_config.enabled)
                chaos_config.interval = message["data"].get("interval", chaos_config.interval)
                await broadcast({"type": "CHAOS_UPDATED", "data": chaos_config.dict()})
                
            elif msg_type == "ADD_TRADE":
                new_trade = Trade(**message["data"])
                
                # Random failure, partial fill, or pending logic
                rand_val = random.random()
                if rand_val < 0.2:
                    new_trade.status = "FAILED"
                    notification_msg = f"Order for {new_trade.symbol} failed to execute."
                elif rand_val < 0.4:
                    new_trade.status = "PARTIAL"
                    original_qty = new_trade.quantity
                    new_trade.quantity = round(original_qty * random.uniform(0.1, 0.9), 4)
                    notification_msg = f"Order for {new_trade.symbol} partially filled ({new_trade.quantity} / {original_qty})."
                elif rand_val < 0.6:
                    new_trade.status = "PENDING"
                    notification_msg = f"Order for {new_trade.symbol} is pending execution on the exchange."
                else:
                    new_trade.status = "FILLED"
                    notification_msg = f"Order for {new_trade.symbol} fully executed."

                trades_db.insert(0, new_trade)
                if len(trades_db) > MAX_TRADES:
                    trades_db.pop()
                save_trades()
                
                await broadcast({"type": "NEW_TRADE", "data": new_trade.dict()})
                await websocket.send_json({"type": "NOTIFICATION", "data": {"message": notification_msg, "status": new_trade.status}})
                if new_trade.status == "PENDING":
                    asyncio.create_task(resolve_pending_trade(new_trade.id))

            elif msg_type == "CANCEL_TRADE":
                trade_id = message["data"].get("id")
                for t in trades_db:
                    if t.id == trade_id and t.status == "PENDING":
                        t.status = "CANCELLED"
                        save_trades()
                        await broadcast({"type": "TRADE_UPDATED", "data": t.dict()})
                        break
                        
    except WebSocketDisconnect:
        clients.remove(websocket)
