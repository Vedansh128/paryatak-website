import { createServerFn } from "@tanstack/react-start";

export type WeatherDay = { label: string; high: number; low: number; condition: string };

export type WeatherReport = {
  city: string;
  temperature: number;
  condition: string;
  humidity: number;
  wind: number;
  forecast: WeatherDay[];
  advice: string;
  source: "live" | "demo";
};

function adviceFor(condition: string, temperature: number) {
  const lower = condition.toLowerCase();
  if (lower.includes("rain") || lower.includes("thunder") || lower.includes("drizzle")) {
    return "Rain expected — museums, palaces, cooking classes and indoor experiences work best today.";
  }
  if (temperature >= 33) {
    return "Hot day — plan outdoor sightseeing before 10am or after 4pm and carry water.";
  }
  if (temperature <= 10) {
    return "Cold day — layer up, start late morning and keep evenings indoors.";
  }
  return "Great weather for outdoor sightseeing, walks and viewpoints.";
}

/** Deterministic, clearly-labelled demo weather so the UI never breaks. */
function demoWeather(city: string): WeatherReport {
  const seed = [...city.toLowerCase()].reduce((total, char) => total + char.charCodeAt(0), 0);
  const temperature = 20 + (seed % 14);
  const conditions = ["Clear sky", "Few clouds", "Scattered clouds", "Light rain", "Haze"];
  const condition = conditions[seed % conditions.length]!;
  const labels = ["Tomorrow", "Day 3", "Day 4", "Day 5"];

  return {
    city,
    temperature,
    condition,
    humidity: 40 + (seed % 35),
    wind: 4 + (seed % 12),
    forecast: labels.map((label, index) => ({
      label,
      high: temperature + 2 + ((seed + index) % 4),
      low: temperature - 6 + ((seed + index) % 3),
      condition: conditions[(seed + index + 1) % conditions.length]!,
    })),
    advice: adviceFor(condition, temperature),
    source: "demo",
  };
}

export const getWeather = createServerFn({ method: "GET" })
  .inputValidator((input: { city: string }) => ({ city: String(input.city ?? "").trim() }))
  .handler(async ({ data }): Promise<WeatherReport> => {
    const city = data.city || "Jaipur";
    const key = process.env["OPENWEATHER_API_KEY"];
    if (!key) return demoWeather(city);

    try {
      const current = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)},IN&units=metric&appid=${key}`,
      );
      if (!current.ok) return demoWeather(city);
      const now = (await current.json()) as {
        main: { temp: number; humidity: number };
        wind: { speed: number };
        weather: { description: string }[];
      };

      const forecast: WeatherDay[] = [];
      try {
        const upcoming = await fetch(
          `https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(city)},IN&units=metric&appid=${key}`,
        );
        if (upcoming.ok) {
          const payload = (await upcoming.json()) as {
            list: { dt_txt: string; main: { temp_max: number; temp_min: number }; weather: { description: string }[] }[];
          };
          const noon = payload.list.filter((slot) => slot.dt_txt.includes("12:00:00")).slice(0, 4);
          noon.forEach((slot, index) => {
            forecast.push({
              label: index === 0 ? "Tomorrow" : `Day ${index + 2}`,
              high: Math.round(slot.main.temp_max),
              low: Math.round(slot.main.temp_min),
              condition: slot.weather[0]?.description ?? "Clear sky",
            });
          });
        }
      } catch {
        // forecast is optional
      }

      const condition = now.weather[0]?.description ?? "Clear sky";
      const temperature = Math.round(now.main.temp);
      return {
        city,
        temperature,
        condition,
        humidity: now.main.humidity,
        wind: Math.round(now.wind.speed),
        forecast: forecast.length > 0 ? forecast : demoWeather(city).forecast,
        advice: adviceFor(condition, temperature),
        source: "live",
      };
    } catch {
      return demoWeather(city);
    }
  });
