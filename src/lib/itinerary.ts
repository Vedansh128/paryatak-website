import type { Destination } from "./destinations-query";

export type Activity = { time: string; place: string; note: string; estimatedCost: number };
export type ItineraryDay = { day: number; title: string; activities: Activity[] };
export type CostBreakdown = {
  stay: number;
  transport: number;
  food: number;
  activities: number;
  miscellaneous: number;
  total: number;
};

export type PlanInput = {
  days: number;
  travelers: number;
  budget: number;
  interests: string[];
  travelStyle: string;
  crowdPreference: string;
};

const STYLE_FACTOR: Record<string, number> = {
  Budget: 0.7,
  Relaxed: 1,
  Balanced: 1,
  "Fast-paced": 1.15,
  Luxury: 1.9,
};

const SLOTS = [
  { time: "08:00", label: "Morning" },
  { time: "12:30", label: "Afternoon" },
  { time: "16:30", label: "Late afternoon" },
  { time: "19:30", label: "Evening" },
];

/** Deterministic budget maths — never left to a language model. */
export function calculateBudget(destination: Destination, input: PlanInput): CostBreakdown {
  const factor = STYLE_FACTOR[input.travelStyle] ?? 1;
  const nights = Math.max(1, input.days - 1);
  const perPersonPerDay = Math.max(600, Math.round(destination.estimated_cost / destination.recommended_days));

  const stay = Math.round(perPersonPerDay * 0.4 * factor * nights * Math.ceil(input.travelers / 2) * 2);
  const food = Math.round(perPersonPerDay * 0.25 * factor * input.days * input.travelers);
  const transport = Math.round(perPersonPerDay * 0.2 * factor * input.travelers + 400 * input.days);
  const activities = Math.round(perPersonPerDay * 0.2 * factor * input.days * input.travelers);
  const miscellaneous = Math.round((stay + food + transport + activities) * 0.07);
  const total = stay + food + transport + activities + miscellaneous;

  return { stay, transport, food, activities, miscellaneous, total };
}

export function savingTips(breakdown: CostBreakdown, budget: number) {
  if (breakdown.total <= budget) return [];
  return [
    "Swap a premium hotel for a family-run homestay — usually 40% cheaper.",
    "Replace one paid attraction with a free hidden gem nearby.",
    "Use shared autos, buses or trains instead of private taxis.",
    "Eat where locals eat: thalis and street food instead of hotel restaurants.",
  ];
}

/** Builds a day-by-day plan from the PARYATAK destination database. */
export function buildItinerary(
  destination: Destination,
  gems: Destination[],
  experienceNames: string[],
  input: PlanInput,
): ItineraryDay[] {
  const places: string[] = [
    ...destination.highlights,
    ...destination.nearby_places,
    ...gems.map((gem) => gem.name),
  ].filter(Boolean);

  const prefersQuiet = input.crowdPreference === "Low";
  if (prefersQuiet) {
    places.sort((a, b) => {
      const aGem = gems.some((gem) => gem.name === a) ? -1 : 0;
      const bGem = gems.some((gem) => gem.name === b) ? -1 : 0;
      return aGem - bGem;
    });
  }

  const pool = places.length > 0 ? places : [`Explore ${destination.name}`];
  const perDay = input.travelStyle === "Fast-paced" ? 4 : input.travelStyle === "Relaxed" ? 2 : 3;
  const dailyBudget = Math.round(
    (calculateBudget(destination, input).activities || 0) / Math.max(1, input.days * perDay),
  );

  const days: ItineraryDay[] = [];
  let cursor = 0;

  for (let dayNumber = 1; dayNumber <= input.days; dayNumber += 1) {
    const activities: Activity[] = [];

    for (let slot = 0; slot < perDay; slot += 1) {
      const place = pool[cursor % pool.length] ?? destination.name;
      cursor += 1;
      const timeSlot = SLOTS[slot % SLOTS.length]!;
      const experience = experienceNames[(dayNumber + slot) % Math.max(1, experienceNames.length)];

      const isGem = gems.some((gem) => gem.name === place);
      const freeGem = isGem && gems.some((gem) => gem.name === place && gem.is_free);
      const slotNote =
        slot === 0
          ? prefersQuiet
            ? "Start at opening hour — the quietest window of the day"
            : "Start early and allow about two hours"
          : slot === 1
            ? "Good midday stop, with lunch nearby"
            : slot === 2
              ? "Best light of the day for photographs"
              : "Wind down with an evening walk and local food";

      activities.push({
        time: timeSlot.time,
        place,
        note:
          slot === perDay - 1 && experience
            ? `${timeSlot.label}: ${experience} with a local host`
            : `${timeSlot.label} — ${slotNote}`,
        estimatedCost: freeGem ? 0 : Math.max(0, Math.round(dailyBudget * (isGem ? 0.6 : 1.2))),
      });
    }

    const interest = input.interests[(dayNumber - 1) % Math.max(1, input.interests.length)];
    days.push({
      day: dayNumber,
      title:
        dayNumber === 1
          ? `Arrive and settle into ${destination.name}`
          : interest
            ? `Day ${dayNumber}: ${interest} in ${destination.name}`
            : `Day ${dayNumber} in ${destination.name}`,
      activities,
    });
  }

  return days;
}
