import asyncio
import yfinance as yf
from typing import List, Optional, Dict, Any
from datetime import datetime, timedelta
import os
from dotenv import load_dotenv

from app.schemas import StockQuote, StockData

load_dotenv()


class DataService:
    def __init__(self):
        self.alpaca_api_key = os.getenv("ALPACA_API_KEY")
        
    async def get_quote(self, symbol: str) -> Optional[StockQuote]:
        """Get current quote for a stock with fallback logic"""
        try:
            return await self._get_quote_yfinance(symbol)
        except Exception as e:
            print(f"Failed to get quote for {symbol}: {e}")
            return self._get_mock_quote(symbol)
    
    async def get_multiple_quotes(self, symbols: List[str]) -> List[StockQuote]:
        """Get quotes for multiple stocks"""
        quotes = []
        for symbol in symbols:
            quote = await self.get_quote(symbol)
            if quote:
                quotes.append(quote)
        return quotes
    
    async def get_historical_data(self, symbol: str, timeframe: str, limit: int) -> List[StockData]:
        """Get historical data for a stock"""
        try:
            return await self._get_historical_yfinance(symbol, timeframe, limit)
        except Exception as e:
            print(f"Failed to get historical data for {symbol}: {e}")
            return self._get_mock_historical_data(symbol, limit)
    
    async def search_stocks(self, query: str, limit: int) -> List[Dict[str, Any]]:
        """Search for stocks by symbol or name"""
        mock_results = [
            {"symbol": "AAPL", "name": "Apple Inc.", "exchange": "NASDAQ"},
            {"symbol": "GOOGL", "name": "Alphabet Inc.", "exchange": "NASDAQ"},
            {"symbol": "MSFT", "name": "Microsoft Corporation", "exchange": "NASDAQ"},
            {"symbol": "TSLA", "name": "Tesla, Inc.", "exchange": "NASDAQ"},
            {"symbol": "AMZN", "name": "Amazon.com, Inc.", "exchange": "NASDAQ"},
        ]
        
        filtered = [r for r in mock_results if query.upper() in r["symbol"] or query.lower() in r["name"].lower()]
        return filtered[:limit]
    
    async def _get_quote_yfinance(self, symbol: str) -> StockQuote:
        """Get quote using yFinance"""
        ticker = yf.Ticker(symbol)
        info = ticker.info
        hist = ticker.history(period="2d")
        
        if hist.empty:
            raise Exception(f"No data found for {symbol}")
        
        current_price = hist['Close'].iloc[-1]
        previous_price = hist['Close'].iloc[-2] if len(hist) > 1 else current_price
        change = current_price - previous_price
        change_percent = (change / previous_price) * 100 if previous_price != 0 else 0
        
        return StockQuote(
            symbol=symbol,
            price=float(current_price),
            change=float(change),
            change_percent=float(change_percent),
            volume=int(hist['Volume'].iloc[-1]),
            high=float(hist['High'].iloc[-1]),
            low=float(hist['Low'].iloc[-1]),
            open=float(hist['Open'].iloc[-1])
        )
    
    async def _get_historical_yfinance(self, symbol: str, timeframe: str, limit: int) -> List[StockData]:
        """Get historical data using yFinance"""
        period_map = {
            "1m": "1d", "5m": "5d", "15m": "5d", "30m": "5d",
            "1h": "5d", "4h": "1mo", "1d": "1y", "1w": "2y", "1M": "5y"
        }
        
        interval_map = {
            "1m": "1m", "5m": "5m", "15m": "15m", "30m": "30m",
            "1h": "1h", "4h": "1h", "1d": "1d", "1w": "1wk", "1M": "1mo"
        }
        
        period = period_map.get(timeframe, "1y")
        interval = interval_map.get(timeframe, "1d")
        
        ticker = yf.Ticker(symbol)
        hist = ticker.history(period=period, interval=interval)
        
        if hist.empty:
            raise Exception(f"No historical data found for {symbol}")
        
        data = []
        for index, row in hist.tail(limit).iterrows():
            data.append(StockData(
                timestamp=index.isoformat(),
                open_price=float(row['Open']),
                high_price=float(row['High']),
                low_price=float(row['Low']),
                close_price=float(row['Close']),
                volume=int(row['Volume'])
            ))
        
        return data
    
    def _get_mock_quote(self, symbol: str) -> StockQuote:
        """Generate mock quote data"""
        import random
        base_price = 100 + random.random() * 200
        change = random.uniform(-10, 10)
        change_percent = (change / base_price) * 100
        
        return StockQuote(
            symbol=symbol,
            price=base_price,
            change=change,
            change_percent=change_percent,
            volume=random.randint(100000, 10000000),
            high=base_price + random.uniform(0, 10),
            low=base_price - random.uniform(0, 10),
            open=base_price + random.uniform(-5, 5)
        )
    
    def _get_mock_historical_data(self, symbol: str, limit: int) -> List[StockData]:
        """Generate mock historical data"""
        import random
        data = []
        base_price = 100 + random.random() * 200
        
        for i in range(limit):
            timestamp = datetime.now() - timedelta(days=limit - i)
            price_change = random.uniform(-5, 5)
            base_price += price_change
            
            open_price = base_price + random.uniform(-2, 2)
            high_price = max(open_price, base_price) + random.uniform(0, 3)
            low_price = min(open_price, base_price) - random.uniform(0, 3)
            
            data.append(StockData(
                timestamp=timestamp.isoformat(),
                open_price=open_price,
                high_price=high_price,
                low_price=low_price,
                close_price=base_price,
                volume=random.randint(100000, 5000000)
            ))
        
        return data
