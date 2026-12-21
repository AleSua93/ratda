import { useQuery } from "@tanstack/react-query";
import type { WeatherReading } from "../piece/definition";

const REFETCH_INTERVAL_MS =
  process.env.NODE_ENV === "production" ? 10000 : 2000;

export default function useWeather() {
  const { data: reading } = useQuery<WeatherReading>({
    queryKey: ["weather-reading"],
    queryFn: async () => {
      const response = await fetch("/api/weather");
      return response.json();
    },
    refetchInterval: REFETCH_INTERVAL_MS,
    refetchIntervalInBackground: true,
  });

  return { reading };
}
