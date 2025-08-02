from fastapi import APIRouter, HTTPException, Depends
from typing import List, Optional
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_database
from app.schemas import StockQuote, StockData
from app.services.data_service import DataService
from app.auth import get_current_active_user
from app.models import User

router = APIRouter()


@router.get("/trending", response_model=List[StockQuote])
async def get_trending_stocks(
    limit: int = 10,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_database)
):
    """Get trending stocks with current quotes"""
    data_service = DataService()
    
    symbols = ["AAPL", "GOOGL", "MSFT", "TSLA", "AMZN", "META", "NVDA", "NFLX", "AMD", "INTC"]
    
    try:
        quotes = await data_service.get_multiple_quotes(symbols[:limit])
        return quotes
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch trending stocks: {str(e)}")


@router.get("/{symbol}/quote", response_model=StockQuote)
async def get_stock_quote(
    symbol: str,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_database)
):
    """Get current quote for a specific stock"""
    data_service = DataService()
    
    try:
        quote = await data_service.get_quote(symbol.upper())
        if not quote:
            raise HTTPException(status_code=404, detail=f"Stock {symbol} not found")
        return quote
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch quote: {str(e)}")


@router.get("/{symbol}/data", response_model=List[StockData])
async def get_stock_data(
    symbol: str,
    timeframe: str = "1d",
    limit: int = 100,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_database)
):
    """Get historical data for a specific stock"""
    data_service = DataService()
    
    try:
        data = await data_service.get_historical_data(symbol.upper(), timeframe, limit)
        return data
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch historical data: {str(e)}")


@router.get("/search/{query}")
async def search_stocks(
    query: str,
    limit: int = 10,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_database)
):
    """Search for stocks by symbol or name"""
    data_service = DataService()
    
    try:
        results = await data_service.search_stocks(query, limit)
        return results
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to search stocks: {str(e)}")
