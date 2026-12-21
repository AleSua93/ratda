import Image from "next/image";
import type { WeatherReading } from "../../../piece/definition";
import { images } from "../../../piece/images";
import { selectVisualState } from "../../../piece/select";

export default function Humedad({ reading }: { reading: WeatherReading }) {
  const stain = selectVisualState("humidity-stain", reading);

  return (
    <>
      {/* Humedad */}
      {stain.image && (
        <Image
          src={images[stain.image]}
          alt={stain.image}
          className="absolute z-2 max-h-full top-[-8%] left-[2%]"
          style={{
            filter:
              "drop-shadow(2px 0 0 gray) drop-shadow(0 2px 0 gray) drop-shadow(0 0 1px gray)",
          }}
        />
      )}
    </>
  );
}
