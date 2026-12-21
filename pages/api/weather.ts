import type { NextApiRequest, NextApiResponse } from "next";
import { city, type WeatherReading } from "../../piece/definition";

// See https://openweathermap.org/current
type OpenWeatherResult = {
  coord: {
    lon: number;
    lat: number;
  };
  weather: [
    {
      id: number;
      main: string;
      description: string;
      icon: string;
    }
  ];
  base: string;
  main: {
    temp: number; // In celsius
    feels_like: number;
    temp_min: number;
    temp_max: number;
    pressure: number;
    humidity: number;
  };
  visibility: number; // In meters
  wind: {
    speed: number; // In meters per sec
    deg: number;
  };
  clouds: {
    all: number; // % of cloudiness
  };
  dt: number;
  sys: {
    type: number;
    id: number;
    country: string;
    sunrise: number;
    sunset: number;
  };
  timezone: number;
  id: number;
  name: string;
  cod: number;
};

/** Body of a failed request. The page falls back and logs `error`. */
export type WeatherError = { error: string };

// OpenWeather refreshes current conditions about every 10 minutes, so one
// reading is shared by every listener for 5 minutes via Vercel's CDN.
const CACHE_CONTROL = "public, s-maxage=300, stale-while-revalidate=600";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<WeatherReading | WeatherError>
) {
  try {
    const reading = await fetchReading();
    res.setHeader("Cache-Control", CACHE_CONTROL);
    res.status(200).json(reading);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error("Could not get a weather reading:", message);
    // Don't let the CDN keep an error around
    res.setHeader("Cache-Control", "no-store");
    res.status(502).json({ error: message });
  }
}

async function fetchReading(): Promise<WeatherReading> {
  const appId = process.env.OPEN_WEATHER_API_KEY;
  if (!appId) {
    throw new Error("OPEN_WEATHER_API_KEY is not set");
  }

  const url = new URL("https://api.openweathermap.org/data/2.5/weather");
  url.searchParams.set("lat", String(city.lat));
  url.searchParams.set("lon", String(city.lon));
  url.searchParams.set("appid", appId);
  url.searchParams.set("units", "metric");

  const response = await fetch(url, { signal: AbortSignal.timeout(8000) });
  if (!response.ok) {
    throw new Error(`OpenWeather answered ${response.status} ${response.statusText}`);
  }
  const data = (await response.json()) as Partial<OpenWeatherResult>;

  const reading: WeatherReading = {
    pressure: data.main?.pressure ?? NaN,
    "wind-speed": data.wind?.speed ?? NaN,
    humidity: data.main?.humidity ?? NaN,
    temperature: data.main?.temp ?? NaN,
  };
  const missing = Object.entries(reading)
    .filter(([, value]) => !Number.isFinite(value))
    .map(([parameter]) => parameter);
  if (missing.length > 0) {
    throw new Error(`OpenWeather response is missing ${missing.join(", ")}`);
  }
  return reading;
}
