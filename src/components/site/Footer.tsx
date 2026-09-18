import { Link } from "@tanstack/react-router";
import { Compass } from "lucide-react";

const EXPLORE = [
  { to: "/explore", label: "Destinations" },
  { to: "/hidden-gems", label: "Hidden Gems" },
  { to: "/experiences", label: "Experiences" },
  { to: "/ai-planner", label: "AI Planner" },
  { to: "/local-guide", label: "Local Guide" },
  { to: "/map", label: "Map" },
] as const;

const BUSINESS = [
  { to: "/experiences", label: "Local hosts" },
  { to: "/my-trips", label: "My Trips" },
] as const;

const SUPPORT = [
  { to: "/emergency", label: "Emergency Assistance" },
  { to: "/local-guide", label: "Ask a question" },
  { to: "/favorites", label: "Your favourites" },
] as const;

export function Footer() {
  return (
    <footer className="mt-24 bg-ink text-ink-foreground">
      <div className="container-page grid gap-10 py-14 md:grid-cols-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="brand-mark grid size-9 place-items-center rounded-xl text-primary-foreground">
              <Compass className="size-5" aria-hidden="true" />
            </span>
            <span className="brand-wordmark text-lg font-extrabold">PARYATAK</span>
          </div>
          <p className="mt-3 text-sm text-ink-foreground/70">Discover. Plan. Experience.</p>
          <p className="mt-4 text-sm text-ink-foreground/60">
            Crowd levels and estimated costs are based on PARYATAK destination data, not live feeds.
          </p>
        </div>

        {(
          [
            ["Explore", EXPLORE],
            ["For businesses", BUSINESS],
            ["Support", SUPPORT],
          ] as const
        ).map(([heading, links]) => (
          <div key={heading}>
            <h2 className="text-sm font-semibold uppercase tracking-wide text-ink-foreground/60">
              {heading}
            </h2>
            <ul className="mt-3 space-y-2 text-sm">
              {links.map((link) => (
                <li key={`${heading}-${link.to}-${link.label}`}>
                  <Link to={link.to} className="text-ink-foreground/80 hover:text-ink-foreground">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="border-t border-ink-foreground/10 py-6">
        <p className="container-page text-sm text-ink-foreground/60">
          Built to make tourism more discoverable, inclusive and local.
        </p>
      </div>
    </footer>
  );
}
