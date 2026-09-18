import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import {
  ArrowRight,
  CloudSun,
  Compass,
  Heart,
  MapPinned,
  Search,
  Sparkles,
  Store,
  Wallet,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DestinationCard } from "@/components/destinations/DestinationCard";
import { CrowdBadge } from "@/components/destinations/CrowdBadge";
import { destinationsQuery, formatInr } from "@/lib/destinations-query";

export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(destinationsQuery),
  head: () => ({
    meta: [
      { title: "PARYATAK | Discover. Plan. Experience." },
      {
        name: "description",
        content:
          "Explore India's destinations, discover hidden gems and plan trips that fit your budget with PARYATAK.",
      },
      { property: "og:title", content: "PARYATAK | Discover. Plan. Experience." },
      {
        property: "og:description",
        content:
          "Discover destinations, find less-crowded places and support local tourism businesses across India.",
      },
    ],
  }),
  component: Home,
});

const STEPS = [
  { n: "01", title: "Tell us what you want", body: "Destination, days, budget and interests." },
  { n: "02", title: "PARYATAK plans your journey", body: "A day-by-day itinerary with costs." },
  { n: "03", title: "Discover beyond the crowd", body: "Hidden places and local experiences." },
  { n: "04", title: "Travel smarter", body: "Weather-aware plans and local contacts." },
];

const LOCAL_CARDS = [
  { title: "Local guides", body: "People who grew up with the place they show you." },
  { title: "Homestays", body: "Family-run stays instead of anonymous rooms." },
  { title: "Restaurants", body: "Kitchens cooking the region, not a generic menu." },
  { title: "Artisans", body: "Potters, weavers and mask-makers selling direct." },
  { title: "Experience providers", body: "Village walks, cooking classes, photo trails." },
];

function Home() {
  const { data: destinations } = useSuspenseQuery(destinationsQuery);
  const navigate = useNavigate();
  const [term, setTerm] = useState("");

  const suggestions = useMemo(() => {
    const q = term.trim().toLowerCase();
    if (q.length < 1) return [];
    return destinations
      .filter(
        (d) =>
          d.name.toLowerCase().includes(q) ||
          d.state.toLowerCase().includes(q) ||
          d.categories.some((c) => c.toLowerCase().includes(q)),
      )
      .slice(0, 5);
  }, [destinations, term]);

  const popular = destinations.filter((d) => !d.is_hidden_gem).slice(0, 8);
  const gems = destinations.filter((d) => d.is_hidden_gem).slice(0, 3);
  const spotlight = popular[0];

  return (
    <div>
      {/* Hero */}
      <section className="relative isolate overflow-hidden">
        <img
          src="/images/hero.jpg"
          alt="Indian heritage palace beside a lake at golden hour"
          width={1920}
          height={1088}
          className="absolute inset-0 -z-10 size-full object-cover"
        />
        <div className="absolute inset-0 -z-10 bg-ink/65" />
        <div className="container-page py-24 md:py-32">
          <div className="max-w-2xl animate-slide-up">
            <span className="inline-flex items-center gap-2 rounded-full bg-primary-foreground/12 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-ink-foreground backdrop-blur">
              <Sparkles className="size-3.5" aria-hidden="true" />
              Smart tourism for India
            </span>
            <h1 className="mt-5 text-4xl font-extrabold leading-[1.05] text-ink-foreground sm:text-5xl md:text-6xl">
              Discover. Plan. Experience.
            </h1>
            <p className="mt-5 max-w-xl text-lg text-ink-foreground/85">
              Explore India's destinations, discover hidden gems, build personalised trips, and
              experience tourism beyond the usual tourist routes.
            </p>

            <form
              className="relative mt-8 max-w-xl"
              onSubmit={(event) => {
                event.preventDefault();
                const q = term.trim();
                navigate({ to: "/explore", search: q ? { q } : {} });
              }}
            >
              <label htmlFor="hero-search" className="sr-only">
                Where do you want to go?
              </label>
              <div className="flex items-center gap-2 rounded-2xl bg-surface p-2 shadow-lift">
                <Search className="ml-2 size-5 text-muted-foreground" aria-hidden="true" />
                <Input
                  id="hero-search"
                  value={term}
                  onChange={(event) => setTerm(event.target.value)}
                  placeholder="Where do you want to go?"
                  className="h-11 border-0 bg-transparent text-base shadow-none focus-visible:ring-0"
                  autoComplete="off"
                />
                <Button type="submit" variant="hero" size="lg">
                  Search
                </Button>
              </div>

              {suggestions.length > 0 ? (
                <ul className="absolute z-20 mt-2 w-full overflow-hidden rounded-2xl border border-border bg-surface shadow-lift">
                  {suggestions.map((item) => (
                    <li key={item.id}>
                      <Link
                        to="/destination/$slug"
                        params={{ slug: item.slug }}
                        className="flex items-center justify-between gap-3 px-4 py-3 text-sm hover:bg-primary-soft"
                      >
                        <span className="font-semibold">{item.name}</span>
                        <span className="text-muted-foreground">{item.state}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : null}
            </form>

            <div className="mt-6 flex flex-wrap gap-3">
              <Button asChild variant="accent" size="xl">
                <Link to="/explore">Explore destinations</Link>
              </Button>
              <Button asChild variant="onDark" size="xl">
                <Link to="/hidden-gems">Find hidden gems</Link>
              </Button>
            </div>
          </div>

          {spotlight ? (
            <div className="mt-14 grid max-w-3xl gap-3 sm:grid-cols-3">
              <div className="glass-panel rounded-2xl p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Best time
                </p>
                <p className="mt-1 flex items-center gap-2 text-sm font-semibold text-foreground">
                  <CloudSun className="size-4 text-primary" aria-hidden="true" />
                  {spotlight.best_time}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">in {spotlight.name}</p>
              </div>
              <div className="glass-panel rounded-2xl p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Crowd level
                </p>
                <div className="mt-1">
                  <CrowdBadge level={spotlight.crowd_level} score={spotlight.crowd_score} />
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  Based on PARYATAK destination data
                </p>
              </div>
              <div className="glass-panel rounded-2xl p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Estimated budget
                </p>
                <p className="mt-1 flex items-center gap-2 text-sm font-semibold text-foreground">
                  <Wallet className="size-4 text-primary" aria-hidden="true" />
                  {formatInr(spotlight.estimated_cost)} per person
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {spotlight.recommended_days} days suggested
                </p>
              </div>
            </div>
          ) : null}
        </div>
      </section>

      {/* Popular destinations */}
      <section className="container-page py-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-3xl font-extrabold">Popular destinations</h2>
            <p className="mt-2 text-muted-foreground">
              The places most travellers start with, with honest crowd levels and costs.
            </p>
          </div>
          <Button asChild variant="brandOutline">
            <Link to="/explore">
              See all destinations <ArrowRight className="size-4" />
            </Link>
          </Button>
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {popular.map((destination) => (
            <DestinationCard key={destination.id} destination={destination} />
          ))}
        </div>
      </section>

      {/* Hidden gems */}
      <section className="bg-primary-soft/60 py-20">
        <div className="container-page">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-3xl font-extrabold">Discover beyond the crowd</h2>
              <p className="mt-2 max-w-2xl text-muted-foreground">
                Quieter places a short hop from the landmarks everyone queues for.
              </p>
            </div>
            <Button asChild variant="hero">
              <Link to="/hidden-gems">
                All hidden gems <ArrowRight className="size-4" />
              </Link>
            </Button>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {gems.map((gem) => (
              <article
                key={gem.id}
                className="overflow-hidden rounded-2xl border border-border bg-card shadow-card"
              >
                <img
                  src={gem.image}
                  alt={`${gem.name}, ${gem.state}`}
                  loading="lazy"
                  width={1024}
                  height={768}
                  className="aspect-16/10 w-full object-cover"
                />
                <div className="space-y-3 p-5">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-lg font-bold">{gem.name}</h3>
                    <CrowdBadge level={gem.crowd_level} />
                  </div>
                  <p className="text-sm text-muted-foreground">{gem.why_visit}</p>
                  <p className="text-xs font-semibold uppercase tracking-wide text-primary">
                    {gem.distance_note}
                  </p>
                  <Link
                    to="/destination/$slug"
                    params={{ slug: gem.slug }}
                    className="inline-flex text-sm font-semibold text-primary hover:underline"
                  >
                    Open details
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="container-page py-20">
        <h2 className="text-3xl font-extrabold">How PARYATAK works</h2>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step) => (
            <div
              key={step.n}
              className="rounded-2xl border border-border bg-card p-6 shadow-soft transition-shadow hover:shadow-card"
            >
              <span className="text-sm font-extrabold text-accent">{step.n}</span>
              <h3 className="mt-2 text-lg font-bold">{step.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{step.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Local tourism */}
      <section className="bg-ink py-20 text-ink-foreground">
        <div className="container-page">
          <h2 className="max-w-3xl text-3xl font-extrabold">
            Tourism should benefit the people who make a place special.
          </h2>
          <p className="mt-3 max-w-2xl text-ink-foreground/75">
            PARYATAK connects travellers with local businesses and experiences that deserve to be
            discovered.
          </p>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {LOCAL_CARDS.map((card) => (
              <div
                key={card.title}
                className="rounded-2xl border border-ink-foreground/12 bg-ink-foreground/5 p-5"
              >
                <Store className="size-5 text-accent" aria-hidden="true" />
                <h3 className="mt-3 font-bold">{card.title}</h3>
                <p className="mt-1 text-sm text-ink-foreground/70">{card.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="container-page py-20">
        <div className="rounded-3xl gradient-brand px-8 py-14 text-center text-primary-foreground shadow-lift">
          <Compass className="mx-auto size-8" aria-hidden="true" />
          <h2 className="mt-4 text-3xl font-extrabold">Start with one destination</h2>
          <p className="mx-auto mt-3 max-w-xl text-primary-foreground/85">
            Browse {destinations.length} destinations and hidden gems across India, with crowd
            levels, costs and the best time to visit.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Button asChild variant="accent" size="xl">
              <Link to="/explore">Explore destinations</Link>
            </Button>
            <Button asChild variant="onDark" size="xl">
              <Link to="/hidden-gems">
                <Heart className="size-4" /> Discover hidden gems
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <p className="container-page pb-4 text-center text-xs text-muted-foreground">
        <MapPinned className="mr-1 inline size-3" aria-hidden="true" />
        Costs and crowd levels are estimates from PARYATAK destination data.
      </p>
    </div>
  );
}
