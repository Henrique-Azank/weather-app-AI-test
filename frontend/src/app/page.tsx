'use client';

import { useState } from 'react';
import styles from './page.module.css';

interface WeatherData {
  city: string;
  latitude: number;
  longitude: number;
  temperature: number;
  humidity: number;
  wind_speed: number;
  precipitation: number;
  weather_code: number;
  weather_description: string;
  timezone: string;
}

export default function Home() {
  const [city, setCity] = useState('');
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!city.trim()) {
      setError('Por favor, digite o nome de uma cidade');
      return;
    }

    setLoading(true);
    setError('');
    setWeather(null);

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
      const response = await fetch(`${apiUrl}/weather?city=${encodeURIComponent(city)}`);
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Erro ao buscar dados do clima');
      }

      const data = await response.json();
      setWeather(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao buscar dados do clima');
    } finally {
      setLoading(false);
    }
  };

  const getWeatherIcon = (code: number) => {
    if (code === 0) return '☀️';
    if (code >= 1 && code <= 3) return '⛅';
    if (code >= 45 && code <= 48) return '🌫️';
    if (code >= 51 && code <= 55) return '🌦️';
    if (code >= 61 && code <= 65) return '🌧️';
    if (code >= 71 && code <= 77) return '🌨️';
    if (code >= 80 && code <= 82) return '🌧️';
    if (code >= 85 && code <= 86) return '🌨️';
    if (code >= 95) return '⛈️';
    return '🌤️';
  };

  const getRecommendation = (weather: WeatherData) => {
    const recommendations = [];
    
    if (weather.temperature > 32) {
      recommendations.push('🌡️ Temperatura elevada - atenção à irrigação');
    } else if (weather.temperature < 10) {
      recommendations.push('❄️ Temperatura baixa - risco de geada');
    }
    
    if (weather.precipitation > 10) {
      recommendations.push('💧 Alta precipitação - evite aplicação de defensivos');
    } else if (weather.precipitation === 0 && weather.humidity < 40) {
      recommendations.push('🌵 Baixa umidade - considere irrigação');
    }
    
    if (weather.wind_speed > 30) {
      recommendations.push('💨 Ventos fortes - evite pulverizações');
    }
    
    if (recommendations.length === 0) {
      recommendations.push('✅ Condições favoráveis para atividades agrícolas');
    }
    
    return recommendations;
  };

  return (
    <main className={styles.main}>
      <div className={styles.container}>
        <h1 className={styles.title}>
          🌾 Monitor Climático para Canavial
        </h1>
        <p className={styles.subtitle}>
          Consulte o clima atual para otimizar o manejo da sua lavoura
        </p>

        <form onSubmit={handleSubmit} className={styles.form}>
          <input
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="Digite o nome da cidade..."
            className={styles.input}
            disabled={loading}
          />
          <button 
            type="submit" 
            className={styles.button}
            disabled={loading}
          >
            {loading ? 'Buscando...' : 'Consultar Clima'}
          </button>
        </form>

        {error && (
          <div className={styles.error}>
            ⚠️ {error}
          </div>
        )}

        {weather && (
          <div className={styles.weatherCard}>
            <div className={styles.weatherHeader}>
              <h2>{weather.city}</h2>
              <div className={styles.weatherIcon}>
                {getWeatherIcon(weather.weather_code)}
              </div>
            </div>
            
            <p className={styles.weatherDescription}>
              {weather.weather_description}
            </p>

            <div className={styles.weatherGrid}>
              <div className={styles.weatherItem}>
                <span className={styles.label}>Temperatura</span>
                <span className={styles.value}>{weather.temperature}°C</span>
              </div>
              
              <div className={styles.weatherItem}>
                <span className={styles.label}>Umidade</span>
                <span className={styles.value}>{weather.humidity}%</span>
              </div>
              
              <div className={styles.weatherItem}>
                <span className={styles.label}>Vento</span>
                <span className={styles.value}>{weather.wind_speed} km/h</span>
              </div>
              
              <div className={styles.weatherItem}>
                <span className={styles.label}>Precipitação</span>
                <span className={styles.value}>{weather.precipitation} mm</span>
              </div>
            </div>

            <div className={styles.recommendations}>
              <h3>Recomendações para o Canavial</h3>
              {getRecommendation(weather).map((rec, index) => (
                <p key={index} className={styles.recommendation}>{rec}</p>
              ))}
            </div>

            <div className={styles.coordinates}>
              <small>
                📍 Lat: {weather.latitude.toFixed(4)}, Long: {weather.longitude.toFixed(4)}
              </small>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
