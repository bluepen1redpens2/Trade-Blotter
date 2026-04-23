from pydantic import BaseModel, Field
from typing import Literal
from datetime import datetime
import uuid

class Trade(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    timestamp: str = Field(default_factory=lambda: datetime.utcnow().isoformat() + "Z")
    symbol: Literal["AAPL", "NVDA", "TSLA", "MSFT", "BTC", "GOOGL", "AMZN", "META", "NFLX", "ETH"]
    side: Literal["BUY", "SELL"]
    quantity: float = Field(gt=0, le=1000000)
    price: float
    status: Literal["FILLED", "PENDING", "CANCELLED", "FAILED", "PARTIAL"] = "FILLED"

class TradeCreate(BaseModel):
    symbol: Literal["AAPL", "NVDA", "TSLA", "MSFT", "BTC", "GOOGL", "AMZN", "META", "NFLX", "ETH"]
    side: Literal["BUY", "SELL"]
    quantity: float = Field(gt=0, le=1000000)
    price: float

class ChaosConfig(BaseModel):
    enabled: bool = True
    interval: float = 2.0 # seconds
