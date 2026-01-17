from sqlalchemy.orm import Session

from app.db.models import Booking, Slot, Stand, Visitor


def create_booking(db: Session, visitor_id: int, stand_id: int, slot_id: int) -> Booking:
    visitor = db.get(Visitor, visitor_id)
    stand = db.get(Stand, stand_id)
    slot = db.get(Slot, slot_id)

    if not visitor or not stand or not slot:
        raise ValueError("not_found")
    if slot.stand_id != stand_id:
        raise ValueError("slot_stand_mismatch")

    booking = Booking(
        visitor_id=visitor_id,
        stand_id=stand_id,
        slot_id=slot_id,
        status="confirmed",
    )
    db.add(booking)
    db.commit()
    db.refresh(booking)
    return booking
