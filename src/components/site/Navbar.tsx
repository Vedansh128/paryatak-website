import { Link } from "@tanstack/react-router";
import { Menu, X, Compass, Heart, Briefcase, Shield, User, MapPinned } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth";
import { ThemeToggle } from "@/components/site/ThemeToggle";

const NAV_LINKS = [
  { to: "/", label: "Home" },
  { to: "/explore", label: "Explore" },
  { to: "/hidden-gems", label: "Hidden Gems" },
  { to: "/ai-planner", label: "AI Planner" },
  { to: "/experiences", label: "Experiences" },
  { to: "/map", label: "Map" },
  { to: "/local-guide", label: "Local Guide" },
] as const;

export function Navbar() {
  const [open, setOpen] = useState(false);
  const { user, isBusiness, isAdmin } = useAuth();

  const accountLinks = [
    { to: "/favorites", label: "Favourites", icon: Heart },
    { to: "/my-trips", label: "My Trips", icon: MapPinned },
    ...(isBusiness ? [{ to: "/business", label: "Business Dashboard", icon: Briefcase }] : []),
    ...(isAdmin ? [{ to: "/admin", label: "Admin Dashboard", icon: Shield }] : []),
    { to: "/profile", label: "Profile", icon: User },
  ] as const;

  return (
    <header className="sticky top-0 z-50 border-b border-border/70 bg-surface/85 backdrop-blur-xl">
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2" onClick={() => setOpen(false)}>
          <span className="brand-mark grid size-9 place-items-center rounded-xl text-primary-foreground">
            <Compass className="size-5" aria-hidden="true" />
          </span>
          <span className="brand-wordmark text-lg font-extrabold">PARYATAK</span>
        </Link>

        <nav
          aria-label="Main"
          className="hidden items-center gap-1 rounded-full border border-border bg-card/60 p-1 lg:flex"
        >
          {NAV_LINKS.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              activeOptions={{ exact: link.to === "/" }}
              className="rounded-full px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-primary-soft hover:text-primary"
              activeProps={{ className: "bg-primary-soft text-primary" }}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-1 lg:flex">
          <ThemeToggle />
          {user ? (
            <>
              {accountLinks.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  aria-label={link.label}
                  title={link.label}
                  className="grid size-10 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-primary-soft hover:text-primary"
                  activeProps={{ className: "bg-primary-soft text-primary" }}
                >
                  <link.icon className="size-5" aria-hidden="true" />
                </Link>
              ))}
            </>
          ) : (
            <>
              <Button asChild variant="ghost">
                <Link to="/auth">Log in</Link>
              </Button>
              <Button asChild variant="hero">
                <Link to="/ai-planner">Plan my trip</Link>
              </Button>
            </>
          )}
        </div>

        <div className="flex items-center gap-1 lg:hidden">
          <ThemeToggle />
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </Button>
        </div>
      </div>

      {open ? (
        <div className="border-t border-border bg-surface lg:hidden">
          <nav aria-label="Mobile" className="container-page flex flex-col py-3">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-3 text-base font-medium text-foreground"
                activeProps={{ className: "text-primary" }}
              >
                {link.label}
              </Link>
            ))}
            <span className="mt-2 border-t border-border pt-2" />
            <ThemeToggle showLabel />
            {user ? (
              accountLinks.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={() => setOpen(false)}
                  className="rounded-lg px-3 py-3 text-base font-medium text-foreground"
                  activeProps={{ className: "text-primary" }}
                >
                  {link.label}
                </Link>
              ))
            ) : (
              <Link
                to="/auth"
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-3 text-base font-semibold text-primary"
              >
                Log in or register
              </Link>
            )}
          </nav>
        </div>
      ) : null}
    </header>
  );
}
