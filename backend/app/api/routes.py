from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.db.models import Booking, Slot, Stand, Visitor
from app.db.session import SessionLocal
from app.services.booking import create_booking


router = APIRouter()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


class VisitorCreate(BaseModel):
    name: str = Field(min_length=1, max_length=120)


class VisitorOut(BaseModel):
    id: int
    name: str

    class Config:
        from_attributes = True


class StandOut(BaseModel):
    id: int
    name: str
    description: str

    class Config:
        from_attributes = True


class SlotOut(BaseModel):
    id: int
    stand_id: int
    start_at: datetime
    end_at: datetime

    class Config:
        from_attributes = True


class BookingCreate(BaseModel):
    visitor_id: int
    stand_id: int
    slot_id: int


class BookingOut(BaseModel):
    id: int
    visitor_id: int
    stand_id: int
    slot_id: int
    status: str

    class Config:
        from_attributes = True


class BookingDetailsOut(BaseModel):
    id: int
    stand_id: int
    stand_name: str
    slot_id: int
    start_at: datetime
    end_at: datetime
    status: str


@router.post("/visitors", response_model=VisitorOut, status_code=status.HTTP_201_CREATED)
def create_visitor(payload: VisitorCreate, db: Session = Depends(get_db)):
    name = payload.name.strip()
    if not name:
        raise HTTPException(status_code=400, detail="Name is required")
    existing = db.query(Visitor).filter(Visitor.name == name).first()
    if existing:
        raise HTTPException(status_code=409, detail="Visitor name already exists")
    visitor = Visitor(name=name)
    db.add(visitor)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=409, detail="Visitor name already exists")
    db.refresh(visitor)
    return visitor


@router.get("/visitors", response_model=list[VisitorOut])
def list_visitors(db: Session = Depends(get_db)):
    return db.query(Visitor).order_by(Visitor.name).all()


@router.get("/stands", response_model=list[StandOut])
def list_stands(db: Session = Depends(get_db)):
    return db.query(Stand).order_by(Stand.id).all()


@router.get("/stands/{stand_id}/slots", response_model=list[SlotOut])
def list_slots(stand_id: int, db: Session = Depends(get_db)):
    stand = db.get(Stand, stand_id)
    if not stand:
        raise HTTPException(status_code=404, detail="Stand not found")
    return db.query(Slot).filter(Slot.stand_id == stand_id).order_by(Slot.start_at).all()


@router.post("/bookings", response_model=BookingOut, status_code=status.HTTP_201_CREATED)
def create_booking_endpoint(payload: BookingCreate, db: Session = Depends(get_db)):
    try:
        booking = create_booking(db, payload.visitor_id, payload.stand_id, payload.slot_id)
    except ValueError as exc:
        if str(exc) == "slot_stand_mismatch":
            raise HTTPException(status_code=400, detail="Slot does not belong to stand")
        raise HTTPException(status_code=404, detail="Visitor/stand/slot not found")
    return booking


@router.get("/bookings/{booking_id}", response_model=BookingOut)
def get_booking(booking_id: int, db: Session = Depends(get_db)):
    booking = db.get(Booking, booking_id)
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")
    return booking


@router.get("/visitors/{visitor_id}/bookings", response_model=list[BookingDetailsOut])
def list_visitor_bookings(visitor_id: int, db: Session = Depends(get_db)):
    visitor = db.get(Visitor, visitor_id)
    if not visitor:
        raise HTTPException(status_code=404, detail="Visitor not found")
    rows = (
        db.query(Booking, Stand, Slot)
        .join(Stand, Booking.stand_id == Stand.id)
        .join(Slot, Booking.slot_id == Slot.id)
        .filter(Booking.visitor_id == visitor_id)
        .order_by(Slot.start_at)
        .all()
    )
    return [
        BookingDetailsOut(
            id=booking.id,
            stand_id=stand.id,
            stand_name=stand.name,
            slot_id=slot.id,
            start_at=slot.start_at,
            end_at=slot.end_at,
            status=booking.status,
        )
        for booking, stand, slot in rows
    ]
