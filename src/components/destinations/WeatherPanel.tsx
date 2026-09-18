import { useQuery } from "@tanstack/react-query";
import { CloudSun, Droplets, Wind } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { getWeather } from "@/lib/weather.functions";

export function WeatherPanel({ city }: { city: string }) {
  const { data, isLoading, isError } = useQuery({
    queryKey: ["weather", city],
    queryFn: () => getWeather({ data: { city } }),
    staleTime: 600_000,
    retry: 1,
  });

  if (isLoading) {
    return (
      <div className="rounded-2xl border border-border bg-card p-6 shadow-card">
        <Skeleton className="h-5 w-32" />
        <Skeleton className="mt-4 h-16 w-full" />
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="rounded-2xl border border-border bg-card p-6 shadow-card">
        <h2 className="text-lg font-bold">Weather</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Weather is unavailable right now. Everything else on this page still works.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-border bg-card p-6 shadow-card">
      <h2 className="inline-flex items-center gap-2 text-lg font-bold">
        <CloudSun className="size-5 text-accent" aria-hidden="true" />
        Weather in {data.city}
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

      {data.forecast.length > 0 ? (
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
      ) : null}

      <p className="mt-5 rounded-xl bg-primary-soft p-3 text-sm font-medium text-primary">
        {data.advice}
      </p>

      {data.source === "demo" ? (
        <p className="mt-3 text-xs text-muted-foreground">
          Showing PARYATAK demo weather — a live weather key is not configured.
        </p>
      ) : null}
    </div>
  );
}
