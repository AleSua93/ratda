import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { defaultReading, type WeatherReading } from "../piece/definition";
import type { WeatherError } from "../pages/api/weather";

// The server caches a reading for 5 minutes, so polling faster gains nothing.
const REFETCH_INTERVAL_MS =
  process.env.NODE_ENV === "production" ? 60_000 : 10_000;

/**
 * The current weather reading. If a fetch fails, keeps the last good reading,
 * or uses the default reading when there isn't one yet, so the piece never
 * stops because of a weather outage. Failures are logged in the console.
 */
export default function useWeather() {
  const { data, error, errorUpdatedAt } = useQuery<WeatherReading>({
    queryKey: ["weather-reading"],
    queryFn: async () => {
      const response = await fetch("/api/weather");
      const body = (await response.json().catch(() => ({}))) as
        | WeatherReading
        | Partial<WeatherError>;
      if (!response.ok) {
        const reason = "error" in body ? body.error : undefined;
        throw new Error(reason ?? `HTTP ${response.status}`);
      }
      return body as WeatherReading;
    },
    refetchInterval: REFETCH_INTERVAL_MS,
    refetchIntervalInBackground: true,
  });

  useEffect(() => {
    if (error) {
      console.error(
        `[RATDA] Could not get a weather reading (${error.message}). ` +
          `Using ${data ? "the last good reading" : "the default reading"}.`
      );
    }
    // Log once per failed fetch, not again when `data` changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [error, errorUpdatedAt]);

  const reading = data ?? (error ? defaultReading : undefined);

  return { reading };
}
