import Image from "next/image";
import type { WeatherReading } from "../../../piece/definition";
import { images } from "../../../piece/images";
import { selectVisualState } from "../../../piece/select";

export default function Presion({ reading }: { reading: WeatherReading }) {
  const background = selectVisualState("pressure-background", reading);
  const cracks = selectVisualState("pressure-cracks", reading);

  return (
    <>
      {/* Grietas */}
      {cracks.image && (
        <Image
          src={images[cracks.image]}
          alt={cracks.image}
          className="absolute z-1 scale-[150%] top-[25%] left-[-20%]"
        />
      )}
      {/* Fondo */}
      {background.image && (
        <Image
          src={images[background.image]}
          alt={background.image}
          width={1200}
          height={900}
        />
      )}
    </>
  );
}
