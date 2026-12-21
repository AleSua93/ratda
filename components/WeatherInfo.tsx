import type { WeatherParameter } from "../piece/definition";
import HumidityIcon from "./icons/HumidityIcon";
import PressureIcon from "./icons/PressureIcon";
import TemperatureIcon from "./icons/TemperatureIcon";
import WindSpeedIcon from "./icons/WindSpeedIcon";

interface Props {
  parameter: WeatherParameter;
  value: number;
  unit: string;
}

const weatherIcons = {
  "wind-speed": WindSpeedIcon,
  humidity: HumidityIcon,
  pressure: PressureIcon,
  temperature: TemperatureIcon,
} satisfies Record<WeatherParameter, unknown>;

export default function WeatherInfo({ parameter, value, unit }: Props) {
  const Icon = weatherIcons[parameter];

  return (
    <div className="flex flex-row text-zinc-600 font-bold text-2xl justify-center items-center">
      <Icon className="h-6 w-6 mr-2" />
      <span>{value}</span> <span>{unit}</span>
    </div>
  );
}
