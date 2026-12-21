import type { NextPage } from "next";
import { useRouter } from "next/router";
import { useEffect } from "react";
import Controls from "../components/Controls";
import DebugTable from "../components/DebugTable";
import AnimationDisplay from "../components/animated/AnimationDisplay";
import InformationPopup from "../components/InformationPopup";
import TrackView from "../components/tracks/TrackView";
import { useDebugMode } from "../context/debug-context";
import usePlayback from "../hooks/usePlayback";
import Image from "next/image";
import titulo from "../public/assets/misc/titulo.png";

const Home: NextPage = () => {
  const { isDebugMode, setIsDebugMode } = useDebugMode();
  const {
    reading,
    weatherStems,
    activeStems,
    overrides,
    overrideStem,
    play,
    stop,
    isLoading,
    isPlaying,
  } = usePlayback();
  const router = useRouter();

  useEffect(() => {
    if (router.query.debug === "true") {
      setIsDebugMode(true);
    }
  }, [router, setIsDebugMode]);

  return (
    <div className="flex flex-col h-screen text-lg">
      <div className="h-full flex flex-col">
        <div className="absolute top-8 right-8 z-50 ">
          <InformationPopup />
        </div>
        <div className="self-center">
          {/* RATDA */}
          <Image
            height={100}
            src={titulo}
            alt="RATDA"
            className="self-center"
          />
        </div>
        {isDebugMode && <DebugTable activeStems={activeStems} />}
        <div className="flex h-full justify-center">
          <AnimationDisplay reading={reading} />
        </div>
      </div>
      <div className="flex items-center flex-col p-2 border-t border-t-gray-900 gap-4 justify-center z-10">
        <Controls
          onPlay={play}
          onStop={stop}
          isPlaying={isPlaying}
          isLoading={isLoading}
        />
        <TrackView
          reading={reading}
          weatherStems={weatherStems}
          overrides={overrides}
          overrideStem={overrideStem}
        />
      </div>
    </div>
  );
};

export default Home;
