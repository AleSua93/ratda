import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import {
  getAudioEngine,
  getEngineSnapshot,
  getServerEngineSnapshot,
  subscribeToEngine,
} from "../audio/engine";
import type { TrackId } from "../piece/definition";
import { selectStems } from "../piece/select";
import useWeather from "./useWeather";

/** Stems picked by hand in debug mode. They win over the weather until reset. */
export type StemOverrides = Partial<Record<TrackId, string>>;

export default function usePlayback() {
  const { reading } = useWeather();
  const [overrides, setOverrides] = useState<StemOverrides>({});
  const engine = useSyncExternalStore(
    subscribeToEngine,
    getEngineSnapshot,
    getServerEngineSnapshot
  );

  const weatherStems = useMemo(
    () => (reading ? selectStems(reading) : undefined),
    [reading]
  );

  const activeStems = useMemo(
    () => (weatherStems ? { ...weatherStems, ...overrides } : undefined),
    [weatherStems, overrides]
  );

  // Keep the engine's stems in line with the weather (and any overrides)
  useEffect(() => {
    if (activeStems) {
      getAudioEngine().setStems(activeStems);
    }
  }, [activeStems]);

  /** Pass `null` to make the track follow the weather again. */
  const overrideStem = (trackId: TrackId, stemId: string | null) => {
    setOverrides((current) => {
      const next = { ...current };
      if (stemId === null) {
        delete next[trackId];
      } else {
        next[trackId] = stemId;
      }
      return next;
    });
  };

  return {
    reading,
    weatherStems,
    activeStems,
    overrides,
    overrideStem,
    play: () => getAudioEngine().play(),
    stop: () => getAudioEngine().stop(),
    isLoading: engine.status !== "ready",
    isPlaying: engine.isPlaying,
  };
}
