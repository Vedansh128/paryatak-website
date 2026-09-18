import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

type ReviewRow = Database["public"]["Tables"]["reviews"]["Row"];

export type ReviewSummary = {
  count: number;
  average: number;
  liked: string[];
  complaints: string[];
  popularFor: string[];
  source: "ai" | "aggregate";
};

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

/** Plain aggregation over the review text — never invents opinions. */
function aggregate(rows: ReviewRow[]): ReviewSummary {
  const count = rows.length;
  const average = count
    ? Math.round((rows.reduce((sum, row) => sum + row.rating, 0) / count) * 10) / 10
    : 0;

  const liked = rows
    .filter((row) => row.rating >= 4 && row.comment.trim().length > 0)
    .slice(0, 3)
    .map((row) => row.comment.trim());
  const complaints = rows
    .filter((row) => row.rating <= 3 && row.comment.trim().length > 0)
    .slice(0, 3)
    .map((row) => row.comment.trim());

  const words = new Map<string, number>();
  const stop = new Set([
    "the", "and", "was", "were", "with", "very", "this", "that", "from", "have", "for", "but",
    "you", "your", "our", "not", "are", "had", "his", "her", "they", "them", "there", "here",
    "place", "visit", "visited", "really", "good", "nice", "great", "also", "just", "lot",
  ]);
  for (const row of rows) {
    for (const raw of row.comment.toLowerCase().split(/[^a-z]+/)) {
      if (raw.length < 4 || stop.has(raw)) continue;
      words.set(raw, (words.get(raw) ?? 0) + 1);
    }
  }
  const popularFor = [...words.entries()]
    .filter(([, n]) => n > 1)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([word]) => word);

  return { count, average, liked, complaints, popularFor, source: "aggregate" };
}

async function aiSummary(rows: ReviewRow[], name: string): Promise<ReviewSummary | null> {
  const apiKey = process.env["LOVABLE_API_KEY"];
  if (!apiKey || rows.length < 2) return null;

  try {
    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Lovable-API-Key": apiKey,
        "X-Lovable-AIG-SDK": "fetch",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          {
            role: "system",
            content:
              "You summarise real visitor reviews. Use ONLY the reviews given. Never invent a review, a fact or a number. Reply as JSON with keys liked, complaints, popularFor — each an array of at most 3 short phrases. Use an empty array when the reviews do not say.",
          },
          {
            role: "user",
            content: `Destination: ${name}\nReviews:\n${rows
              .map((row) => `- (${row.rating}/5) ${row.comment}`)
              .join("\n")}`,
          },
        ],
        response_format: { type: "json_object" },
      }),
    });

    if (!response.ok) return null;
    const payload = (await response.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    const text = payload.choices?.[0]?.message?.content;
    if (!text) return null;
    const parsed = JSON.parse(text) as {
      liked?: unknown;
      complaints?: unknown;
      popularFor?: unknown;
    };
    const list = (value: unknown) =>
      Array.isArray(value)
        ? value.filter((item): item is string => typeof item === "string").slice(0, 3)
        : [];

    const base = aggregate(rows);
    return {
      count: base.count,
      average: base.average,
      liked: list(parsed.liked),
      complaints: list(parsed.complaints),
      popularFor: list(parsed.popularFor),
      source: "ai",
    };
  } catch {
    return null;
  }
}

export const getReviewSummary = createServerFn({ method: "GET" })
  .inputValidator((input: { slug: string; name: string }) => ({
    slug: String(input.slug).slice(0, 120),
    name: String(input.name).slice(0, 120),
  }))
  .handler(async ({ data }): Promise<ReviewSummary> => {
    const { data: rows, error } = await publicClient(
      process.env["SUPABASE_URL"],
      process.env["SUPABASE_PUBLISHABLE_KEY"],
    )
      .from("reviews")
      .select("*")
      .eq("destination_slug", data.slug)
      .order("created_at", { ascending: false })
      .limit(40);
    if (error) throw new Error(error.message);

    const reviews = (rows ?? []) as ReviewRow[];
    if (reviews.length === 0) {
      return { count: 0, average: 0, liked: [], complaints: [], popularFor: [], source: "aggregate" };
    }

    return (await aiSummary(reviews, data.name)) ?? aggregate(reviews);
  });
