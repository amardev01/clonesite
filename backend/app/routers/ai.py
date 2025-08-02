from fastapi import APIRouter, HTTPException, Depends
from typing import List
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_database
from app.models import User, AIPreference
from app.schemas import AIAnalysisRequest, AIAnalysisResponse, AIPreferenceCreate, AIPreference as AIPreferenceSchema
from app.services.ai_service import AIService
from app.auth import get_current_active_user

router = APIRouter()


@router.post("/analyze", response_model=AIAnalysisResponse)
async def analyze_stock(
    request: AIAnalysisRequest,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_database)
):
    """Get AI analysis for a stock"""
    ai_service = AIService()
    
    try:
        analysis = await ai_service.analyze_stock(
            symbol=request.symbol,
            analysis_type=request.analysis_type,
            timeframe=request.timeframe,
            custom_prompt=request.custom_prompt
        )
        return analysis
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"AI analysis failed: {str(e)}")


@router.get("/insights/{symbol}")
async def get_stock_insights(
    symbol: str,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_database)
):
    """Get AI-powered insights for a stock"""
    ai_service = AIService()
    
    try:
        insights = await ai_service.get_stock_insights(symbol.upper())
        return insights
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get insights: {str(e)}")


@router.post("/chat")
async def ai_chat(
    message: str,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_database)
):
    """Chat with AI assistant about markets"""
    ai_service = AIService()
    
    try:
        response = await ai_service.chat_with_ai(message)
        return {"response": response}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"AI chat failed: {str(e)}")


@router.get("/preferences", response_model=AIPreferenceSchema)
async def get_ai_preferences(
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_database)
):
    """Get user's AI preferences"""
    from sqlalchemy import select
    
    result = await db.execute(
        select(AIPreference).where(AIPreference.user_id == current_user.id)
    )
    preferences = result.scalar_one_or_none()
    
    if not preferences:
        preferences = AIPreference(
            user_id=current_user.id,
            analysis_types=["technical", "sentiment"],
            notification_settings={"enabled": True, "frequency": "daily"},
            ai_features_enabled=True
        )
        db.add(preferences)
        await db.commit()
        await db.refresh(preferences)
    
    return preferences


@router.put("/preferences", response_model=AIPreferenceSchema)
async def update_ai_preferences(
    preferences_update: AIPreferenceCreate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_database)
):
    """Update user's AI preferences"""
    from sqlalchemy import select
    
    result = await db.execute(
        select(AIPreference).where(AIPreference.user_id == current_user.id)
    )
    preferences = result.scalar_one_or_none()
    
    if not preferences:
        preferences = AIPreference(user_id=current_user.id)
        db.add(preferences)
    
    preferences.analysis_types = preferences_update.analysis_types
    preferences.notification_settings = preferences_update.notification_settings
    preferences.ai_features_enabled = preferences_update.ai_features_enabled
    
    await db.commit()
    await db.refresh(preferences)
    return preferences
