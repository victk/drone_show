from datetime import datetime, timedelta

from sqlalchemy import DateTime, ForeignKey, Integer, String, Text, text
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column, relationship


class Base(DeclarativeBase):
    pass


class Visitor(Base):
    __tablename__ = "visitors"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    name: Mapped[str] = mapped_column(String(120), nullable=False, unique=True)

    bookings: Mapped[list["Booking"]] = relationship(back_populates="visitor")


class Stand(Base):
    __tablename__ = "stands"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    name: Mapped[str] = mapped_column(String(120), nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False, default="")

    slots: Mapped[list["Slot"]] = relationship(back_populates="stand")


class Slot(Base):
    __tablename__ = "slots"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    stand_id: Mapped[int] = mapped_column(ForeignKey("stands.id"), nullable=False)
    start_at: Mapped[datetime] = mapped_column(DateTime, nullable=False)
    end_at: Mapped[datetime] = mapped_column(DateTime, nullable=False)

    stand: Mapped["Stand"] = relationship(back_populates="slots")
    bookings: Mapped[list["Booking"]] = relationship(back_populates="slot")


class Booking(Base):
    __tablename__ = "bookings"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    visitor_id: Mapped[int] = mapped_column(ForeignKey("visitors.id"), nullable=False)
    stand_id: Mapped[int] = mapped_column(ForeignKey("stands.id"), nullable=False)
    slot_id: Mapped[int] = mapped_column(ForeignKey("slots.id"), nullable=False)
    status: Mapped[str] = mapped_column(String(40), nullable=False, default="confirmed")

    visitor: Mapped["Visitor"] = relationship(back_populates="bookings")
    slot: Mapped["Slot"] = relationship(back_populates="bookings")


def init_db(engine) -> None:
    Base.metadata.create_all(bind=engine)


def migrate_db(engine) -> None:
    with engine.begin() as connection:
        connection.execute(text("ALTER TABLE visitors DROP COLUMN IF EXISTS contact"))
        connection.execute(
            text("CREATE UNIQUE INDEX IF NOT EXISTS visitors_name_key ON visitors (name)")
        )


def seed_db(db: Session) -> None:
    if db.query(Stand).count() > 0:
        return

    stands = [
        Stand(name="Stand A", description="Main demo"),
        Stand(name="Stand B", description="Control technologies"),
    ]
    db.add_all(stands)
    db.flush()

    now = datetime.utcnow().replace(minute=0, second=0, microsecond=0)
    slots = []
    for stand in stands:
        for i in range(4):
            start = now + timedelta(hours=i + 1)
            end = start + timedelta(minutes=30)
            slots.append(Slot(stand_id=stand.id, start_at=start, end_at=end))

    db.add_all(slots)
    db.commit()
