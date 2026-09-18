import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { CalendarDays, Clock, MapPin, Sparkles, Star, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CrowdBadge } from "@/components/destinations/CrowdBadge";
import { WeatherPanel } from "@/components/destinations/WeatherPanel";
import { ReviewSummary } from "@/components/destinations/ReviewSummary";
import { destinationQuery, destinationsQuery, formatInr } from "@/lib/destinations-query";

export const Route = createFileRoute("/destination/$slug")({
  loader: async ({ context, params }) => {
    const destination = await context.queryClient.ensureQueryData(destinationQuery(params.slug));
    if (!destination) throw notFound();
    void context.queryClient.ensureQueryData(destinationsQuery);
    return { name: destination.name, state: destination.state, summary: destination.summary };
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return {
        meta: [{ title: "Destination unavailable | PARYATAK" }, { name: "robots", content: "noindex" }],
      };
    }
    const title = `${loaderData.name}, ${loaderData.state} | PARYATAK`;
    return {
      meta: [
        { title },
        { name: "description", content: loaderData.summary },
        { property: "og:title", content: title },
        { property: "og:description", content: loaderData.summary },
      ],
    };
  },
  notFoundComponent: DestinationNotFound,
  errorComponent: DestinationError,
  component: DestinationDetail,
});

function DestinationNotFound() {
  return (
    <div className="container-page py-24 text-center">
      <h1 className="text-2xl font-bold">We don't have that destination yet</h1>
      <p className="mt-2 text-muted-foreground">Try browsing the full list instead.</p>
      <Button asChild className="mt-6" variant="hero">
        <Link to="/explore">Explore destinations</Link>
      </Button>
    </div>
  );
}

function DestinationError() {
  return (
    <div className="container-page py-24 text-center">
      <h1 className="text-2xl font-bold">This page didn't load</h1>
      <p className="mt-2 text-muted-foreground">Please refresh, or browse other destinations.</p>
      <Button asChild className="mt-6" variant="hero">
        <Link to="/explore">Explore destinations</Link>
      </Button>
    </div>
  );
}

function DestinationDetail() {
  const { slug } = Route.useParams();
  const { data: destination } = useSuspenseQuery(destinationQuery(slug));
  const { data: all } = useSuspenseQuery(destinationsQuery);

  if (!destination) return <DestinationNotFound />;

  const relatedGems = all.filter(
    (d) => d.is_hidden_gem && d.near_of === destination.name && d.slug !== destination.slug,
  );
  const nearbyPlaces = all.filter(
    (d) => d.state === destination.state && d.slug !== destination.slug,
  );

  return (
    <div>
      <section className="relative isolate">
        <img
          src={destination.image}
          alt={`${destination.name}, ${destination.state}`}
          width={1024}
          height={768}
          className="absolute inset-0 -z-10 size-full object-cover"
        />
        <div className="absolute inset-0 -z-10 bg-ink/60" />
        <div className="container-page py-20 text-ink-foreground">
          <nav aria-label="Breadcrumb" className="text-sm text-ink-foreground/75">
            <Link to="/explore" className="hover:underline">
              Explore
            </Link>
            <span className="px-2">/</span>
            <span>{destination.name}</span>
          </nav>
          {destination.is_hidden_gem ? (
            <span className="mt-4 inline-flex items-center gap-2 rounded-full bg-accent px-3 py-1 text-xs font-bold uppercase tracking-wide text-accent-foreground">
              <Sparkles className="size-3.5" aria-hidden="true" />
              Hidden gem
            </span>
          ) : null}
          <h1 className="mt-4 text-4xl font-extrabold sm:text-5xl">{destination.name}</h1>
          <p className="mt-2 inline-flex items-center gap-1.5 text-ink-foreground/85">
            <MapPin className="size-4" aria-hidden="true" />
            {destination.state}
            {destination.near_of ? ` · near ${destination.near_of}` : ""}
          </p>
          <p className="mt-4 max-w-2xl text-lg text-ink-foreground/85">{destination.summary}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button asChild variant="accent" size="lg">
              <Link to="/hidden-gems">Explore hidden gems</Link>
            </Button>
            <Button asChild variant="onDark" size="lg">
              <Link to="/explore">Back to all destinations</Link>
            </Button>
          </div>
        </div>
      </section>

      <div className="container-page grid gap-10 py-14 lg:grid-cols-[2fr_1fr]">
        <div className="space-y-10">
          <section>
            <h2 className="text-2xl font-bold">About {destination.name}</h2>
            <p className="mt-3 leading-relaxed text-muted-foreground">{destination.description}</p>
            {destination.why_visit ? (
              <p className="mt-4 rounded-xl bg-primary-soft p-4 text-sm">
                <span className="font-semibold">Why visit: </span>
                {destination.why_visit}
              </p>
            ) : null}
          </section>

          {destination.highlights.length > 0 ? (
            <section>
              <h2 className="text-2xl font-bold">Highlights</h2>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {destination.highlights.map((item) => (
                  <li
                    key={item}
                    className="rounded-xl border border-border bg-card p-4 text-sm shadow-soft"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {destination.nearby_places.length > 0 ? (
            <section>
              <h2 className="text-2xl font-bold">Nearby attractions</h2>
              <div className="mt-4 flex flex-wrap gap-2">
                {destination.nearby_places.map((place) => (
                  <span
                    key={place}
                    className="rounded-full border border-border bg-surface px-3 py-1.5 text-sm"
                  >
                    {place}
                  </span>
                ))}
              </div>
            </section>
          ) : null}

          {relatedGems.length > 0 ? (
            <section>
              <h2 className="text-2xl font-bold">Hidden gems near {destination.name}</h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {relatedGems.map((gem) => (
                  <Link
                    key={gem.id}
                    to="/destination/$slug"
                    params={{ slug: gem.slug }}
                    className="group overflow-hidden rounded-2xl border border-border bg-card shadow-soft transition-shadow hover:shadow-card"
                  >
                    <img
                      src={gem.image}
                      alt={gem.name}
                      loading="lazy"
                      width={1024}
                      height={768}
                      className="aspect-16/10 w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="space-y-2 p-4">
                      <h3 className="font-bold">{gem.name}</h3>
                      <p className="text-sm text-muted-foreground">{gem.distance_note}</p>
                      <CrowdBadge level={gem.crowd_level} />
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          ) : null}

          {nearbyPlaces.length > 0 ? (
            <section>
              <h2 className="text-2xl font-bold">More in {destination.state}</h2>
              <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                {nearbyPlaces.slice(0, 6).map((place) => (
                  <li key={place.id}>
                    <Link
                      to="/destination/$slug"
                      params={{ slug: place.slug }}
                      className="flex items-center justify-between rounded-xl border border-border bg-surface px-4 py-3 text-sm hover:border-primary/40"
                    >
                      <span className="font-semibold">{place.name}</span>
                      <span className="text-muted-foreground">
                        {formatInr(place.estimated_cost)}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          <ReviewSummary slug={destination.slug} name={destination.name} />
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:h-fit">
          <WeatherPanel city={destination.name} />
          <div className="rounded-2xl border border-border bg-card p-6 shadow-card">
            <h2 className="text-lg font-bold">Trip snapshot</h2>
            <dl className="mt-4 space-y-4 text-sm">
              <div className="flex items-center justify-between gap-3">
                <dt className="inline-flex items-center gap-2 text-muted-foreground">
                  <Star className="size-4 text-accent" aria-hidden="true" /> Rating
                </dt>
                <dd className="font-semibold">{destination.rating} / 5</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="inline-flex items-center gap-2 text-muted-foreground">
                  <Wallet className="size-4 text-primary" aria-hidden="true" /> Estimated cost
                </dt>
                <dd className="font-semibold">
                  {destination.is_free ? "Free" : formatInr(destination.estimated_cost)}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="inline-flex items-center gap-2 text-muted-foreground">
                  <Clock className="size-4 text-primary" aria-hidden="true" /> Suggested duration
                </dt>
                <dd className="font-semibold">
                  {destination.recommended_days}{" "}
                  {destination.recommended_days === 1 ? "day" : "days"}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="inline-flex items-center gap-2 text-muted-foreground">
                  <CalendarDays className="size-4 text-primary" aria-hidden="true" /> Best time
                </dt>
                <dd className="text-right font-semibold">{destination.best_time}</dd>
              </div>
            </dl>
            <div className="mt-5 border-t border-border pt-4">
              <CrowdBadge level={destination.crowd_level} score={destination.crowd_score} />
              <p className="mt-2 text-xs text-muted-foreground">
                Based on PARYATAK destination data, not a live crowd feed.
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-card p-6 shadow-soft">
            <h2 className="text-lg font-bold">Good for</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {destination.categories.map((category) => (
                <Link
                  key={category}
                  to="/explore"
                  search={{ category }}
                  className="rounded-full bg-primary-soft px-3 py-1.5 text-xs font-semibold text-primary"
                >
                  {category}
                </Link>
              ))}
            </div>
            <h3 className="mt-5 text-sm font-semibold text-muted-foreground">Travel styles</h3>
            <p className="mt-1 text-sm">{destination.travel_styles.join(", ")}</p>
          </div>

          <div className="rounded-2xl border border-border bg-card p-6 shadow-soft">
            <h2 className="text-lg font-bold">Emergency numbers</h2>
            <ul className="mt-3 space-y-2 text-sm">
              <li className="flex justify-between">
                <span className="text-muted-foreground">All emergencies</span>
                <a href="tel:112" className="font-semibold text-primary">
                  112
                </a>
              </li>
              <li className="flex justify-between">
                <span className="text-muted-foreground">Ambulance</span>
                <a href="tel:108" className="font-semibold text-primary">
                  108
                </a>
              </li>
              <li className="flex justify-between">
                <span className="text-muted-foreground">Child helpline</span>
                <a href="tel:1098" className="font-semibold text-primary">
                  1098
                </a>
              </li>
            </ul>
            <p className="mt-3 text-xs text-muted-foreground">
              National numbers. Local contacts for each destination are coming with the emergency
              assistance page.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
