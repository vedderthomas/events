from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload

from app.db import get_db
from app.models.news_item import NewsItem
from app.schemas.news_item import NewsItemOut

router = APIRouter(prefix="/api/news", tags=["news"])


@router.get("", response_model=list[NewsItemOut])
def list_news(
    db: Session = Depends(get_db),
    track_id: int | None = None,
    limit: int = 50,
):
    stmt = (
        select(NewsItem)
        .options(joinedload(NewsItem.track))
        .order_by(NewsItem.published_at.desc().nullslast())
        .limit(limit)
    )
    if track_id is not None:
        stmt = stmt.where(NewsItem.track_id == track_id)
    return list(db.scalars(stmt).unique().all())


@router.post("/refresh", status_code=200)
def refresh_news(db: Session = Depends(get_db)):
    from app.services.news_agent import refresh_news as do_refresh

    count = do_refresh(db)
    return {"fetched": count}
