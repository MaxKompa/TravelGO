
from fastapi import FastAPI

from .models import TranslationRequest, BudgetRequest
from .translator import translate, get_languages
from .budget import calculate_budget
from .hotels import recommend_hotels
from .trips import (
    TripCreate,
    TripUpdate,
    create_trip,
    get_trips,
    get_trip,
    update_trip
)

app = FastAPI(
    title="TravelGO Backend",
    description="Backend aplikacji mobilnej TravelGO do planowania podróży.",
    version="1.0.0"
)
@app.get(
    "/health",
    summary="Sprawdzenie stanu aplikacji",
    description="Sprawdza, czy backend działa poprawnie."
)
def health():
    return {
        "status": "OK"
    }

@app.get(
    "/languages",
    summary="Lista obsługiwanych języków",
    description="Zwraca listę wszystkich języków obsługiwanych przez tłumacza."
)
def languages():
    return get_languages()


@app.post(
    "/translate",
    summary="Tłumaczenie tekstu",
    description="Tłumaczy tekst pomiędzy wybranymi językami."
)
def translate_text(request: TranslationRequest):
    return translate(
        request.text,
        request.source,
        request.target
    )


@app.post(
    "/budget",
    summary="Kalkulator budżetu podróży",
    description="Oblicza całkowity koszt podróży na podstawie danych użytkownika."
)
def budget(request: BudgetRequest):
    return calculate_budget(request)


@app.post(
    "/trips",
    summary="Utworzenie podróży",
    description="Tworzy nową podróż."
)
def create_new_trip(request: TripCreate):
    return create_trip(request)


@app.get(
    "/trips",
    summary="Lista podróży",
    description="Zwraca wszystkie zapisane podróże."
)
def trips_list():
    return get_trips()


@app.get(
    "/trips/{trip_id}",
    summary="Szczegóły podróży",
    description="Zwraca szczegóły wybranej podróży."
)
def trip_details(trip_id: int):
    return get_trip(trip_id)


@app.put(
    "/trips/{trip_id}",
    summary="Edycja podróży",
    description="Zmienia nazwę podróży."
)
def update_trip_endpoint(
    trip_id: int,
    data: TripUpdate
):
    return update_trip(trip_id, data)

@app.get("/hotels/recommendations")
def hotels_recommendations(
    city: str,
    search_mode: str = "near_center"
):
    return recommend_hotels(city, search_mode)