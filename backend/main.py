from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import httpx
from typing import Optional
import logging

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(title="Weather API", description="API para consulta de clima atual")

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class WeatherResponse(BaseModel):
    city: str
    latitude: float
    longitude: float
    temperature: float
    humidity: float
    wind_speed: float
    precipitation: float
    weather_code: int
    weather_description: str
    timezone: str


class ErrorResponse(BaseModel):
    error: str
    detail: Optional[str] = None


# Weather code descriptions (WMO Weather interpretation codes)
WEATHER_CODES = {
    0: "Céu limpo",
    1: "Principalmente limpo",
    2: "Parcialmente nublado",
    3: "Nublado",
    45: "Neblina",
    48: "Neblina com geada",
    51: "Garoa leve",
    53: "Garoa moderada",
    55: "Garoa intensa",
    61: "Chuva leve",
    63: "Chuva moderada",
    65: "Chuva intensa",
    71: "Neve leve",
    73: "Neve moderada",
    75: "Neve intensa",
    77: "Granizo",
    80: "Pancadas de chuva leves",
    81: "Pancadas de chuva moderadas",
    82: "Pancadas de chuva intensas",
    85: "Pancadas de neve leves",
    86: "Pancadas de neve intensas",
    95: "Tempestade",
    96: "Tempestade com granizo leve",
    99: "Tempestade com granizo intenso",
}


async def get_coordinates(city_name: str) -> tuple[float, float, str]:
    """
    Get coordinates for a city using Open-Meteo Geocoding API
    """
    url = "https://geocoding-api.open-meteo.com/v1/search"
    params = {
        "name": city_name,
        "count": 1,
        "language": "pt",
        "format": "json"
    }
    
    async with httpx.AsyncClient() as client:
        try:
            response = await client.get(url, params=params)
            response.raise_for_status()
            data = response.json()
            
            if not data.get("results"):
                raise HTTPException(
                    status_code=404,
                    detail=f"Cidade '{city_name}' não encontrada"
                )
            
            result = data["results"][0]
            return (
                result["latitude"],
                result["longitude"],
                result.get("name", city_name)
            )
        except httpx.HTTPError as e:
            logger.error(f"Error fetching coordinates: {e}")
            raise HTTPException(
                status_code=500,
                detail="Erro ao buscar coordenadas da cidade"
            )


async def get_weather_data(latitude: float, longitude: float) -> dict:
    """
    Get current weather data from Open-Meteo API
    """
    url = "https://api.open-meteo.com/v1/forecast"
    params = {
        "latitude": latitude,
        "longitude": longitude,
        "current": "temperature_2m,relative_humidity_2m,precipitation,weather_code,wind_speed_10m",
        "timezone": "America/Sao_Paulo"
    }
    
    async with httpx.AsyncClient() as client:
        try:
            response = await client.get(url, params=params)
            response.raise_for_status()
            return response.json()
        except httpx.HTTPError as e:
            logger.error(f"Error fetching weather data: {e}")
            raise HTTPException(
                status_code=500,
                detail="Erro ao buscar dados climáticos"
            )


@app.get("/")
async def root():
    return {
        "message": "Weather API - Use /weather?city=<nome_da_cidade> para consultar o clima"
    }


@app.get("/health")
async def health_check():
    return {"status": "healthy"}


@app.get("/weather", response_model=WeatherResponse)
async def get_weather(city: str):
    """
    Get current weather information for a city
    
    Args:
        city: Name of the city to get weather information
        
    Returns:
        WeatherResponse with current weather data
    """
    if not city or len(city.strip()) == 0:
        raise HTTPException(
            status_code=400,
            detail="Nome da cidade é obrigatório"
        )
    
    # Get coordinates for the city
    latitude, longitude, city_name = await get_coordinates(city)
    
    # Get weather data
    weather_data = await get_weather_data(latitude, longitude)
    
    current = weather_data.get("current", {})
    weather_code = current.get("weather_code", 0)
    
    return WeatherResponse(
        city=city_name,
        latitude=latitude,
        longitude=longitude,
        temperature=current.get("temperature_2m", 0),
        humidity=current.get("relative_humidity_2m", 0),
        wind_speed=current.get("wind_speed_10m", 0),
        precipitation=current.get("precipitation", 0),
        weather_code=weather_code,
        weather_description=WEATHER_CODES.get(weather_code, "Desconhecido"),
        timezone=weather_data.get("timezone", "America/Sao_Paulo")
    )


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
