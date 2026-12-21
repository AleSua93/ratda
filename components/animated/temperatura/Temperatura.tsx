import Image from "next/image";
import type { WeatherReading } from "../../../piece/definition";
import { images } from "../../../piece/images";
import { selectVisualState } from "../../../piece/select";

export default function Temperatura({ reading }: { reading: WeatherReading }) {
  const boy = selectVisualState("temperature-boy", reading);
  const door = selectVisualState("temperature-door", reading);

  return (
    <>
      {/* Door */}
      {door.image && (
        <Image
          src={images[door.image]}
          alt={door.image}
          className="absolute z-[-1] scale-[130%] max-h-full top-[49%] left-[63%] transform -translate-x-1/2 -translate-y-1/2"
          unoptimized
        />
      )}
      {/* Boy */}
      {boy.image && (
        <Image
          src={images[boy.image]}
          alt={boy.image}
          className="absolute scale-50 max-h-full top-[10%] left-[16%]"
          style={{
            filter:
              "drop-shadow(2px 0 0 black) drop-shadow(0 2px 0 black) drop-shadow(0 0 1px black)",
          }}
          unoptimized
        />
      )}
    </>
  );
}
