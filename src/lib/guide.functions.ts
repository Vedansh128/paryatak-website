import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

type DestinationRow = Database["public"]["Tables"]["destinations"]["Row"];

export type GuideReply = { answer: string; source: "ai" | "database" };

function publicClient(url: string | undefined, key: string | undefined) {
  if (!url || !key) {
    throw new Error("PARYATAK cloud data is temporarily unavailable. Please try again shortly.");
  }
  return createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const headers = new Headers(init?.headers);
        if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) {
          headers.delete("Authorization");
        }
        headers.set("apikey", key);
        return fetch(input, { ...init, headers });
      },
    },
  });
}

function matchDestinations(question: string, rows: DestinationRow[]) {
  const lower = question.toLowerCase();
  return rows.filter(
    (row) => lower.includes(row.name.toLowerCase()) || lower.includes(row.state.toLowerCase()),
  );
}

/** Rule-based answer built only from PARYATAK's own destination data. */
function databaseAnswer(question: string, rows: DestinationRow[]): string {
  const lower = question.toLowerCase();
  const matched = matchDestinations(question, rows);
  const focus = matched[0];

  if (lower.includes("rain")) {
    const place = focus ? focus.name : "your destination";
    return `If it rains in ${place}, switch to indoor plans: museums and palace interiors, a cooking class, a craft workshop or a covered market walk. Keep outdoor viewpoints for the next clear morning.`;
  }

  if (lower.includes("crowd") || lower.includes("less crowded") || lower.includes("quiet")) {
    const quiet = rows
      .filter((row) => row.crowd_level === "Low")
      .slice(0, 5)
      .map((row) => `${row.name} (${row.state}, crowd ${row.crowd_score}/100)`);
    return `Quieter picks based on PARYATAK destination data: ${quiet.join("; ")}. Hidden gems near busy sights are also listed on each destination page.`;
  }

  if (lower.includes("food") || lower.includes("eat")) {
    const place = focus ? focus.name : "the city";
    return `For authentic food in ${place}, eat where locals queue: morning breakfast stalls, a thali place at lunch and a market street in the evening. PARYATAK's Experiences page lists cooking classes and food walks run by local hosts.`;
  }

  if (focus) {
    const highlights = (focus.highlights ?? []).slice(0, 4).join(", ");
    return `${focus.name}, ${focus.state}: ${focus.summary} Best time to visit is ${focus.best_time}, a comfortable trip takes about ${focus.recommended_days} days and the estimated cost is around ₹${focus.estimated_cost.toLocaleString("en-IN")} per person. Do not miss ${highlights}.`;
  }

  const popular = rows.slice(0, 5).map((row) => `${row.name} (${row.state})`);
  return `I can help with any destination on PARYATAK. Popular starting points: ${popular.join(", ")}. Ask me about timings, food, crowds, budgets or what to do in a few hours.`;
}

export const askLocalGuide = createServerFn({ method: "POST" })
  .inputValidator((input: { question: string }) => ({
    question: String(input.question ?? "").slice(0, 600),
  }))
  .handler(async ({ data }): Promise<GuideReply> => {
    const { data: rows } = await publicClient(
      process.env["SUPABASE_URL"],
      process.env["SUPABASE_PUBLISHABLE_KEY"],
    )
      .from("destinations")
      .select("*")
      .order("popularity", { ascending: false });
    const destinations = (rows ?? []) as DestinationRow[];

    const apiKey = process.env["LOVABLE_API_KEY"];
    if (apiKey) {
      try {
        const context = (matchDestinations(data.question, destinations).length > 0
          ? matchDestinations(data.question, destinations)
          : destinations.slice(0, 12)
        )
          .map(
            (row) =>
              `${row.name} (${row.state}) — ${row.summary} Best time: ${row.best_time}. Crowd: ${row.crowd_level} ${row.crowd_score}/100. Approx cost: ₹${row.estimated_cost}. Highlights: ${(row.highlights ?? []).join(", ")}.`,
          )
          .join("\n");

        const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${apiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model: "google/gemini-2.5-flash",
            messages: [
              {
                role: "system",
                content:
                  "You are PARYATAK's local travel guide for India. Answer in under 130 words, warm and practical. Use ONLY the destination data provided. Never invent reviews, prices, phone numbers or claims of live/real-time data.",
              },
              { role: "user", content: `Destination data:\n${context}\n\nQuestion: ${data.question}` },
            ],
          }),
        });

        if (response.ok) {
          const payload = (await response.json()) as {
            choices?: { message?: { content?: string } }[];
          };
          const answer = payload.choices?.[0]?.message?.content?.trim();
          if (answer) return { answer, source: "ai" };
        }
      } catch {
        // fall through to the database answer
      }
    }

    return { answer: databaseAnswer(data.question, destinations), source: "database" };
  });
