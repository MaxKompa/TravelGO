
import os
from pathlib import Path
from math import radians, sin, cos, sqrt, atan2

import requests
from dotenv import load_dotenv


# Wczytanie klucza API z pliku .env
ENV_PATH = Path(__file__).resolve().parents[2] / ".env"
load_dotenv(ENV_PATH)

API_KEY = os.getenv("GOOGLE_MAPS_API_KEY")

GEOCODING_URL = "https://maps.googleapis.com/maps/api/geocode/json"
PLACES_NEARBY_URL = "https://places.googleapis.com/v1/places:searchNearby"
PLACES_TEXT_URL = "https://places.googleapis.com/v1/places:searchText"


def calculate_distance(lat1, lng1, lat2, lng2):
    """Oblicza odległość między dwoma punktami w kilometrach."""
    earth_radius = 6371

    lat1 = radians(lat1)
    lng1 = radians(lng1)
    lat2 = radians(lat2)
    lng2 = radians(lng2)

    dlat = lat2 - lat1
    dlng = lng2 - lng1

    a = (
        sin(dlat / 2) ** 2
        + cos(lat1) * cos(lat2) * sin(dlng / 2) ** 2
    )

    c = 2 * atan2(sqrt(a), sqrt(1 - a))

    return earth_radius * c


def get_city_center(city):
    """Pobiera współrzędne centrum miasta."""
    if not API_KEY:
        raise ValueError("Brak GOOGLE_MAPS_API_KEY w pliku .env")

    response = requests.get(
        GEOCODING_URL,
        params={
            "address": city,
            "key": API_KEY
        },
        timeout=15
    )

    response.raise_for_status()
    data = response.json()

    if data.get("status") != "OK" or not data.get("results"):
        raise ValueError("Nie znaleziono miasta")

    result = data["results"][0]
    location = result["geometry"]["location"]

    return {
        "lat": location["lat"],
        "lng": location["lng"],
        "viewport": result["geometry"].get("viewport")
    }


def recommend_hotels(city, search_mode="near_center"):
    """Wyszukuje hotele w pobliżu centrum lub w całym mieście."""

    center = get_city_center(city)

    headers = {
        "Content-Type": "application/json",
        "X-Goog-Api-Key": API_KEY,
        "X-Goog-FieldMask": (
            "places.id,"
            "places.displayName,"
            "places.formattedAddress,"
            "places.location,"
            "places.googleMapsUri"
        )
    }

    if search_mode == "near_center":
        # Wyszukiwanie hoteli w promieniu 10 km od centrum
        body = {
            "includedTypes": ["hotel", "lodging"],
            "maxResultCount": 20,
            "rankPreference": "DISTANCE",
            "locationRestriction": {
                "circle": {
                    "center": {
                        "latitude": center["lat"],
                        "longitude": center["lng"]
                    },
                    "radius": 10000
                }
            }
        }

        response = requests.post(
            PLACES_NEARBY_URL,
            headers=headers,
            json=body,
            timeout=20
        )

    elif search_mode == "whole_city":
        # Wyszukiwanie hoteli na terenie całego miasta
        body = {
            "textQuery": f"hotels in {city}",
            "maxResultCount": 20
        }

        viewport = center.get("viewport")

        if viewport:
            body["locationBias"] = {
                "rectangle": {
                    "low": {
                        "latitude": viewport["southwest"]["lat"],
                        "longitude": viewport["southwest"]["lng"]
                    },
                    "high": {
                        "latitude": viewport["northeast"]["lat"],
                        "longitude": viewport["northeast"]["lng"]
                    }
                }
            }

        response = requests.post(
            PLACES_TEXT_URL,
            headers=headers,
            json=body,
            timeout=20
        )

    else:
        raise ValueError(
            "search_mode musi być near_center lub whole_city"
        )

    response.raise_for_status()
    data = response.json()

    hotels = []

    for place in data.get("places", []):
        location = place.get("location")

        if not location:
            continue

        lat = location["latitude"]
        lng = location["longitude"]

        distance = calculate_distance(
            center["lat"],
            center["lng"],
            lat,
            lng
        )

        hotels.append({
            "id": place.get("id"),
            "name": place.get("displayName", {}).get("text"),
            "address": place.get("formattedAddress"),
            "lat": lat,
            "lng": lng,
            "distance_km": round(distance, 2),
            "google_maps_url": place.get("googleMapsUri")
        })

    hotels.sort(key=lambda hotel: hotel["distance_km"])

    return {
        "city": city,
        "search_mode": search_mode,
        "hotels": hotels
    }
