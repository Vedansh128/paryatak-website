import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { ExternalLink, MapPin, Route as RouteIcon, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { destinationsQuery, formatInr } from "@/lib/destinations-query";
import { businessesQuery, experiencesQuery } from "@/lib/catalog-query";

export const Route = createFileRoute("/map")({
  head: () => ({
    meta: [
      { title: "Map & smart routes | PARYATAK" },
      {
        name: "description",
        content:
          "See destinations, hidden gems, local experiences and verified businesses on the map, then build an ordered travel route.",
      },
      { property: "og:title", content: "Map & smart routes | PARYATAK" },
      {
        property: "og:description",
        content: "Plot places on the map and generate an ordered route with directions.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: MapPage,
});

type Pin = {
  key: string;
  name: string;
  detail: string;
  kind: "Destination" | "Hidden gem" | "Experience" | "Business";
  lat: number | null;
  lng: number | null;
  to?: { path: "/destination/$slug"; slug: string } | { path: "/experience/$id"; id: string };
};

const KINDS = ["Destination", "Hidden gem", "Experience", "Business"] as const;

function mapsPlaceUrl(pin: Pin) {
  if (pin.lat != null && pin.lng != null) {
    return `https://www.google.com/maps/search/?api=1&query=${pin.lat},${pin.lng}`;
  }
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(pin.name)}`;
}

function MapPage() {
  const destinations = useQuery(destinationsQuery);
  const experiences = useQuery(experiencesQuery);
  const businesses = useQuery(businessesQuery);
  const [term, setTerm] = useState("");
  const [kinds, setKinds] = useState<string[]>([...KINDS]);
  const [routeKeys, setRouteKeys] = useState<string[]>([]);

  const pins = useMemo<Pin[]>(() => {
    const list: Pin[] = [];
    for (const item of destinations.data ?? []) {
      list.push({
        key: `d-${item.slug}`,
        name: item.name,
        detail: `${item.state} · ${formatInr(item.estimated_cost)} · crowd ${item.crowd_score}/100`,
        kind: item.is_hidden_gem ? "Hidden gem" : "Destination",
        lat: item.lat,
        lng: item.lng,
        to: { path: "/destination/$slug", slug: item.slug },
      });
    }
    for (const item of experiences.data ?? []) {
      list.push({
        key: `e-${item.id}`,
        name: item.name,
        detail: `${item.location} · ${formatInr(item.price)} · ${item.duration}`,
        kind: "Experience",
        lat: item.lat,
        lng: item.lng,
        to: { path: "/experience/$id", id: item.id },
      });
    }
    for (const item of businesses.data ?? []) {
      list.push({
        key: `b-${item.id}`,
        name: item.name,
        detail: `${item.category} · ${item.city}, ${item.state}`,
        kind: "Business",
        lat: item.lat,
        lng: item.lng,
      });
    }
    return list;
  }, [destinations.data, experiences.data, businesses.data]);

  const filtered = pins.filter((pin) => {
    if (!kinds.includes(pin.kind)) return false;
    if (!term.trim()) return true;
    const query = term.trim().toLowerCase();
    return pin.name.toLowerCase().includes(query) || pin.detail.toLowerCase().includes(query);
  });

  const routePins = routeKeys
    .map((key) => pins.find((pin) => pin.key === key))
    .filter((pin): pin is Pin => Boolean(pin));

  const orderedRoute = useMemo(() => {
    const withCoords = routePins.filter((pin) => pin.lat != null && pin.lng != null);
    if (withCoords.length < 2) return withCoords;
    const remaining = [...withCoords];
    const ordered = [remaining.shift()!];
    while (remaining.length > 0) {
      const last = ordered[ordered.length - 1]!;
      let bestIndex = 0;
      let bestDistance = Number.POSITIVE_INFINITY;
      remaining.forEach((candidate, index) => {
        const distance =
          (candidate.lat! - last.lat!) ** 2 + (candidate.lng! - last.lng!) ** 2;
        if (distance < bestDistance) {
          bestDistance = distance;
          bestIndex = index;
        }
      });
      ordered.push(remaining.splice(bestIndex, 1)[0]!);
    }
    return ordered;
  }, [routePins]);

  const directionsUrl = useMemo(() => {
    if (orderedRoute.length < 2) return null;
    const points = orderedRoute.map((pin) => `${pin.lat},${pin.lng}`);
    const origin = points[0];
    const destination = points[points.length - 1];
    const waypoints = points.slice(1, -1).join("|");
    return `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${destination}${
      waypoints ? `&waypoints=${encodeURIComponent(waypoints)}` : ""
    }&travelmode=driving`;
  }, [orderedRoute]);

  const loading = destinations.isLoading || experiences.isLoading || businesses.isLoading;

  function toggleKind(kind: string) {
    setKinds((current) =>
      current.includes(kind) ? current.filter((item) => item !== kind) : [...current, kind],
    );
  }

  function toggleRoute(key: string) {
    setRouteKeys((current) =>
      current.includes(key) ? current.filter((item) => item !== key) : [...current, key],
    );
  }

  return (
    <div className="container-page py-12">
      <header className="max-w-3xl">
        <h1 className="font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
          Map & smart routes
        </h1>
        <p className="mt-4 text-lg text-muted-foreground">
          Browse every place on PARYATAK with its coordinates, open any of them on the map, and
          build an ordered route across multiple stops.
        </p>
      </header>

      <div className="mt-8 flex flex-col gap-4 rounded-3xl border border-border bg-card p-6 shadow-card lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            aria-label="Search places on the map"
            placeholder="Search a destination, experience or business"
            value={term}
            onChange={(event) => setTerm(event.target.value)}
            className="pl-9"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {KINDS.map((kind) => (
            <button
              key={kind}
              type="button"
              onClick={() => toggleKind(kind)}
              aria-pressed={kinds.includes(kind)}
              className={`rounded-full border px-4 py-1.5 text-sm font-semibold transition ${
                kinds.includes(kind)
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-surface text-muted-foreground hover:border-primary/40"
              }`}
            >
              {kind}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1.6fr_1fr]">
        <section>
          <h2 className="text-xl font-bold">
            {loading ? "Loading places" : `${filtered.length} places`}
          </h2>
          {loading ? (
            <div className="mt-4 space-y-3">
              {[0, 1, 2, 3].map((index) => (
                <Skeleton key={index} className="h-24 rounded-2xl" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <p className="mt-4 rounded-2xl border border-border bg-card p-6 text-muted-foreground">
              Nothing matches that search. Try a different name or turn a filter back on.
            </p>
          ) : (
            <ul className="mt-4 space-y-3">
              {filtered.map((pin) => (
                <li
                  key={pin.key}
                  className="flex flex-wrap items-center gap-4 rounded-2xl border border-border bg-card p-5 shadow-soft transition hover:shadow-card"
                >
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-primary/10 text-primary">
                    <MapPin className="size-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-[12rem] flex-1">
                    <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
                      {pin.kind}
                    </p>
                    <h3 className="font-bold">
                      {pin.to && pin.to.path === "/destination/$slug" ? (
                        <Link to="/destination/$slug" params={{ slug: pin.to.slug }}>
                          {pin.name}
                        </Link>
                      ) : pin.to && pin.to.path === "/experience/$id" ? (
                        <Link to="/experience/$id" params={{ id: pin.to.id }}>
                          {pin.name}
                        </Link>
                      ) : (
                        pin.name
                      )}
                    </h3>
                    <p className="text-sm text-muted-foreground">{pin.detail}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button asChild variant="brandOutline" size="sm">
                      <a href={mapsPlaceUrl(pin)} target="_blank" rel="noreferrer">
                        Directions
                        <ExternalLink className="size-3.5" aria-hidden="true" />
                      </a>
                    </Button>
                    <Button
                      variant={routeKeys.includes(pin.key) ? "hero" : "secondary"}
                      size="sm"
                      onClick={() => toggleRoute(pin.key)}
                    >
                      {routeKeys.includes(pin.key) ? "In route" : "Add to route"}
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-3xl border border-border bg-card p-6 shadow-card">
            <h2 className="inline-flex items-center gap-2 text-xl font-bold">
              <RouteIcon className="size-5 text-primary" aria-hidden="true" />
              Smart route
            </h2>
            {routePins.length === 0 ? (
              <p className="mt-3 text-sm text-muted-foreground">
                Add two or more places and PARYATAK orders them into the shortest sensible driving
                route using their coordinates.
              </p>
            ) : (
              <>
                <ol className="mt-4 space-y-3">
                  {(orderedRoute.length > 0 ? orderedRoute : routePins).map((pin, index) => (
                    <li key={pin.key} className="flex items-start gap-3">
                      <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                        {index + 1}
                      </span>
                      <div className="flex-1">
                        <p className="font-semibold">{pin.name}</p>
                        <p className="text-xs text-muted-foreground">{pin.kind}</p>
                      </div>
                      <button
                        type="button"
                        className="text-xs font-semibold text-muted-foreground underline"
                        onClick={() => toggleRoute(pin.key)}
                      >
                        Remove
                      </button>
                    </li>
                  ))}
                </ol>

                {directionsUrl ? (
                  <Button asChild variant="hero" className="mt-5 w-full">
                    <a href={directionsUrl} target="_blank" rel="noreferrer">
                      Open route directions
                      <ExternalLink className="size-4" aria-hidden="true" />
                    </a>
                  </Button>
                ) : (
                  <p className="mt-4 text-sm text-muted-foreground">
                    Add at least two places with coordinates to generate directions.
                  </p>
                )}
                <Button
                  variant="ghost"
                  className="mt-2 w-full"
                  onClick={() => setRouteKeys([])}
                >
                  Clear route
                </Button>
              </>
            )}
            <p className="mt-5 text-xs text-muted-foreground">
              Ordering is calculated from PARYATAK's stored coordinates. Directions open in Google
              Maps.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
