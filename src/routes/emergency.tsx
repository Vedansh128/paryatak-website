import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { AlertTriangle, Phone } from "lucide-react";
import { emergencyQuery, NATIONAL_NUMBERS } from "@/lib/catalog-query";

type Search = { destination?: string | undefined };

export const Route = createFileRoute("/emergency")({
  validateSearch: (search: Record<string, unknown>): Search => ({
    destination:
      typeof search["destination"] === "string" && search["destination"]
        ? String(search["destination"])
        : undefined,
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(emergencyQuery),
  head: () => ({
    meta: [
      { title: "Emergency assistance | PARYATAK" },
      {
        name: "description",
        content:
          "National emergency numbers and destination-wise helplines for travellers in India: police, ambulance, fire, women and child helplines.",
      },
      { property: "og:title", content: "Emergency assistance | PARYATAK" },
      {
        property: "og:description",
        content: "Emergency numbers you can call while travelling in India.",
      },
    ],
  }),
  component: Emergency,
});

function Emergency() {
  const { data: contacts } = useSuspenseQuery(emergencyQuery);
  const search = Route.useSearch();
  const [slug, setSlug] = useState(search.destination ?? contacts[0]?.destination_slug ?? "");

  const selected = contacts.find((item) => item.destination_slug === slug) ?? contacts[0];

  const rows = selected
    ? ([
        ["Police", selected.police],
        ["Ambulance / medical", selected.hospital],
        ["Fire", selected.fire],
        ["Women helpline", selected.women_helpline],
        ["Child helpline", selected.child_helpline],
        ["Disaster management", selected.disaster_management],
        ["Tourist assistance", selected.tourist_assistance],
      ] as const)
    : [];

  return (
    <div className="container-page py-12">
      <header className="max-w-2xl">
        <span className="inline-flex items-center gap-2 rounded-full bg-destructive/10 px-3 py-1 text-xs font-bold uppercase tracking-wide text-destructive">
          <AlertTriangle className="size-3.5" aria-hidden="true" />
          Emergency assistance
        </span>
        <h1 className="mt-4 text-4xl font-extrabold">Numbers worth saving before you travel</h1>
        <p className="mt-3 text-muted-foreground">
          National helplines work anywhere in India. Destination helplines below are standard
          state-level numbers.
        </p>
      </header>

      <section className="mt-8">
        <h2 className="text-2xl font-bold">National numbers</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          {NATIONAL_NUMBERS.map((item) => (
            <a
              key={item.number}
              href={`tel:${item.number}`}
              className="rounded-2xl border border-border bg-card p-6 shadow-soft transition-shadow hover:shadow-card"
            >
              <p className="text-sm text-muted-foreground">{item.label}</p>
              <p className="mt-1 inline-flex items-center gap-2 text-3xl font-extrabold text-primary">
                <Phone className="size-5" aria-hidden="true" />
                {item.number}
              </p>
            </a>
          ))}
        </div>
      </section>

      <section className="mt-12">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="text-2xl font-bold">By destination</h2>
          <div>
            <label htmlFor="dest" className="sr-only">
              Choose a destination
            </label>
            <select
              id="dest"
              value={slug}
              onChange={(event) => setSlug(event.target.value)}
              className="h-11 rounded-lg border border-input bg-surface px-3 text-sm shadow-soft"
            >
              {contacts.map((item) => (
                <option key={item.destination_slug} value={item.destination_slug}>
                  {item.destination_name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {selected ? (
          <div className="mt-5 overflow-hidden rounded-2xl border border-border bg-card shadow-soft">
            <div className="border-b border-border p-5">
              <h3 className="text-xl font-bold">{selected.destination_name}</h3>
              <p className="text-sm text-muted-foreground">{selected.state}</p>
            </div>
            <ul className="divide-y divide-border">
              {rows.map(([label, value]) => (
                <li key={label} className="flex items-center justify-between gap-4 p-4">
                  <span className="text-sm text-muted-foreground">{label}</span>
                  {value ? (
                    <a
                      href={`tel:${value}`}
                      className="text-base font-bold text-primary hover:underline"
                    >
                      {value}
                    </a>
                  ) : (
                    <span className="text-sm text-muted-foreground">Not listed</span>
                  )}
                </li>
              ))}
            </ul>
            <p className="border-t border-border bg-muted/40 p-4 text-xs text-muted-foreground">
              {selected.is_verified
                ? "Numbers confirmed with local authorities."
                : "Not officially verified — these are standard national and state helpline numbers. Always prefer 112 in an emergency."}
            </p>
          </div>
        ) : null}
      </section>
    </div>
  );
}
