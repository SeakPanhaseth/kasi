"""
weather_service.py

Fetches live weather from Open-Meteo (free, no API key) so farmers can
judge harvest/delivery timing.

Open-Meteo needs latitude/longitude, not province names, so we keep a
small lookup dictionary mapping Cambodian provinces to coordinates.
"""

import requests

# A representative city/town coordinate per province (approximate).
PROVINCE_COORDS = {
    "Phnom Penh": (11.5564, 104.9282),
    "Battambang": (13.0957, 103.2022),
    "Siem Reap": (13.3633, 103.8564),
    "Kampong Cham": (11.9934, 105.4635),
    "Kampong Speu": (11.4547, 104.5205),
    "Kampong Thom": (12.7111, 104.8887),
    "Kandal": (11.2340, 104.9860),
    "Kratie": (12.4881, 106.0190),
    "Prey Veng": (11.4859, 105.3252),
    "Pursat": (12.5388, 103.9199),
    "Takeo": (10.9910, 104.7847),
    "Svay Rieng": (11.0877, 105.7994),
    "Banteay Meanchey": (13.7534, 102.9891),
}

# WMO weather codes -> plain-language descriptions (subset covering common cases)
WEATHER_CODES = {
    0: "Clear sky", 1: "Mainly clear", 2: "Partly cloudy", 3: "Overcast",
    45: "Fog", 48: "Depositing rime fog",
    51: "Light drizzle", 53: "Moderate drizzle", 55: "Dense drizzle",
    61: "Slight rain", 63: "Moderate rain", 65: "Heavy rain",
    80: "Rain showers", 81: "Moderate showers", 82: "Violent showers",
    95: "Thunderstorm", 96: "Thunderstorm with hail",
}


def get_weather(province: str) -> dict:
    """Returns a dict with temperature, humidity, wind speed, and a
    plain-language description for the given province."""
    if province not in PROVINCE_COORDS:
        raise ValueError(f"Unknown province: {province}")

    lat, lon = PROVINCE_COORDS[province]
    url = (
        "https://api.open-meteo.com/v1/forecast"
        f"?latitude={lat}&longitude={lon}"
        "&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code"
    )

    response = requests.get(url, timeout=10)
    response.raise_for_status()
    data = response.json()
    current = data["current"]

    code = current.get("weather_code", -1)
    return {
        "province": province,
        "temperature_c": current.get("temperature_2m"),
        "humidity_percent": current.get("relative_humidity_2m"),
        "wind_speed_kmh": current.get("wind_speed_10m"),
        "description": WEATHER_CODES.get(code, "Unknown"),
        "time": current.get("time"),
    }
