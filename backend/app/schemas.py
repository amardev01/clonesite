from pydantic import BaseModel, EmailStr
from typing import Optional, List, Dict, Any
from datetime import datetime


class UserBase(BaseModel):
    username: str
    email: EmailStr
    full_name: Optional[str] = None


class UserCreate(UserBase):
    password: str


class UserUpdate(BaseModel):
    username: Optional[str] = None
    email: Optional[EmailStr] = None
    full_name: Optional[str] = None


class User(UserBase):
    id: int
    is_active: bool
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class Token(BaseModel):
    access_token: str
    token_type: str


class TokenData(BaseModel):
    username: Optional[str] = None


class WatchlistBase(BaseModel):
    symbol: str
    name: Optional[str] = None
    notes: Optional[str] = None


class WatchlistCreate(WatchlistBase):
    pass


class Watchlist(WatchlistBase):
    id: int
    user_id: int
    created_at: datetime

    class Config:
        from_attributes = True


class ChartConfigBase(BaseModel):
    name: str
    symbol: str
    timeframe: str
    chart_type: str
    indicators: Optional[Dict[str, Any]] = None
    drawing_tools: Optional[Dict[str, Any]] = None


class ChartConfigCreate(ChartConfigBase):
    pass


class ChartConfig(ChartConfigBase):
    id: int
    user_id: int
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class AIPreferenceBase(BaseModel):
    analysis_types: Optional[List[str]] = None
    notification_settings: Optional[Dict[str, Any]] = None
    ai_features_enabled: bool = True


class AIPreferenceCreate(AIPreferenceBase):
    pass


class AIPreference(AIPreferenceBase):
    id: int
    user_id: int
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class StockQuote(BaseModel):
    symbol: str
    price: float
    change: float
    change_percent: float
    volume: int
    high: float
    low: float
    open: float


class StockData(BaseModel):
    timestamp: str
    open_price: float
    high_price: float
    low_price: float
    close_price: float
    volume: int


class AIAnalysisRequest(BaseModel):
    symbol: str
    analysis_type: str
    timeframe: Optional[str] = "1d"
    custom_prompt: Optional[str] = None


class AIAnalysisResponse(BaseModel):
    symbol: str
    analysis_type: str
    insights: str
    confidence_score: float
    recommendations: List[str]
    timestamp: datetime
