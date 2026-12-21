import Humedad from "./humedad/Humedad";
import Temperatura from "./temperatura/Temperatura";
import Presion from "./presion/Presion";
import Viento from "./viento/Viento";
import { defaultReading, type WeatherReading } from "../../piece/definition";

export default function AnimationDisplay({
  reading = defaultReading,
}: {
  reading?: WeatherReading;
}) {
  return (
    <div className="relative self-center min-w-[400px] w-[400px] h-[240px] min-h-[240px] min-[961px]:min-w-[1000px] min-[961px]:w-[1000px] min-[961px]:h-[600px] min-[961px]:min-h-[600px]">
      <Presion reading={reading} />
      <Temperatura reading={reading} />
      <Humedad reading={reading} />
      <Viento reading={reading} />
    </div>
  );
}
