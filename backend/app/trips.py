
from pydantic import BaseModel
from sqlalchemy import text

from .database import SessionLocal


class TripCreate(BaseModel):
    name: str


class TripUpdate(BaseModel):
    name: str


def create_trip(data: TripCreate):
    db = SessionLocal()

    try:
        result = db.execute(
            text("""
                INSERT INTO trips (name)
                VALUES (:name)
            """),
            {"name": data.name}
        )

        db.commit()

        return {
            "id": result.lastrowid,
            "name": data.name,
            "places": [],
            "routes": []
        }

    finally:
        db.close()


def get_trips():
    db = SessionLocal()

    try:
        result = db.execute(
            text("""
                SELECT id, name
                FROM trips
            """)
        )

        return [
            {
                "id": row.id,
                "name": row.name,
                "places": [],
                "routes": []
            }
            for row in result
        ]

    finally:
        db.close()


def get_trip(trip_id: int):
    db = SessionLocal()

    try:
        result = db.execute(
            text("""
                SELECT id, name
                FROM trips
                WHERE id = :trip_id
            """),
            {"trip_id": trip_id}
        )

        row = result.fetchone()

        if not row:
            return {
                "error": "Trip not found"
            }

        return {
            "id": row.id,
            "name": row.name,
            "places": [],
            "routes": []
        }

    finally:
        db.close()


def update_trip(trip_id: int, data: TripUpdate):
    db = SessionLocal()

    try:
        result = db.execute(
            text("""
                UPDATE trips
                SET name = :name
                WHERE id = :trip_id
            """),
            {
                "name": data.name,
                "trip_id": trip_id
            }
        )

        db.commit()

        if result.rowcount == 0:
            return {
                "error": "Trip not found"
            }

        return get_trip(trip_id)

    finally:
        db.close()
