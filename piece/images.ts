// Images for the visual elements, keyed by the names used in piece/definition.ts.
// Static imports let next/image know each image's size and optimize it.

import type { StaticImageData } from "next/image";
import humedad_f1_v1 from "../public/assets/humedad/humedad_f1_v1.png";
import humedad_f1_v2_loopable from "../public/assets/humedad/humedad_f1_v2_loopable.webp";
import humedad_f2_v2 from "../public/assets/humedad/humedad_f2_v2.png";
import humedad_f2_v3 from "../public/assets/humedad/humedad_f2_v3.png";
import humedad_f2_v4 from "../public/assets/humedad/humedad_f2_v4.png";
import presion_f1_v1 from "../public/assets/presion/presión_f1_v1.png";
import presion_f1_v2 from "../public/assets/presion/presión_f1_v2.png";
import presion_f2_v1 from "../public/assets/presion/presión_f2_v1.png";
import presion_f2_v2 from "../public/assets/presion/presión_f2_v2.png";
import presion_f2_v3 from "../public/assets/presion/presión_f2_v3.png";
import presion_f2_v4 from "../public/assets/presion/presion_f2_v4.png";
import temperatura_f1_v1 from "../public/assets/temperatura/temperatura_f1_v1.png";
import temperatura_f1_v2 from "../public/assets/temperatura/temperatura_f1_v2.png";
import temperatura_f2_v1 from "../public/assets/temperatura/temperatura_f2_v1.webp";
import temperatura_f2_v2 from "../public/assets/temperatura/temperatura_f2_v2.webp";
import temperatura_f2_v3 from "../public/assets/temperatura/temperatura_f2_v3.webp";
import temperatura_f2_v4 from "../public/assets/temperatura/temperatura_f2_v4.webp";
import viento_f1_v1 from "../public/assets/viento/viento_f1_v1.png";
import viento_f1_v2 from "../public/assets/viento/viento_f1_v2.webp";
import viento_f1_v3 from "../public/assets/viento/viento_f1_v3.webp";
import viento_f2_v2 from "../public/assets/viento/viento_f2_v2.webp";
import viento_f2_v3 from "../public/assets/viento/viento_f2_v3.webp";

export const images = {
  humedad_f1_v1,
  humedad_f1_v2_loopable,
  humedad_f2_v2,
  humedad_f2_v3,
  humedad_f2_v4,
  presion_f1_v1,
  presion_f1_v2,
  presion_f2_v1,
  presion_f2_v2,
  presion_f2_v3,
  presion_f2_v4,
  temperatura_f1_v1,
  temperatura_f1_v2,
  temperatura_f2_v1,
  temperatura_f2_v2,
  temperatura_f2_v3,
  temperatura_f2_v4,
  viento_f1_v1,
  viento_f1_v2,
  viento_f1_v3,
  viento_f2_v2,
  viento_f2_v3,
} satisfies Record<string, StaticImageData>;

export type ImageKey = keyof typeof images;
