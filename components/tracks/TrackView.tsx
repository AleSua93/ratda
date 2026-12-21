import { Fragment, useState } from "react";
import { useDebugMode } from "../../context/debug-context";
import { stemIdsOf } from "../../audio/stems";
import type { StemOverrides } from "../../hooks/usePlayback";
import { tracks, type TrackId, type WeatherReading } from "../../piece/definition";
import WeatherInfo from "../WeatherInfo";
import { clsx } from "clsx";
import Image from "next/image";
import arrow_down from "../../public/assets/misc/arrow down.jpg";
import arrow_up from "../../public/assets/misc/arrow up.jpg";

interface Props {
  reading?: WeatherReading;
  weatherStems?: Record<TrackId, string>;
  overrides: StemOverrides;
  overrideStem: (trackId: TrackId, stemId: string | null) => void;
}

export default function TrackView({
  reading,
  weatherStems,
  overrides,
  overrideStem,
}: Props) {
  const { isDebugMode } = useDebugMode();
  const [isExpanded, setIsExpanded] = useState(false);
  const [isHoveringButton, setIsHoveringButton] = useState(false);

  return (
    <div className="flex gap-8 flex-col p-4 w-full md:w-4/5 self-center">
      <div className="self-center">
        <button
          onMouseEnter={() => {
            setIsHoveringButton(true);
          }}
          onMouseLeave={() => {
            setIsHoveringButton(false);
          }}
          onClick={() => {
            setIsExpanded(!isExpanded);
          }}
          className={clsx(
            "flex gap-2 items-center text-2xl font-bold",
            isHoveringButton && "underline"
          )}
        >
          {isExpanded ? "Esconder" : "Mostrar"} emociones{" "}
          <span>
            {isExpanded ? (
              <Image src={arrow_up} alt="arrow up" width={30} height={30} />
            ) : (
              <Image src={arrow_down} alt="arrow down" width={30} height={30} />
            )}
          </span>
        </button>
      </div>
      {isExpanded && (
        <div className="grid grid-cols-4 gap-8">
          {isDebugMode ? (
            <>
              {tracks.map((track) => (
                <div key={track.id} className="flex flex-col w-full gap-2">
                  <div className="m-1 text-zinc-400">{track.name}</div>
                  <select
                    className="p-4 rounded-xs hover:cursor-pointer"
                    value={overrides[track.id] ?? ""}
                    onChange={(ev) => {
                      overrideStem(track.id, ev.target.value || null);
                    }}
                  >
                    <option value="">
                      Follow weather ({weatherStems?.[track.id] ?? "…"})
                    </option>
                    {stemIdsOf(track.id).map((stemId) => (
                      <option
                        className="hover:cursor-pointer"
                        value={stemId}
                        key={stemId}
                      >
                        {stemId}
                      </option>
                    ))}
                  </select>
                  <br />
                </div>
              ))}
            </>
          ) : (
            <>
              {tracks.map((track) => (
                <Fragment key={track.id}>
                  {reading && (
                    <WeatherInfo
                      parameter={track.parameter}
                      value={reading[track.parameter]}
                      unit={track.unit}
                    />
                  )}
                </Fragment>
              ))}
            </>
          )}
        </div>
      )}
    </div>
  );
}
