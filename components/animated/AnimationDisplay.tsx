import Humedad from "./humedad/Humedad";
import Temperatura from "./temperatura/Temperatura";
import Presion from "./presion/Presion";
import Viento from "./viento/Viento";
import { ApiWeatherResult } from "../../pages/api/weather";

export default function AnimationDisplay({
  weatherData,
}: {
  weatherData?: ApiWeatherResult;
}) {
  return (
    <>
      {/* <div className="w-[900px] h-[1200px] bg-red-300 self-center bg-cover bg-[url('/assets/presion/presion_f2_v4.png')]"></div> */}
      <div className="relative self-center min-w-[400px] w-[400px] h-[240px] min-h-[240px] min-[961px]:min-w-[1000px] min-[961px]:w-[1000px] min-[961px]:h-[600px] min-[961px]:min-h-[600px]">
        <Presion pressureInfo={weatherData?.melodia} />
        <Temperatura temperatureInfo={weatherData?.bajo} />
        <Humedad humidityInfo={weatherData?.sosten} />
        <Viento windInfo={weatherData?.contramelodia} />
      </div>
    </>
  );
}
