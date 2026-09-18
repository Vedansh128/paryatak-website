import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { CalendarDays, MapPin, Trash2, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { supabase } from "@/integrations/supabase/client";
import { formatInr } from "@/lib/destinations-query";

export const Route = createFileRoute("/_authenticated/my-trips")({
  head: () => ({
    meta: [
      { title: "My trips | PARYATAK" },
      { name: "description", content: "Your saved itineraries, budgets and travel dates." },
      { property: "og:title", content: "My trips | PARYATAK" },
      { property: "og:description", content: "Every trip you planned with PARYATAK." },
    ],
  }),
  component: MyTrips,
});

export function useTrips() {
  return useQuery({
    queryKey: ["trips"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("trips")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw new Error(error.message);
      return data ?? [];
    },
  });
}

function MyTrips() {
  const { data: trips = [], isLoading } = useTrips();
  const queryClient = useQueryClient();

  async function remove(id: string) {
    const { error } = await supabase.from("trips").delete().eq("id", id);
    if (error) {
      toast.error("Could not delete this trip.");
      return;
    }
    toast.success("Trip deleted");
    void queryClient.invalidateQueries({ queryKey: ["trips"] });
  }

  return (
    <div className="container-page py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-extrabold">My trips</h1>
          <p className="mt-3 text-muted-foreground">Saved itineraries with their cost estimates.</p>
        </div>
        <Button asChild variant="hero">
          <Link to="/ai-planner">Plan a new trip</Link>
        </Button>
      </div>

      {isLoading ? (
        <div className="mt-8 space-y-4">
          {[0, 1].map((key) => (
            <Skeleton key={key} className="h-32 rounded-2xl" />
          ))}
        </div>
      ) : trips.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-border bg-card p-12 text-center">
          <h2 className="text-lg font-bold">No trips yet</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Build your first itinerary in under a minute.
          </p>
          <Button asChild className="mt-6" variant="hero">
            <Link to="/ai-planner">Plan my trip</Link>
          </Button>
        </div>
      ) : (
        <ul className="mt-8 space-y-4">
          {trips.map((trip) => (
            <li
              key={trip.id}
              className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-6 shadow-soft sm:flex-row sm:items-center"
            >
              <div className="flex-1">
                <h2 className="text-xl font-bold">
                  {trip.days} days in {trip.destination_name}
                </h2>
                <p className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted-foreground">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="size-3.5" aria-hidden="true" />
                    {trip.travel_style} · {trip.crowd_preference} crowd
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Users className="size-3.5" aria-hidden="true" />
                    {trip.travelers} travellers
                  </span>
                  {trip.start_date ? (
                    <span className="inline-flex items-center gap-1.5">
                      <CalendarDays className="size-3.5" aria-hidden="true" />
                      {trip.start_date}
                      {trip.end_date ? ` → ${trip.end_date}` : ""}
                    </span>
                  ) : null}
                </p>
                <p className="mt-2 text-sm font-semibold">
                  Estimated {formatInr(trip.estimated_cost)} · budget {formatInr(trip.budget)}
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <Button asChild variant="hero">
                  <Link to="/trip/$id" params={{ id: trip.id }}>
                    View trip
                  </Link>
                </Button>
                <Button asChild variant="brandOutline">
                  <Link to="/destination/$slug" params={{ slug: trip.destination_slug }}>
                    Destination
                  </Link>
                </Button>
                <Button
                  variant="ghost"
                  aria-label={`Delete trip to ${trip.destination_name}`}
                  onClick={() => remove(trip.id)}
                >
                  <Trash2 className="size-4 text-destructive" aria-hidden="true" />
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
