import {
  tracks,
  visualElements,
  type TrackDefinition,
  type TrackId,
  type VisualElementId,
  type VisualState,
  type WeatherReading,
} from "./definition";

export function getTrack(trackId: TrackId): TrackDefinition {
  const track = tracks.find((t) => t.id === trackId);
  if (!track) {
    throw new Error(`Unknown track ${trackId}`);
  }
  return track;
}

/** The stem a value selects in a track: the range with `above < value <= atMost`. */
export function selectStem(track: TrackDefinition, value: number): string {
  const range = track.stems.find((r) => r.above < value && value <= r.atMost);
  if (!range) {
    throw new Error(`No stem in ${track.id} for ${value} ${track.unit}`);
  }
  return range.stemId;
}

/** The active stem of every track for a weather reading. */
export function selectStems(reading: WeatherReading): Record<TrackId, string> {
  return Object.fromEntries(
    tracks.map((t) => [t.id, selectStem(t, reading[t.parameter])])
  ) as Record<TrackId, string>;
}

/** The state a visual element shows: the one with `atLeast <= value < below`. */
export function selectVisualState(
  elementId: VisualElementId,
  reading: WeatherReading
): VisualState {
  const element = visualElements[elementId];
  const value = reading[element.parameter];
  const state = element.states.find(
    (s) => s.atLeast <= value && value < s.below
  );
  if (!state) {
    throw new Error(`No ${elementId} state for ${element.parameter} ${value}`);
  }
  return state;
}
