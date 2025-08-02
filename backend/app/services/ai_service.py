import openai
import os
from typing import List, Dict, Any
from datetime import datetime
from dotenv import load_dotenv

from app.schemas import AIAnalysisResponse

load_dotenv()


class AIService:
    def __init__(self):
        self.client = openai.OpenAI(api_key=os.getenv("OPENAI_API_KEY"))
        
    async def analyze_stock(
        self, 
        symbol: str, 
        analysis_type: str, 
        timeframe: str = "1d",
        custom_prompt: str = None
    ) -> AIAnalysisResponse:
        """Perform AI analysis on a stock"""
        
        prompts = {
            "technical": f"Provide a technical analysis for {symbol} stock. Include key indicators, support/resistance levels, and trend analysis.",
            "sentiment": f"Analyze the market sentiment for {symbol} stock based on recent news and market conditions.",
            "fundamental": f"Provide a fundamental analysis for {symbol} stock including financial health and growth prospects.",
            "prediction": f"Provide a price prediction and trend forecast for {symbol} stock for the next {timeframe}."
        }
        
        base_prompt = custom_prompt or prompts.get(analysis_type, prompts["technical"])
        
        try:
            response = await self._call_openai(base_prompt)
            
            insights = response
            recommendations = self._generate_recommendations(analysis_type, insights)
            confidence_score = self._calculate_confidence_score(analysis_type)
            
            return AIAnalysisResponse(
                symbol=symbol,
                analysis_type=analysis_type,
                insights=insights,
                confidence_score=confidence_score,
                recommendations=recommendations,
                timestamp=datetime.now()
            )
            
        except Exception as e:
            return self._get_fallback_analysis(symbol, analysis_type)
    
    async def get_stock_insights(self, symbol: str) -> Dict[str, Any]:
        """Get general AI insights for a stock"""
        prompt = f"Provide key insights and market outlook for {symbol} stock in a concise format."
        
        try:
            insights = await self._call_openai(prompt)
            return {
                "symbol": symbol,
                "insights": insights,
                "generated_at": datetime.now().isoformat()
            }
        except Exception as e:
            return {
                "symbol": symbol,
                "insights": f"AI insights temporarily unavailable for {symbol}. Please try again later.",
                "generated_at": datetime.now().isoformat(),
                "error": str(e)
            }
    
    async def chat_with_ai(self, message: str) -> str:
        """Chat with AI about markets and trading"""
        system_prompt = """You are a knowledgeable financial advisor and trading expert. 
        Provide helpful, accurate information about stocks, markets, and trading strategies. 
        Keep responses concise and actionable. Always include appropriate disclaimers about 
        investment risks."""
        
        try:
            response = await self._call_openai(message, system_prompt)
            return response
        except Exception as e:
            return "I'm sorry, I'm having trouble processing your request right now. Please try again later."
    
    async def _call_openai(self, prompt: str, system_prompt: str = None) -> str:
        """Make API call to OpenAI"""
        messages = []
        
        if system_prompt:
            messages.append({"role": "system", "content": system_prompt})
        
        messages.append({"role": "user", "content": prompt})
        
        response = self.client.chat.completions.create(
            model="gpt-3.5-turbo",
            messages=messages,
            max_tokens=500,
            temperature=0.7
        )
        
        return response.choices[0].message.content.strip()
    
    def _generate_recommendations(self, analysis_type: str, insights: str) -> List[str]:
        """Generate recommendations based on analysis"""
        base_recommendations = {
            "technical": [
                "Monitor key support and resistance levels",
                "Watch for volume confirmation on breakouts",
                "Consider risk management with stop-losses"
            ],
            "sentiment": [
                "Stay updated on relevant news and events",
                "Monitor social media sentiment trends",
                "Consider market timing based on sentiment shifts"
            ],
            "fundamental": [
                "Review quarterly earnings reports",
                "Monitor industry trends and competition",
                "Assess long-term growth potential"
            ],
            "prediction": [
                "Use multiple timeframes for confirmation",
                "Consider market volatility in position sizing",
                "Set realistic profit targets and stop losses"
            ]
        }
        
        return base_recommendations.get(analysis_type, base_recommendations["technical"])
    
    def _calculate_confidence_score(self, analysis_type: str) -> float:
        """Calculate confidence score for analysis"""
        confidence_map = {
            "technical": 0.75,
            "sentiment": 0.65,
            "fundamental": 0.80,
            "prediction": 0.60
        }
        
        return confidence_map.get(analysis_type, 0.70)
    
    def _get_fallback_analysis(self, symbol: str, analysis_type: str) -> AIAnalysisResponse:
        """Provide fallback analysis when AI is unavailable"""
        fallback_insights = {
            "technical": f"Technical analysis for {symbol} is currently unavailable. Please check key indicators manually.",
            "sentiment": f"Sentiment analysis for {symbol} is currently unavailable. Monitor news and social media.",
            "fundamental": f"Fundamental analysis for {symbol} is currently unavailable. Review financial statements.",
            "prediction": f"Price prediction for {symbol} is currently unavailable. Use multiple analysis methods."
        }
        
        return AIAnalysisResponse(
            symbol=symbol,
            analysis_type=analysis_type,
            insights=fallback_insights.get(analysis_type, "Analysis temporarily unavailable."),
            confidence_score=0.0,
            recommendations=["AI analysis temporarily unavailable", "Please try again later"],
            timestamp=datetime.now()
        )
