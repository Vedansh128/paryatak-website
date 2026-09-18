import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { BadgeCheck, Clock, MapPin, Search, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FavoriteButton } from "@/components/destinations/FavoriteButton";
import { businessesQuery, experiencesQuery, EXPERIENCE_CATEGORIES } from "@/lib/catalog-query";
import { formatInr } from "@/lib/destinations-query";

export const Route = createFileRoute("/experiences")({
  loader: async ({ context }) => {
    await Promise.all([
      context.queryClient.ensureQueryData(experiencesQuery),
      context.queryClient.ensureQueryData(businessesQuery),
    ]);
  },
  head: () => ({
    meta: [
      { title: "Local experiences | PARYATAK" },
      {
        name: "description",
        content:
          "Cooking classes, village walks, craft workshops and guided trails hosted by local people across India.",
      },
      { property: "og:title", content: "Experience India like a local | PARYATAK" },
      {
        property: "og:description",
        content: "Book experiences directly with local hosts, guides and artisans.",
      },
    ],
  }),
  component: Experiences,
});

function Experiences() {
  const { data: experiences } = useSuspenseQuery(experiencesQuery);
  const { data: businesses } = useSuspenseQuery(businessesQuery);
  const [term, setTerm] = useState("");
  const [category, setCategory] = useState("all");

  const byId = useMemo(
    () => new Map(businesses.map((business) => [business.id, business])),
    [businesses],
  );

  const results = useMemo(() => {
    const q = term.trim().toLowerCase();
    return experiences.filter((item) => {
      const matches =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.location.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return matches && (category === "all" || item.category === category);
    });
  }, [experiences, term, category]);

  return (
    <div className="container-page py-12">
      <header className="max-w-3xl">
        <h1 className="text-4xl font-extrabold">Experience India like a local</h1>
        <p className="mt-3 text-muted-foreground">
          Every experience here is run by a local host, guide, cook or artisan — you book with them
          directly.
        </p>
      </header>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <div className="flex flex-1 items-center gap-2 rounded-xl border border-border bg-surface px-3 shadow-soft">
          <Search className="size-4 text-muted-foreground" aria-hidden="true" />
          <label htmlFor="exp-search" className="sr-only">
            Search experiences
          </label>
          <Input
            id="exp-search"
            value={term}
            onChange={(event) => setTerm(event.target.value)}
            placeholder="Search cooking classes, walks, workshops"
            className="h-11 border-0 bg-transparent shadow-none focus-visible:ring-0"
          />
        </div>
        <div>
          <label htmlFor="exp-category" className="sr-only">
            Category
          </label>
          <select
            id="exp-category"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            className="h-11 w-full rounded-lg border border-input bg-surface px-3 text-sm shadow-soft sm:w-56"
          >
            <option value="all">All categories</option>
            {EXPERIENCE_CATEGORIES.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>
      </div>

      <p className="mt-6 text-sm text-muted-foreground">
        {results.length} {results.length === 1 ? "experience" : "experiences"} available
      </p>

      {results.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-border bg-card p-12 text-center">
          <h2 className="text-lg font-bold">No experiences match that search</h2>
          <Button
            className="mt-5"
            variant="brandOutline"
            onClick={() => {
              setTerm("");
              setCategory("all");
            }}
          >
            Clear filters
          </Button>
        </div>
      ) : (
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((experience) => {
            const provider = byId.get(experience.business_id);
            return (
              <article
                key={experience.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-card transition-all hover:-translate-y-1 hover:shadow-lift"
              >
                <div className="relative aspect-16/10 overflow-hidden">
                  <img
                    src={experience.image}
                    alt={experience.name}
                    loading="lazy"
                    width={1024}
                    height={768}
                    className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <FavoriteButton
                    type="experience"
                    itemKey={experience.id}
                    label={experience.name}
                    className="absolute right-3 top-3"
                  />
                  <span className="absolute left-3 top-3 rounded-full bg-surface/90 px-2.5 py-1 text-xs font-semibold backdrop-blur">
                    {experience.category}
                  </span>
                </div>

                <div className="flex flex-1 flex-col gap-3 p-5">
                  <h2 className="text-lg font-bold leading-tight">
                    <Link to="/experience/$id" params={{ id: experience.id }}>
                      {experience.name}
                    </Link>
                  </h2>
                  <p className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
                    <MapPin className="size-3.5" aria-hidden="true" />
                    {experience.location}
                  </p>
                  {provider ? (
                    <p className="inline-flex items-center gap-1.5 text-sm">
                      <span className="font-semibold">{provider.name}</span>
                      {provider.verification_status === "Verified" ? (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-success">
                          <BadgeCheck className="size-3.5" aria-hidden="true" /> Verified by PARYATAK
                        </span>
                      ) : null}
                    </p>
                  ) : null}
                  <p className="line-clamp-2 text-sm text-muted-foreground">
                    {experience.description}
                  </p>

                  <div className="mt-auto flex items-center justify-between gap-3 pt-2">
                    <span className="text-sm font-semibold">
                      {formatInr(experience.price)} · {experience.duration}
                    </span>
                    <span className="inline-flex items-center gap-1 text-sm">
                      <Star className="size-3.5 fill-accent text-accent" aria-hidden="true" />
                      {experience.rating}
                    </span>
                  </div>
                  <Button asChild variant="hero" className="mt-2">
                    <Link to="/experience/$id" params={{ id: experience.id }}>
                      View and request
                    </Link>
                  </Button>
                  <p className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Clock className="size-3" aria-hidden="true" />
                    {experience.availability}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
