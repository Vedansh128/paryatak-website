import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { DestinationCard } from "@/components/destinations/DestinationCard";
import { destinationsQuery, formatInr } from "@/lib/destinations-query";
import { experiencesQuery } from "@/lib/catalog-query";
import { useFavorites } from "@/lib/favorites";

export const Route = createFileRoute("/_authenticated/favorites")({
  head: () => ({
    meta: [
      { title: "Your favourites | PARYATAK" },
      { name: "description", content: "Destinations, hidden gems and experiences you saved." },
      { property: "og:title", content: "Your favourites | PARYATAK" },
      { property: "og:description", content: "Everything you saved on PARYATAK in one place." },
    ],
  }),
  component: FavoritesPage,
});

function FavoritesPage() {
  const { favorites, isLoading } = useFavorites();
  const { data: destinations = [] } = useQuery(destinationsQuery);
  const { data: experiences = [] } = useQuery(experiencesQuery);

  const savedDestinations = destinations.filter((item) =>
    favorites.some((fav) => fav.item_type === "destination" && fav.item_key === item.slug),
  );
  const savedExperiences = experiences.filter((item) =>
    favorites.some((fav) => fav.item_type === "experience" && fav.item_key === item.id),
  );

  return (
    <div className="container-page py-12">
      <h1 className="text-4xl font-extrabold">Your favourites</h1>
      <p className="mt-3 text-muted-foreground">
        Everything you tapped the heart on, ready for your next plan.
      </p>

      {isLoading ? (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[0, 1, 2, 3].map((key) => (
            <Skeleton key={key} className="h-80 rounded-2xl" />
          ))}
        </div>
      ) : favorites.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-border bg-card p-12 text-center">
          <Heart className="mx-auto size-8 text-muted-foreground" aria-hidden="true" />
          <h2 className="mt-4 text-lg font-bold">Nothing saved yet</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Tap the heart on any destination or experience to keep it here.
          </p>
          <Button asChild className="mt-6" variant="hero">
            <Link to="/explore">Explore destinations</Link>
          </Button>
        </div>
      ) : (
        <div className="mt-10 space-y-12">
          {savedDestinations.length > 0 ? (
            <section>
              <h2 className="text-2xl font-bold">Saved places</h2>
              <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {savedDestinations.map((destination) => (
                  <DestinationCard key={destination.id} destination={destination} />
                ))}
              </div>
            </section>
          ) : null}

          {savedExperiences.length > 0 ? (
            <section>
              <h2 className="text-2xl font-bold">Saved experiences</h2>
              <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {savedExperiences.map((experience) => (
                  <Link
                    key={experience.id}
                    to="/experience/$id"
                    params={{ id: experience.id }}
                    className="overflow-hidden rounded-2xl border border-border bg-card shadow-card transition-shadow hover:shadow-lift"
                  >
                    <img
                      src={experience.image}
                      alt={experience.name}
                      loading="lazy"
                      width={1024}
                      height={768}
                      className="aspect-16/10 w-full object-cover"
                    />
                    <div className="space-y-2 p-5">
                      <h3 className="font-bold">{experience.name}</h3>
                      <p className="text-sm text-muted-foreground">{experience.location}</p>
                      <p className="text-sm font-semibold">
                        {formatInr(experience.price)} · {experience.duration}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          ) : null}
        </div>
      )}
    </div>
  );
}
