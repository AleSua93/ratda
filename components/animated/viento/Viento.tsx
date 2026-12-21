import Image from "next/image";
import { useEffect, useState } from "react";
import type { WeatherReading } from "../../../piece/definition";
import { images } from "../../../piece/images";
import { selectVisualState } from "../../../piece/select";

/** The passing creature shows for a moment, then hides until the next pass. */
const CREATURE_PASS_IMAGE = "viento_f2_v2";
const CREATURE_SHOWN_MS = 1000;
const CREATURE_HIDDEN_MS = 9000;

export default function Viento({ reading }: { reading: WeatherReading }) {
  const lightbulb = selectVisualState("lightbulb", reading);
  const tree = selectVisualState("tree", reading);
  const creature = selectVisualState("creature", reading);

  const isPassing = creature.image === CREATURE_PASS_IMAGE;
  const [isCreatureShown, setIsCreatureShown] = useState(true);

  // Cycle the passing creature: shown for 1 s, hidden for 9 s
  useEffect(() => {
    if (!isPassing) {
      return;
    }
    const timeout = setTimeout(
      () => setIsCreatureShown((shown) => !shown),
      isCreatureShown ? CREATURE_SHOWN_MS : CREATURE_HIDDEN_MS
    );
    return () => clearTimeout(timeout);
  }, [isPassing, isCreatureShown]);

  return (
    <>
      {/* Foquito */}
      {lightbulb.image && (
        <Image
          src={images[lightbulb.image]}
          alt={lightbulb.image}
          className={`absolute z-2 max-h-full transform -translate-x-1/2 -translate-y-1/2 ${lightbulb.className}`}
          style={{
            filter:
              "drop-shadow(2px 0 0 gray) drop-shadow(0 2px 0 gray) drop-shadow(0 0 1px gray)",
          }}
        />
      )}
      {/* Arbol */}
      {tree.image && (
        <Image
          src={images[tree.image]}
          alt={tree.image}
          className={`absolute z-4 max-h-full ${tree.className}`}
        />
      )}
      {/* bichito que pasa */}
      {creature.image && (!isPassing || isCreatureShown) && (
        <Image
          src={images[creature.image]}
          alt={creature.image}
          className={`absolute max-h-full ${creature.className}`}
        />
      )}
    </>
  );
}
