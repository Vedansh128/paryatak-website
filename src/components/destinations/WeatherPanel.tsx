import { CloudSun, Droplets, Wind } from "lucide-react";
import { getWeather } from "@/lib/weather";

export function WeatherPanel({ city }: { city: string }) {
  const data = getWeather(city);

  return (
    <div className="rounded-2xl border border-border bg-card p-6 shadow-card">
      <h2 className="inline-flex items-center gap-2 text-lg font-bold">
        <CloudSun className="size-5 text-accent" aria-hidden="true" />
        Typical weather in {data.city}
      </h2>

      <p className="mt-3 text-4xl font-extrabold">{data.temperature}°C</p>
      <p className="text-sm capitalize text-muted-foreground">{data.condition}</p>

      <div className="mt-4 flex gap-4 text-sm text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <Droplets className="size-4" aria-hidden="true" /> {data.humidity}%
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Wind className="size-4" aria-hidden="true" /> {data.wind} m/s
        </span>
      </div>

      <ul className="mt-5 grid grid-cols-2 gap-2 text-xs">
        {data.forecast.map((day) => (
          <li key={day.label} className="rounded-xl bg-muted/50 p-3">
            <p className="font-semibold">{day.label}</p>
            <p className="text-muted-foreground">
              {day.high}° / {day.low}°
            </p>
          </li>
        ))}
      </ul>

      <p className="mt-5 rounded-xl bg-primary-soft p-3 text-sm font-medium text-primary">
        {data.advice}
      </p>

      <p className="mt-3 text-xs text-muted-foreground">
        Indicative conditions from PARYATAK's destination data — not a live forecast.
      </p>
    </div>
  );
}
