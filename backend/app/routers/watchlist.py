from fastapi import APIRouter, HTTPException, Depends
from typing import List
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, delete

from app.database import get_database
from app.models import User, Watchlist
from app.schemas import WatchlistCreate, Watchlist as WatchlistSchema
from app.auth import get_current_active_user

router = APIRouter()


@router.get("/", response_model=List[WatchlistSchema])
async def get_user_watchlist(
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_database)
):
    """Get user's watchlist"""
    result = await db.execute(
        select(Watchlist).where(Watchlist.user_id == current_user.id)
    )
    watchlist = result.scalars().all()
    return watchlist


@router.post("/", response_model=WatchlistSchema)
async def add_to_watchlist(
    watchlist_item: WatchlistCreate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_database)
):
    """Add stock to user's watchlist"""
    result = await db.execute(
        select(Watchlist).where(
            Watchlist.user_id == current_user.id,
            Watchlist.symbol == watchlist_item.symbol.upper()
        )
    )
    if result.scalar_one_or_none():
        raise HTTPException(
            status_code=400,
            detail="Stock already in watchlist"
        )
    
    db_watchlist = Watchlist(
        user_id=current_user.id,
        symbol=watchlist_item.symbol.upper(),
        name=watchlist_item.name,
        notes=watchlist_item.notes
    )
    db.add(db_watchlist)
    await db.commit()
    await db.refresh(db_watchlist)
    return db_watchlist


@router.delete("/{symbol}")
async def remove_from_watchlist(
    symbol: str,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_database)
):
    """Remove stock from user's watchlist"""
    result = await db.execute(
        delete(Watchlist).where(
            Watchlist.user_id == current_user.id,
            Watchlist.symbol == symbol.upper()
        )
    )
    
    if result.rowcount == 0:
        raise HTTPException(
            status_code=404,
            detail="Stock not found in watchlist"
        )
    
    await db.commit()
    return {"message": f"Removed {symbol} from watchlist"}


@router.put("/{symbol}", response_model=WatchlistSchema)
async def update_watchlist_item(
    symbol: str,
    watchlist_update: WatchlistCreate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_database)
):
    """Update watchlist item notes"""
    result = await db.execute(
        select(Watchlist).where(
            Watchlist.user_id == current_user.id,
            Watchlist.symbol == symbol.upper()
        )
    )
    watchlist_item = result.scalar_one_or_none()
    
    if not watchlist_item:
        raise HTTPException(
            status_code=404,
            detail="Stock not found in watchlist"
        )
    
    watchlist_item.name = watchlist_update.name
    watchlist_item.notes = watchlist_update.notes
    
    await db.commit()
    await db.refresh(watchlist_item)
    return watchlist_item
