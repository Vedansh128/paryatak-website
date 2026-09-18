import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { CalendarDays, MapPin, Users, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { supabase } from "@/integrations/supabase/client";
import { formatInr } from "@/lib/destinations-query";
import { experiencesQuery } from "@/lib/catalog-query";
import type { CostBreakdown, ItineraryDay } from "@/lib/itinerary";

export const Route = createFileRoute("/_authenticated/trip/$id")({
  head: () => ({
    meta: [
      { title: "Trip details | PARYATAK" },
      { name: "description", content: "Your saved PARYATAK itinerary and cost breakdown." },
      { property: "og:title", content: "Trip details | PARYATAK" },
      { property: "og:description", content: "Your day-by-day plan and estimated costs." },
    ],
  }),
  component: TripDetail,
});

function TripDetail() {
  const { id } = Route.useParams();
  const { data: trip, isLoading } = useQuery({
    queryKey: ["trip", id],
    queryFn: async () => {
      const { data, error } = await supabase.from("trips").select("*").eq("id", id).maybeSingle();
      if (error) throw new Error(error.message);
      return data;
    },
  });
  const { data: experiences = [] } = useQuery(experiencesQuery);

  if (isLoading) {
    return (
      <div className="container-page space-y-4 py-12">
        <Skeleton className="h-10 w-72" />
        <Skeleton className="h-64 rounded-2xl" />
      </div>
    );
  }

  if (!trip) {
    return (
      <div className="container-page py-24 text-center">
        <h1 className="text-2xl font-bold">This trip no longer exists</h1>
        <Button asChild className="mt-6" variant="hero">
          <Link to="/my-trips">Back to my trips</Link>
        </Button>
      </div>
    );
  }

  const itinerary = (trip.itinerary as unknown as ItineraryDay[]) ?? [];
  const breakdown = trip.cost_breakdown as unknown as CostBreakdown;
  const localExperiences = experiences.filter(
    (item) => item.destination_slug === trip.destination_slug,
  );

  return (
    <div className="container-page py-12">
      <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
        <Link to="/my-trips" className="hover:underline">
          My trips
        </Link>
        <span className="px-2">/</span>
        <span>{trip.destination_name}</span>
      </nav>

      <h1 className="mt-4 text-4xl font-extrabold">
        {trip.days} days in {trip.destination_name}
      </h1>
      <p className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <Users className="size-4" aria-hidden="true" />
          {trip.travelers} travellers
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Wallet className="size-4" aria-hidden="true" />
          Budget {formatInr(trip.budget)}
        </span>
        {trip.start_date ? (
          <span className="inline-flex items-center gap-1.5">
            <CalendarDays className="size-4" aria-hidden="true" />
            {trip.start_date}
            {trip.end_date ? ` → ${trip.end_date}` : ""}
          </span>
        ) : null}
        <span className="inline-flex items-center gap-1.5">
          <MapPin className="size-4" aria-hidden="true" />
          {trip.travel_style} · {trip.crowd_preference} crowd
        </span>
      </p>

      <div className="mt-8 grid gap-8 lg:grid-cols-[2fr_1fr]">
        <section>
          <h2 className="text-2xl font-bold">Your itinerary</h2>
          <ol className="mt-5 space-y-4">
            {itinerary.map((day) => (
              <li key={day.day} className="rounded-2xl border border-border bg-card p-5 shadow-soft">
                <h3 className="text-lg font-bold">{day.title}</h3>
                <ul className="mt-3 space-y-3">
                  {day.activities.map((activity, index) => (
                    <li key={`${day.day}-${index}`} className="flex gap-4 text-sm">
                      <span className="w-14 shrink-0 font-bold text-primary">{activity.time}</span>
                      <span>
                        <span className="block font-semibold">{activity.place}</span>
                        <span className="block text-muted-foreground">{activity.note}</span>
                      </span>
                      <span className="ml-auto shrink-0 font-semibold">
                        {formatInr(activity.estimatedCost)}
                      </span>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        </section>

        <aside className="space-y-4">
          <div className="rounded-2xl border border-border bg-card p-6 shadow-card">
            <h2 className="text-lg font-bold">Cost breakdown</h2>
            <p className="mt-3 text-3xl font-extrabold">{formatInr(trip.estimated_cost)}</p>
            <Progress
              className="mt-3"
              value={Math.min(100, Math.round((trip.estimated_cost / Math.max(1, trip.budget)) * 100))}
            />
            <dl className="mt-5 space-y-2 text-sm">
              {(
                [
                  ["Stay", breakdown?.stay ?? 0],
                  ["Transport", breakdown?.transport ?? 0],
                  ["Food", breakdown?.food ?? 0],
                  ["Activities", breakdown?.activities ?? 0],
                  ["Miscellaneous", breakdown?.miscellaneous ?? 0],
                ] as const
              ).map(([label, value]) => (
                <div key={label} className="flex justify-between">
                  <dt className="text-muted-foreground">{label}</dt>
                  <dd className="font-semibold">{formatInr(value)}</dd>
                </div>
              ))}
            </dl>
          </div>

          {localExperiences.length > 0 ? (
            <div className="rounded-2xl border border-border bg-card p-6 shadow-soft">
              <h2 className="text-lg font-bold">Add a local experience</h2>
              <ul className="mt-3 space-y-3 text-sm">
                {localExperiences.slice(0, 4).map((experience) => (
                  <li key={experience.id}>
                    <Link
                      to="/experience/$id"
                      params={{ id: experience.id }}
                      className="flex items-center justify-between gap-3 rounded-xl border border-border px-3 py-2 hover:border-primary/40"
                    >
                      <span className="font-semibold">{experience.name}</span>
                      <span className="text-muted-foreground">{formatInr(experience.price)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          <div className="rounded-2xl border border-border bg-card p-6 shadow-soft">
            <h2 className="text-lg font-bold">Before you go</h2>
            <div className="mt-3 flex flex-col gap-2">
              <Button asChild variant="brandOutline">
                <Link to="/emergency" search={{ destination: trip.destination_slug }}>
                  Emergency contacts
                </Link>
              </Button>
              <Button asChild variant="ghost">
                <Link to="/destination/$slug" params={{ slug: trip.destination_slug }}>
                  Destination guide
                </Link>
              </Button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
