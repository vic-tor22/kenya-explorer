
"use client";

import { useEffect, useState } from "react";
import type { SelectedPlace } from "./KenyaMap";

type WeatherData = {
  current: {
    temperature_2m: number;
    relative_humidity_2m: number;
    apparent_temperature: number;
    is_day: number;
    precipitation: number;
    weather_code: number;
    wind_speed_10m: number;
  };
  daily: {
    time: string[];
    weather_code: number[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
  };
};

type WeatherCardProps = {
  selectedPlace: SelectedPlace | null;
};

function getWeatherDescription(code: number) {
  if (code === 0) return "Clear sky";
  if ([1, 2].includes(code)) return "Mainly clear / partly cloudy";
  if (code === 3) return "Overcast";
  if ([45, 48].includes(code)) return "Foggy";
  if ([51, 53, 55].includes(code)) return "Drizzle";
  if ([56, 57].includes(code)) return "Freezing drizzle";
  if ([61, 63, 65].includes(code)) return "Rain";
  if ([66, 67].includes(code)) return "Freezing rain";
  if ([71, 73, 75, 77].includes(code)) return "Snow";
  if ([80, 81, 82].includes(code)) return "Rain showers";
  if ([85, 86].includes(code)) return "Snow showers";
  if ([95, 96, 99].includes(code)) return "Thunderstorm";

  return "Weather information unavailable";
}

function getWeatherIcon(code: number) {
  if (code === 0) return "☀️";
  if ([1, 2].includes(code)) return "🌤️";
  if (code === 3) return "☁️";
  if ([45, 48].includes(code)) return "🌫️";
  if ([51, 53, 55, 56, 57].includes(code)) return "🌦️";
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return "🌧️";
  if ([71, 73, 75, 77, 85, 86].includes(code)) return "❄️";
  if ([95, 96, 99].includes(code)) return "⛈️";

  return "🌍";
}

export default function WeatherCard({
  selectedPlace,
}: WeatherCardProps) {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!selectedPlace) {
      setWeather(null);
      setError("");
      return;
    }

    const controller = new AbortController();

    async function fetchWeather() {
      try {
        setLoading(true);
        setError("");
        setWeather(null);

        const params = new URLSearchParams({
          latitude: String(selectedPlace!.lat),
          longitude: String(selectedPlace!.lon),
          current:
            "temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m",
          daily:
            "weather_code,temperature_2m_max,temperature_2m_min",
          timezone: "auto",
          forecast_days: "3",
        });

        const response = await fetch(
          `https://api.open-meteo.com/v1/forecast?${params.toString()}`,
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error("Weather service is unavailable.");
        }

        const data: WeatherData = await response.json();

        setWeather(data);
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") {
          return;
        }

        setError("Unable to load weather information. Please try again.");
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchWeather();

    return () => controller.abort();
  }, [selectedPlace]);

  return (
    <section className="mt-12 rounded-3xl bg-white p-6 shadow-lg md:p-10">
      <div className="mb-8">
        <p className="text-sm font-bold uppercase tracking-widest text-green-700">
          Weather information
        </p>

        <h2 className="mt-2 text-2xl font-extrabold md:text-3xl">
          Destination Weather
        </h2>

        <p className="mt-2 text-gray-500">
          Check current weather conditions and the upcoming forecast.
        </p>
      </div>

      {!selectedPlace && (
        <div className="rounded-2xl bg-gray-50 p-8 text-center">
          <span className="text-5xl">🌤️</span>

          <p className="mt-4 font-semibold text-gray-700">
            Select a location to view its weather.
          </p>

          <p className="mt-2 text-sm text-gray-500">
            Search for a Kenyan destination in the map section above.
          </p>
        </div>
      )}

      {loading && (
        <div className="py-10 text-center text-gray-500">
          Loading weather information...
        </div>
      )}

      {error && (
        <div className="rounded-xl bg-red-50 p-5 text-center text-red-700">
          {error}
        </div>
      )}

      {weather && selectedPlace && (
        <>
          <div className="rounded-2xl bg-gradient-to-br from-green-800 to-green-950 p-7 text-white md:p-10">
            <div className="flex flex-wrap items-center justify-between gap-6">
              <div>
                <p className="text-sm text-green-100">
                  Current weather in
                </p>

                <h3 className="mt-2 text-2xl font-bold">
                  {selectedPlace.name}
                </h3>

                <p className="mt-1 text-sm text-green-100">
                  {selectedPlace.formatted}
                </p>

                <p className="mt-5 text-6xl font-extrabold">
                  {Math.round(weather.current.temperature_2m)}°C
                </p>

                <p className="mt-2 text-lg">
                  {getWeatherDescription(weather.current.weather_code)}
                </p>

                <p className="mt-2 text-sm text-green-100">
                  {weather.current.is_day ? "Daytime" : "Nighttime"}
                </p>
              </div>

              <div className="text-center">
                <span className="text-8xl">
                  {getWeatherIcon(weather.current.weather_code)}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl bg-gray-50 p-5">
              <p className="text-sm text-gray-500">Feels like</p>
              <p className="mt-2 text-2xl font-bold">
                {Math.round(weather.current.apparent_temperature)}°C
              </p>
            </div>

            <div className="rounded-2xl bg-gray-50 p-5">
              <p className="text-sm text-gray-500">Humidity</p>
              <p className="mt-2 text-2xl font-bold">
                {weather.current.relative_humidity_2m}%
              </p>
            </div>

            <div className="rounded-2xl bg-gray-50 p-5">
              <p className="text-sm text-gray-500">Wind speed</p>
              <p className="mt-2 text-2xl font-bold">
                {weather.current.wind_speed_10m} km/h
              </p>
            </div>

            <div className="rounded-2xl bg-gray-50 p-5">
              <p className="text-sm text-gray-500">Precipitation</p>
              <p className="mt-2 text-2xl font-bold">
                {weather.current.precipitation} mm
              </p>
            </div>
          </div>

          <div className="mt-10">
            <h3 className="mb-5 text-xl font-bold">
              3-Day Weather Forecast
            </h3>

            <div className="grid gap-4 md:grid-cols-3">
              {weather.daily.time.map((day, index) => (
                <div
                  key={day}
                  className="rounded-2xl border border-gray-100 p-5 text-center"
                >
                  <p className="font-semibold text-gray-700">
                    {index === 0 ? "Today" : day}
                  </p>

                  <span className="my-4 block text-4xl">
                    {getWeatherIcon(weather.daily.weather_code[index])}
                  </span>

                  <p className="text-sm text-gray-500">
                    {getWeatherDescription(weather.daily.weather_code[index])}
                  </p>

                  <div className="mt-4 flex justify-center gap-4">
                    <span className="font-bold">
                      {Math.round(weather.daily.temperature_2m_max[index])}°C
                    </span>

                    <span className="text-gray-500">
                      {Math.round(weather.daily.temperature_2m_min[index])}°C
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <p className="mt-8 text-xs text-gray-400">
            Weather data provided by Open-Meteo.
          </p>
        </>
      )}
    </section>
  );
}
