// The piece definition: everything that decides what RATDA plays and shows
// for a given weather reading. See docs/adr/0001-piece-definition-as-data.md.
//
// Adding a stem or a visual state is a data change here. The tests in
// piece/definition.test.ts check that every range is gap-free and that every
// stem has an uploaded audio file.
//
// Stem ranges and visual ranges deliberately keep their original, different
// boundary rules (see StemRange and VisualState).

import type { ImageKey } from "./images";

export type TrackId = "melodia" | "contramelodia" | "sosten" | "bajo";

export type WeatherParameter =
  | "pressure"
  | "wind-speed"
  | "humidity"
  | "temperature";

/** One snapshot of all four weather parameters. */
export type WeatherReading = Record<WeatherParameter, number>;

/** A stem is selected when `above < value <= atMost`. */
export type StemRange = { stemId: string; above: number; atMost: number };

export type TrackDefinition = {
  id: TrackId;
  /** Name shown in debug mode. Matches the track's folder of stems. */
  name: string;
  parameter: WeatherParameter;
  unit: string;
  /** Ordered from lowest to highest. Together they cover every value. */
  stems: StemRange[];
};

/** A visual state shows when `atLeast <= value < below`. */
export type VisualState = {
  /** `null` means the visual element shows nothing in this range. */
  image: ImageKey | null;
  atLeast: number;
  below: number;
  /** Extra position classes for this state, on top of the element's own. */
  className?: string;
};

export type VisualElementId =
  | "pressure-background"
  | "pressure-cracks"
  | "humidity-stain"
  | "lightbulb"
  | "tree"
  | "creature"
  | "temperature-boy"
  | "temperature-door";

export type VisualElementDefinition = {
  parameter: WeatherParameter;
  /** Ordered from lowest to highest. Together they cover every value. */
  states: VisualState[];
};

export const city = {
  name: "Buenos Aires",
  lat: -34.6075682,
  lon: -58.4370894,
};

/** Length of the crossfade when a track changes stem. */
export const crossfadeSeconds = 3;

/** Used until a real weather reading is available. */
export const defaultReading: WeatherReading = {
  pressure: 1019,
  "wind-speed": 4,
  humidity: 50,
  temperature: 20,
};

export const tracks: TrackDefinition[] = [
  {
    id: "bajo",
    name: "Bajo",
    parameter: "temperature",
    unit: "°C",
    stems: [
      { stemId: "bajo raspante 1 A", above: -Infinity, atMost: 0.0 },
      { stemId: "bajo raspante 1 B", above: 0.0, atMost: 1.67 },
      { stemId: "bajo raspante 1 C", above: 1.67, atMost: 3.33 },
      { stemId: "bajo raspante 1 E", above: 3.33, atMost: 5.0 },
      { stemId: "bajo raspante 1 F", above: 5.0, atMost: 6.67 },
      { stemId: "bajo raspante 1 G", above: 6.67, atMost: 8.33 },
      { stemId: "broken subbass 1 A", above: 8.33, atMost: 10.0 },
      { stemId: "broken subbass 1 B", above: 10.0, atMost: 11.67 },
      { stemId: "broken subbass 1 C", above: 11.67, atMost: 13.33 },
      { stemId: "broken subbass 1 D", above: 13.33, atMost: 15.0 },
      { stemId: "broken subbass 1 E", above: 15.0, atMost: 16.67 },
      { stemId: "broken subbass 1 F", above: 16.67, atMost: 18.33 },
      { stemId: "broken subbass 1 G", above: 18.33, atMost: 20.0 },
      { stemId: "cello pizz bass noise 1 A", above: 20.0, atMost: 21.67 },
      { stemId: "cello pizz bass noise 1 B", above: 21.67, atMost: 23.33 },
      { stemId: "cello pizz bass noise 1 C", above: 23.33, atMost: 25.0 },
      { stemId: "cello pizz bass noise 1 D", above: 25.0, atMost: 26.67 },
      { stemId: "cello pizz bass noise 1 E", above: 26.67, atMost: 28.33 },
      { stemId: "cello pizz bass noise 1 F", above: 28.33, atMost: 30.0 },
      { stemId: "cello pizz bass noise 1 G", above: 30.0, atMost: Infinity },
    ],
  },
  {
    id: "contramelodia",
    name: "Contramelodia",
    parameter: "wind-speed",
    unit: "m/s",
    stems: [
      { stemId: "cello contramelo 1", above: -Infinity, atMost: 4.47 },
      { stemId: "cello contramelo 2", above: 4.47, atMost: 4.52 },
      { stemId: "cello contramelo 3", above: 4.52, atMost: 4.57 },
      { stemId: "violin 1 contramelo 1", above: 4.57, atMost: 4.61 },
      { stemId: "violin 1 contramelo 2", above: 4.61, atMost: 4.66 },
      { stemId: "violin 1 contramelo 3", above: 4.66, atMost: 4.71 },
      { stemId: "violin 1 contramelo 4", above: 4.71, atMost: 4.76 },
      { stemId: "violin 1 contramelo 5", above: 4.76, atMost: 4.81 },
      { stemId: "violin 1 contramelo 6", above: 4.81, atMost: 4.85 },
      { stemId: "violin 2 contramelo 1", above: 4.85, atMost: 4.9 },
      { stemId: "violin 2 contramelo 2", above: 4.9, atMost: 4.95 },
      { stemId: "violin 2 contramelo 3", above: 4.95, atMost: 5.0 },
      { stemId: "violin 2 contramelo 4", above: 5.0, atMost: 5.04 },
      { stemId: "violin 2 contramelo 5", above: 5.04, atMost: 5.09 },
      { stemId: "violin 2 contramelo 6", above: 5.09, atMost: 5.14 },
      { stemId: "violin 2 contramelo 7", above: 5.14, atMost: Infinity },
    ],
  },
  {
    id: "melodia",
    name: "Melodia",
    parameter: "pressure",
    unit: "hPa",
    stems: [
      { stemId: "voz frase 10", above: -Infinity, atMost: 998 },
      { stemId: "voz frase 11", above: 998, atMost: 1000.91 },
      { stemId: "voz frase 12", above: 1000.91, atMost: 1003.82 },
      { stemId: "voz frase 13", above: 1003.82, atMost: 1006.73 },
      { stemId: "voz frase 14", above: 1006.73, atMost: 1009.64 },
      { stemId: "voz frase 2", above: 1009.64, atMost: 1012.55 },
      { stemId: "voz frase 3", above: 1012.55, atMost: 1015.45 },
      { stemId: "voz frase 4", above: 1015.45, atMost: 1018.36 },
      { stemId: "voz frase 5", above: 1018.36, atMost: 1021.27 },
      { stemId: "voz frase 6", above: 1021.27, atMost: 1024.18 },
      { stemId: "voz frase 7", above: 1024.18, atMost: 1027.09 },
      { stemId: "voz frase 8", above: 1027.09, atMost: 1030.0 },
      { stemId: "voz frase 9", above: 1030, atMost: Infinity },
    ],
  },
  {
    id: "sosten",
    name: "Sosten",
    parameter: "humidity",
    unit: "%",
    stems: [
      { stemId: "gtr rev lago 1", above: -Infinity, atMost: 60 },
      { stemId: "gtr rev lago 2", above: 60.0, atMost: 63.33 },
      { stemId: "gtr rev lago 3", above: 63.33, atMost: 66.67 },
      { stemId: "gtr rev lago 4", above: 66.67, atMost: 70.0 },
      { stemId: "viola lago 1", above: 70.0, atMost: 73.33 },
      { stemId: "viola lago 2", above: 73.33, atMost: 76.67 },
      { stemId: "viola lago 3", above: 76.67, atMost: 80.0 },
      { stemId: "viola lago 4", above: 80, atMost: Infinity },
    ],
  },
];

export const visualElements: Record<VisualElementId, VisualElementDefinition> =
  {
    "pressure-background": {
      parameter: "pressure",
      states: [
        { image: "presion_f2_v4", atLeast: -Infinity, below: 1009 },
        { image: "presion_f2_v3", atLeast: 1009, below: 1020 },
        { image: "presion_f2_v2", atLeast: 1020, below: 1025 },
        { image: "presion_f2_v1", atLeast: 1025, below: Infinity },
      ],
    },
    "pressure-cracks": {
      parameter: "pressure",
      states: [
        { image: null, atLeast: -Infinity, below: 1020 },
        { image: "presion_f1_v2", atLeast: 1020, below: 1025 },
        { image: "presion_f1_v1", atLeast: 1025, below: Infinity },
      ],
    },
    "humidity-stain": {
      parameter: "humidity",
      states: [
        { image: null, atLeast: -Infinity, below: 50 },
        { image: "humedad_f2_v2", atLeast: 50, below: 60 },
        { image: "humedad_f2_v3", atLeast: 60, below: 75 },
        { image: "humedad_f2_v4", atLeast: 75, below: Infinity },
      ],
    },
    // The lightbulb's images live in the humidity folder, but it follows wind.
    lightbulb: {
      parameter: "wind-speed",
      states: [
        {
          image: "humedad_f1_v1",
          atLeast: -Infinity,
          below: 4.8,
          className: "left-[65%] top-[53%] scale-[150%]",
        },
        {
          image: "humedad_f1_v2_loopable",
          atLeast: 4.8,
          below: Infinity,
          className: "left-[45%] top-[44%]",
        },
      ],
    },
    tree: {
      parameter: "wind-speed",
      states: [
        {
          image: "viento_f1_v1",
          atLeast: -Infinity,
          below: 2,
          className: "top-[-4%] left-[1%]",
        },
        {
          image: "viento_f1_v2",
          atLeast: 2,
          below: 4,
          className: "scale-[45%] top-[1%] left-[5%]",
        },
        {
          image: "viento_f1_v3",
          atLeast: 4,
          below: Infinity,
          className: "scale-[45%] top-[0%] left-[14%]",
        },
      ],
    },
    creature: {
      parameter: "wind-speed",
      states: [
        { image: null, atLeast: -Infinity, below: 2 },
        {
          image: "viento_f2_v2",
          atLeast: 2,
          below: 3.5,
          className: "z-[-1] top-[7%]",
        },
        {
          image: "viento_f2_v3",
          atLeast: 3.5,
          below: 5,
          className: "z-[-1] scale-[65%] left-[-7%] top-[9%]",
        },
        {
          image: "viento_f2_v2",
          atLeast: 5,
          below: Infinity,
          className: "z-[-1] top-[7%]",
        },
      ],
    },
    "temperature-boy": {
      parameter: "temperature",
      states: [
        { image: "temperatura_f2_v1", atLeast: -Infinity, below: 5 },
        { image: "temperatura_f2_v2", atLeast: 5, below: 15 },
        { image: "temperatura_f2_v3", atLeast: 15, below: 25 },
        { image: "temperatura_f2_v4", atLeast: 25, below: Infinity },
      ],
    },
    "temperature-door": {
      parameter: "temperature",
      states: [
        { image: "temperatura_f1_v1", atLeast: -Infinity, below: 10 },
        { image: "temperatura_f1_v2", atLeast: 10, below: 15 },
        { image: null, atLeast: 15, below: Infinity },
      ],
    },
  };
