export type WeatherDay = { label: string; high: number; low: number; condition: string };

export type WeatherReport = {
  city: string;
  temperature: number;
  condition: string;
  humidity: number;
  wind: number;
  forecast: WeatherDay[];
  advice: string;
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

/**
 * Deterministic seasonal guidance built into PARYATAK. It is clearly labelled in
 * the UI as indicative — not a live forecast.
 */
export function getWeather(city: string): WeatherReport {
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
  };
}
