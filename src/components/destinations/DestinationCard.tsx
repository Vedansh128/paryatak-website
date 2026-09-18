import { Link } from "@tanstack/react-router";
import { MapPin, Star, Wallet } from "lucide-react";
import { CrowdBadge } from "./CrowdBadge";
import { formatInr, type Destination } from "@/lib/destinations-query";

export function DestinationCard({ destination }: { destination: Destination }) {
  return (
    <article className="group overflow-hidden rounded-2xl border border-border bg-card shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-lift">
      <Link
        to="/destination/$slug"
        params={{ slug: destination.slug }}
        className="block focus-visible:outline-none"
      >
        <div className="relative aspect-4/3 overflow-hidden">
          <img
            src={destination.image}
            alt={`${destination.name}, ${destination.state}`}
            loading="lazy"
            decoding="async"
            width={1024}
            height={768}
            className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-2">
            <CrowdBadge level={destination.crowd_level} className="bg-surface/90 backdrop-blur" />
            <span className="inline-flex items-center gap-1 rounded-full bg-surface/90 px-2.5 py-1 text-xs font-semibold text-foreground backdrop-blur">
              <Star className="size-3.5 fill-accent text-accent" aria-hidden="true" />
              {destination.rating}
            </span>
          </div>
        </div>
      </Link>

      <div className="space-y-3 p-5">
        <div>
          <h3 className="text-lg font-bold leading-tight">
            <Link to="/destination/$slug" params={{ slug: destination.slug }}>
              {destination.name}
            </Link>
          </h3>
          <p className="mt-1 inline-flex items-center gap-1 text-sm text-muted-foreground">
            <MapPin className="size-3.5" aria-hidden="true" />
            {destination.state}
          </p>
        </div>

        <p className="line-clamp-2 text-sm text-muted-foreground">{destination.summary}</p>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <span className="inline-flex items-center gap-1.5 text-sm font-semibold">
            <Wallet className="size-4 text-primary" aria-hidden="true" />
            {destination.is_free ? "Free entry" : `${formatInr(destination.estimated_cost)} approx`}
          </span>
          <Link
            to="/destination/$slug"
            params={{ slug: destination.slug }}
            className="text-sm font-semibold text-primary hover:underline"
          >
            Explore
          </Link>
        </div>
      </div>
    </article>
  );
}
