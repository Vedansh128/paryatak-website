import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { Search, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DestinationCard } from "@/components/destinations/DestinationCard";
import {
  CATEGORIES,
  CROWD_LEVELS,
  TRAVEL_STYLES,
  destinationsQuery,
  formatInr,
} from "@/lib/destinations-query";

type Search = { q?: string | undefined; category?: string | undefined };

const SORTS = [
  { value: "recommended", label: "Recommended" },
  { value: "rating", label: "Rating" },
  { value: "cost", label: "Lowest cost" },
  { value: "crowd", label: "Low crowd" },
  { value: "popular", label: "Most popular" },
] as const;

const BUDGETS = [
  { value: "any", label: "Any budget", max: Number.POSITIVE_INFINITY },
  { value: "5000", label: "Under ₹5,000", max: 5000 },
  { value: "10000", label: "Under ₹10,000", max: 10000 },
  { value: "15000", label: "Under ₹15,000", max: 15000 },
] as const;

export const Route = createFileRoute("/explore")({
  validateSearch: (search: Record<string, unknown>): Search => ({
    q: typeof search["q"] === "string" && search["q"] ? String(search["q"]) : undefined,
    category:
      typeof search["category"] === "string" && search["category"]
        ? String(search["category"])
        : undefined,
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(destinationsQuery),
  head: () => ({
    meta: [
      { title: "Explore destinations | PARYATAK" },
      {
        name: "description",
        content:
          "Search and filter Indian destinations by state, budget, category, crowd level and travel style.",
      },
      { property: "og:title", content: "Explore destinations | PARYATAK" },
      {
        property: "og:description",
        content: "Filter Indian destinations by budget, category, crowd level and travel style.",
      },
    ],
  }),
  component: Explore,
});

function Explore() {
  const { data: destinations } = useSuspenseQuery(destinationsQuery);
  const search = Route.useSearch();

  const [term, setTerm] = useState(search.q ?? "");
  const [state, setState] = useState("all");
  const [category, setCategory] = useState(search.category ?? "all");
  const [crowd, setCrowd] = useState("all");
  const [style, setStyle] = useState("all");
  const [budget, setBudget] = useState("any");
  const [minRating, setMinRating] = useState("0");
  const [sort, setSort] = useState<string>("recommended");
  const [showFilters, setShowFilters] = useState(false);

  const states = useMemo(
    () => Array.from(new Set(destinations.map((d) => d.state))).sort(),
    [destinations],
  );

  const results = useMemo(() => {
    const q = term.trim().toLowerCase();
    const maxBudget = BUDGETS.find((b) => b.value === budget)?.max ?? Number.POSITIVE_INFINITY;

    const filtered = destinations.filter((d) => {
      const matchesTerm =
        !q ||
        d.name.toLowerCase().includes(q) ||
        d.state.toLowerCase().includes(q) ||
        d.summary.toLowerCase().includes(q) ||
        d.categories.some((c) => c.toLowerCase().includes(q));

      return (
        matchesTerm &&
        (state === "all" || d.state === state) &&
        (category === "all" || d.categories.includes(category)) &&
        (crowd === "all" || d.crowd_level === crowd) &&
        (style === "all" || d.travel_styles.includes(style)) &&
        d.estimated_cost <= maxBudget &&
        Number(d.rating) >= Number(minRating)
      );
    });

    const sorted = [...filtered];
    if (sort === "rating") sorted.sort((a, b) => Number(b.rating) - Number(a.rating));
    if (sort === "cost") sorted.sort((a, b) => a.estimated_cost - b.estimated_cost);
    if (sort === "crowd") sorted.sort((a, b) => a.crowd_score - b.crowd_score);
    if (sort === "popular") sorted.sort((a, b) => b.popularity - a.popularity);
    if (sort === "recommended")
      sorted.sort(
        (a, b) => Number(b.rating) * 20 - b.crowd_score / 4 - (Number(a.rating) * 20 - a.crowd_score / 4),
      );
    return sorted;
  }, [destinations, term, state, category, crowd, style, budget, minRating, sort]);

  const selectClass =
    "h-10 w-full rounded-lg border border-input bg-surface px-3 text-sm text-foreground shadow-soft";

  return (
    <div className="container-page py-12">
      <header>
        <h1 className="text-4xl font-extrabold">Explore India</h1>
        <p className="mt-3 max-w-2xl text-muted-foreground">
          {destinations.length} destinations and hidden gems, filtered the way you actually travel.
        </p>
      </header>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <div className="flex flex-1 items-center gap-2 rounded-xl border border-border bg-surface px-3 shadow-soft">
          <Search className="size-4 text-muted-foreground" aria-hidden="true" />
          <label htmlFor="explore-search" className="sr-only">
            Search destinations
          </label>
          <Input
            id="explore-search"
            value={term}
            onChange={(event) => setTerm(event.target.value)}
            placeholder="Search by name, state or category"
            className="h-11 border-0 bg-transparent shadow-none focus-visible:ring-0"
          />
        </div>
        <Button
          variant="brandOutline"
          size="lg"
          className="sm:w-auto"
          onClick={() => setShowFilters((value) => !value)}
          aria-expanded={showFilters}
        >
          <SlidersHorizontal className="size-4" /> Filters
        </Button>
        <div>
          <label htmlFor="sort" className="sr-only">
            Sort results
          </label>
          <select
            id="sort"
            className={selectClass + " sm:w-48"}
            value={sort}
            onChange={(event) => setSort(event.target.value)}
          >
            {SORTS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div
        className={`mt-4 grid gap-3 rounded-2xl border border-border bg-card p-4 shadow-soft sm:grid-cols-2 lg:grid-cols-6 ${
          showFilters ? "grid" : "hidden lg:grid"
        }`}
      >
        <div>
          <label htmlFor="f-state" className="text-xs font-semibold text-muted-foreground">
            State
          </label>
          <select
            id="f-state"
            className={selectClass}
            value={state}
            onChange={(e) => setState(e.target.value)}
          >
            <option value="all">All states</option>
            {states.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="f-category" className="text-xs font-semibold text-muted-foreground">
            Category
          </label>
          <select
            id="f-category"
            className={selectClass}
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="all">All categories</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="f-budget" className="text-xs font-semibold text-muted-foreground">
            Budget
          </label>
          <select
            id="f-budget"
            className={selectClass}
            value={budget}
            onChange={(e) => setBudget(e.target.value)}
          >
            {BUDGETS.map((b) => (
              <option key={b.value} value={b.value}>
                {b.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="f-crowd" className="text-xs font-semibold text-muted-foreground">
            Crowd level
          </label>
          <select
            id="f-crowd"
            className={selectClass}
            value={crowd}
            onChange={(e) => setCrowd(e.target.value)}
          >
            <option value="all">Any crowd</option>
            {CROWD_LEVELS.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="f-style" className="text-xs font-semibold text-muted-foreground">
            Travel style
          </label>
          <select
            id="f-style"
            className={selectClass}
            value={style}
            onChange={(e) => setStyle(e.target.value)}
          >
            <option value="all">Any style</option>
            {TRAVEL_STYLES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="f-rating" className="text-xs font-semibold text-muted-foreground">
            Minimum rating
          </label>
          <select
            id="f-rating"
            className={selectClass}
            value={minRating}
            onChange={(e) => setMinRating(e.target.value)}
          >
            <option value="0">Any rating</option>
            <option value="4">4.0+</option>
            <option value="4.5">4.5+</option>
            <option value="4.7">4.7+</option>
          </select>
        </div>
      </div>

      <p className="mt-6 text-sm text-muted-foreground">
        {results.length} {results.length === 1 ? "place" : "places"} match
        {results.length > 0
          ? ` · cheapest from ${formatInr(Math.min(...results.map((r) => r.estimated_cost)))}`
          : ""}
      </p>

      {results.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-border bg-card p-12 text-center">
          <h2 className="text-lg font-bold">No destinations found. Try another search.</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Clear a filter or search a different state, like Rajasthan or Kerala.
          </p>
          <Button
            className="mt-5"
            variant="brandOutline"
            onClick={() => {
              setTerm("");
              setState("all");
              setCategory("all");
              setCrowd("all");
              setStyle("all");
              setBudget("any");
              setMinRating("0");
            }}
          >
            Reset filters
          </Button>
        </div>
      ) : (
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {results.map((destination) => (
            <DestinationCard key={destination.id} destination={destination} />
          ))}
        </div>
      )}

      <p className="mt-10 text-sm text-muted-foreground">
        Looking for quieter places?{" "}
        <Link to="/hidden-gems" className="font-semibold text-primary hover:underline">
          Discover beyond the crowd
        </Link>
      </p>
    </div>
  );
}
