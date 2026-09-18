import { destinations } from "@/data/destinations";
import type { Destination } from "@/data/types";

export type GuideReply = { answer: string };

function matchDestinations(question: string, rows: Destination[]) {
  const lower = question.toLowerCase();
  return rows.filter(
    (row) => lower.includes(row.name.toLowerCase()) || lower.includes(row.state.toLowerCase()),
  );
}

/** Rule-based answer built only from PARYATAK's own destination data. */
export function askLocalGuide(question: string): GuideReply {
  const rows = destinations;
  const lower = question.toLowerCase();
  const focus = matchDestinations(question, rows)[0];

  if (lower.includes("rain")) {
    const place = focus ? focus.name : "your destination";
    return {
      answer: `If it rains in ${place}, switch to indoor plans: museums and palace interiors, a cooking class, a craft workshop or a covered market walk. Keep outdoor viewpoints for the next clear morning.`,
    };
  }

  if (lower.includes("crowd") || lower.includes("less crowded") || lower.includes("quiet")) {
    const quiet = rows
      .filter((row) => row.crowd_level === "Low")
      .slice(0, 5)
      .map((row) => `${row.name} (${row.state}, crowd ${row.crowd_score}/100)`);
    return {
      answer: `Quieter picks based on PARYATAK destination data: ${quiet.join("; ")}. Hidden gems near busy sights are also listed on each destination page.`,
    };
  }

  if (lower.includes("food") || lower.includes("eat")) {
    const place = focus ? focus.name : "the city";
    return {
      answer: `For authentic food in ${place}, eat where locals queue: morning breakfast stalls, a thali place at lunch and a market street in the evening. PARYATAK's Experiences page lists cooking classes and food walks run by local hosts.`,
    };
  }

  if (lower.includes("budget") || lower.includes("cost") || lower.includes("cheap")) {
    const cheapest = [...rows]
      .sort((a, b) => a.estimated_cost - b.estimated_cost)
      .slice(0, 5)
      .map((row) => `${row.name} (about ₹${row.estimated_cost.toLocaleString("en-IN")} per person)`);
    return {
      answer: `Easy on the wallet, based on PARYATAK's estimates: ${cheapest.join("; ")}. Use the AI Planner to set your own budget and see a day-by-day cost split.`,
    };
  }

  if (focus) {
    const highlights = focus.highlights.slice(0, 4).join(", ");
    return {
      answer: `${focus.name}, ${focus.state}: ${focus.summary} Best time to visit is ${focus.best_time}, a comfortable trip takes about ${focus.recommended_days} days and the estimated cost is around ₹${focus.estimated_cost.toLocaleString("en-IN")} per person. Do not miss ${highlights}.`,
    };
  }

  const popular = rows.slice(0, 5).map((row) => `${row.name} (${row.state})`);
  return {
    answer: `I can help with any destination on PARYATAK. Popular starting points: ${popular.join(", ")}. Ask me about timings, food, crowds, budgets or what to do in a few hours.`,
  };
}
