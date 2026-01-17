from contextlib import asynccontextmanager
from pathlib import Path
import sys

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

# Allow running this file directly (adds project root to sys.path)
if __name__ == "__main__" or __package__ is None:
    sys.path.append(str(Path(__file__).resolve().parents[1]))

from app.api.routes import router as api_router
from app.db.models import init_db, migrate_db, seed_db
from app.db.session import SessionLocal, engine


@asynccontextmanager
async def lifespan(_: FastAPI):
    init_db(engine)
    migrate_db(engine)
    with SessionLocal() as db:
        seed_db(db)
    yield


app = FastAPI(title="Drone Show API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router)

if __name__ == "__main__":
    import uvicorn

    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=False)
