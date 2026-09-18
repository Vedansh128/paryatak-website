import { Link } from "@tanstack/react-router";
import { Compass } from "lucide-react";

export function Footer() {
  return (
    <footer className="mt-24 bg-ink text-ink-foreground">
      <div className="container-page grid gap-10 py-14 md:grid-cols-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="grid size-9 place-items-center rounded-xl bg-primary/20 text-ink-foreground">
              <Compass className="size-5" aria-hidden="true" />
            </span>
            <span className="text-lg font-extrabold tracking-tight">PARYATAK</span>
          </div>
          <p className="mt-3 text-sm text-ink-foreground/70">Discover. Plan. Experience.</p>
        </div>

        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wide text-ink-foreground/60">
            Explore
          </h2>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <Link to="/explore" className="text-ink-foreground/80 hover:text-ink-foreground">
                Destinations
              </Link>
            </li>
            <li>
              <Link to="/hidden-gems" className="text-ink-foreground/80 hover:text-ink-foreground">
                Hidden Gems
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wide text-ink-foreground/60">
            For businesses
          </h2>
          <p className="mt-3 text-sm text-ink-foreground/70">
            Homestays, guides, artisans and experience providers get discovered on PARYATAK.
          </p>
        </div>

        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wide text-ink-foreground/60">
            Good to know
          </h2>
          <p className="mt-3 text-sm text-ink-foreground/70">
            Crowd levels and estimated costs are based on PARYATAK destination data, not live feeds.
          </p>
        </div>
      </div>

      <div className="border-t border-ink-foreground/10 py-6">
        <p className="container-page text-sm text-ink-foreground/60">
          Built to make tourism more discoverable, inclusive and local.
        </p>
      </div>
    </footer>
  );
}
