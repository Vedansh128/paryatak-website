import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { MapPin, Route as RouteIcon, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CrowdBadge } from "@/components/destinations/CrowdBadge";
import { destinationsQuery, formatInr } from "@/lib/destinations-query";

const FILTERS = [
  { value: "all", label: "All gems" },
  { value: "low", label: "Low crowd" },
  { value: "free", label: "Free to visit" },
  { value: "Nature", label: "Nature" },
  { value: "Heritage", label: "Heritage" },
  { value: "Culture", label: "Culture" },
  { value: "Photography", label: "Photography" },
] as const;

export const Route = createFileRoute("/hidden-gems")({
  loader: ({ context }) => context.queryClient.ensureQueryData(destinationsQuery),
  head: () => ({
    meta: [
      { title: "Hidden gems | Discover beyond the crowd — PARYATAK" },
      {
        name: "description",
        content:
          "Lesser-known places near India's famous attractions, with crowd levels, costs and why each one is worth the detour.",
      },
      { property: "og:title", content: "Discover beyond the crowd | PARYATAK" },
      {
        property: "og:description",
        content: "Quieter alternatives near India's most visited attractions.",
      },
    ],
  }),
  component: HiddenGems,
});

function HiddenGems() {
  const { data: destinations } = useSuspenseQuery(destinationsQuery);
  const [filter, setFilter] = useState<string>("all");

  const gems = useMemo(() => destinations.filter((d) => d.is_hidden_gem), [destinations]);

  const results = useMemo(() => {
    if (filter === "all") return gems;
    if (filter === "low") return gems.filter((g) => g.crowd_level === "Low");
    if (filter === "free") return gems.filter((g) => g.is_free);
    return gems.filter((g) => g.categories.includes(filter));
  }, [gems, filter]);

  return (
    <div className="container-page py-12">
      <header className="max-w-3xl">
        <span className="inline-flex items-center gap-2 rounded-full bg-primary-soft px-3 py-1 text-xs font-semibold uppercase tracking-wide text-primary">
          <Sparkles className="size-3.5" aria-hidden="true" />
          Hidden gems
        </span>
        <h1 className="mt-4 text-4xl font-extrabold">Discover beyond the crowd</h1>
        <p className="mt-3 text-muted-foreground">
          Places a short detour from the landmarks everyone visits — often free, almost always
          quieter.
        </p>
      </header>

      <div className="mt-8 flex flex-wrap gap-2">
        {FILTERS.map((option) => (
          <button
            key={option.value}
            type="button"
            onClick={() => setFilter(option.value)}
            aria-pressed={filter === option.value}
            className={`rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${
              filter === option.value
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-surface text-muted-foreground hover:border-primary/40 hover:text-primary"
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>

      {results.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-border bg-card p-12 text-center">
          <h2 className="text-lg font-bold">No hidden gems match this filter yet.</h2>
          <Button className="mt-5" variant="brandOutline" onClick={() => setFilter("all")}>
            Show all gems
          </Button>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((gem) => (
            <article
              key={gem.id}
              className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-card transition-all hover:-translate-y-1 hover:shadow-lift"
            >
              <div className="relative aspect-16/10 overflow-hidden">
                <img
                  src={gem.image}
                  alt={`${gem.name}, ${gem.state}`}
                  loading="lazy"
                  width={1024}
                  height={768}
                  className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                {gem.is_free ? (
                  <span className="absolute left-3 top-3 rounded-full bg-accent px-2.5 py-1 text-xs font-bold text-accent-foreground">
                    Free
                  </span>
                ) : null}
              </div>

              <div className="flex flex-1 flex-col gap-3 p-5">
                <div className="flex items-start justify-between gap-2">
                  <h2 className="text-lg font-bold leading-tight">{gem.name}</h2>
                  <CrowdBadge level={gem.crowd_level} />
                </div>
                <p className="inline-flex items-center gap-1 text-sm text-muted-foreground">
                  <MapPin className="size-3.5" aria-hidden="true" />
                  {gem.state}
                  {gem.near_of ? ` · near ${gem.near_of}` : ""}
                </p>
                <p className="text-sm text-muted-foreground">{gem.summary}</p>
                <p className="rounded-xl bg-primary-soft p-3 text-sm text-foreground">
                  <span className="font-semibold">Why visit: </span>
                  {gem.why_visit}
                </p>
                {gem.distance_note ? (
                  <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-primary">
                    <RouteIcon className="size-3.5" aria-hidden="true" />
                    {gem.distance_note}
                  </p>
                ) : null}
                <div className="mt-auto flex items-center justify-between gap-3 pt-2">
                  <span className="text-sm font-semibold">
                    {gem.is_free ? "No entry fee" : `${formatInr(gem.estimated_cost)} approx`}
                  </span>
                  <Link
                    to="/destination/$slug"
                    params={{ slug: gem.slug }}
                    className="text-sm font-semibold text-primary hover:underline"
                  >
                    Open details
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
