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

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<WeatherReading>
) {
  const appId = process.env.OPEN_WEATHER_API_KEY ?? "";
  const url = new URL("https://api.openweathermap.org/data/2.5/weather");
  url.searchParams.set("lat", String(city.lat));
  url.searchParams.set("lon", String(city.lon));
  url.searchParams.set("appid", appId);
  url.searchParams.set("units", "metric");

  const response = await fetch(url);
  const data = (await response.json()) as OpenWeatherResult;

  res.status(200).json({
    pressure: data.main.pressure,
    "wind-speed": data.wind.speed,
    humidity: data.main.humidity,
    temperature: data.main.temp,
  });
}
