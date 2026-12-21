import { describe, expect, it } from "vitest";
import manifest from "./stems.manifest.json";
import {
  defaultReading,
  tracks,
  visualElements,
  type TrackId,
  type WeatherReading,
} from "./definition";
import { getTrack, selectStem, selectVisualState } from "./select";

const stemManifest: Record<string, Record<string, { url: string }>> = manifest;

describe("stem ranges", () => {
  it.each(tracks.map((t) => [t.id, t] as const))(
    "%s covers every value with no gaps or overlaps",
    (_, track) => {
      const ranges = track.stems;
      expect(ranges[0].above).toBe(-Infinity);
      expect(ranges.at(-1)!.atMost).toBe(Infinity);
      for (let i = 0; i < ranges.length; i++) {
        expect(ranges[i].above).toBeLessThan(ranges[i].atMost);
        if (i > 0) {
          expect(ranges[i].above).toBe(ranges[i - 1].atMost);
        }
      }
    }
  );

  // Known values from the original tables, including exact boundaries:
  // a stem's range includes its upper limit, not its lower one.
  it.each<[TrackId, number, string]>([
    ["melodia", 990, "voz frase 10"],
    ["melodia", 1012.55, "voz frase 2"],
    ["melodia", 1012.56, "voz frase 3"],
    ["melodia", 1030, "voz frase 8"],
    ["melodia", 1030.01, "voz frase 9"],
    ["contramelodia", 2, "cello contramelo 1"],
    ["contramelodia", 4.47, "cello contramelo 1"],
    ["contramelodia", 4.48, "cello contramelo 2"],
    ["contramelodia", 5.14, "violin 2 contramelo 6"],
    ["contramelodia", 9, "violin 2 contramelo 7"],
    ["sosten", 60, "gtr rev lago 1"],
    ["sosten", 72, "viola lago 1"],
    ["sosten", 80, "viola lago 3"],
    ["sosten", 95, "viola lago 4"],
    ["bajo", -3, "bajo raspante 1 A"],
    ["bajo", 0, "bajo raspante 1 A"],
    ["bajo", 4, "bajo raspante 1 E"],
    ["bajo", 20, "broken subbass 1 G"],
    ["bajo", 20.5, "cello pizz bass noise 1 A"],
    ["bajo", 35, "cello pizz bass noise 1 G"],
  ])("%s at %d selects %s", (trackId, value, stemId) => {
    expect(selectStem(getTrack(trackId), value)).toBe(stemId);
  });
});

describe("visual elements", () => {
  it.each(Object.entries(visualElements))(
    "%s covers every value with no gaps or overlaps",
    (_, element) => {
      const states = element.states;
      expect(states[0].atLeast).toBe(-Infinity);
      expect(states.at(-1)!.below).toBe(Infinity);
      for (let i = 0; i < states.length; i++) {
        expect(states[i].atLeast).toBeLessThan(states[i].below);
        if (i > 0) {
          expect(states[i].atLeast).toBe(states[i - 1].below);
        }
      }
    }
  );

  // A visual state includes its lower limit, not its upper one.
  const reading = (changes: Partial<WeatherReading>) => ({
    ...defaultReading,
    ...changes,
  });

  it("keeps the original boundaries", () => {
    expect(selectVisualState("pressure-background", reading({ pressure: 1019.9 })).image).toBe("presion_f2_v3");
    expect(selectVisualState("pressure-background", reading({ pressure: 1020 })).image).toBe("presion_f2_v2");
    expect(selectVisualState("pressure-cracks", reading({ pressure: 1019 })).image).toBeNull();
    expect(selectVisualState("humidity-stain", reading({ humidity: 75 })).image).toBe("humedad_f2_v4");
    expect(selectVisualState("lightbulb", reading({ "wind-speed": 4.8 })).image).toBe("humedad_f1_v2_loopable");
    expect(selectVisualState("creature", reading({ "wind-speed": 1.9 })).image).toBeNull();
    expect(selectVisualState("temperature-door", reading({ temperature: 15 })).image).toBeNull();
  });
});

describe("stems manifest", () => {
  it.each(tracks.map((t) => [t.id, t] as const))(
    "has an uploaded file for every stem of %s",
    (trackId, track) => {
      for (const { stemId } of track.stems) {
        const entry = stemManifest[trackId]?.[stemId];
        expect(entry, `${trackId}/${stemId}`).toBeDefined();
        expect(entry.url).toMatch(/^https:\/\//);
      }
    }
  );
});
