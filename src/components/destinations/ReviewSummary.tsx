import { useQuery } from "@tanstack/react-query";
import { MessageSquareQuote, ThumbsDown, ThumbsUp, Tag } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { getReviewSummary } from "@/lib/review-summary.functions";

export function ReviewSummary({ slug, name }: { slug: string; name: string }) {
  const { data, isLoading } = useQuery({
    queryKey: ["review-summary", slug],
    queryFn: () => getReviewSummary({ data: { slug, name } }),
    staleTime: 300_000,
    retry: 1,
  });

  if (isLoading) {
    return (
      <div className="rounded-2xl border border-border bg-card p-6 shadow-card">
        <Skeleton className="h-5 w-40" />
        <Skeleton className="mt-4 h-20 w-full" />
      </div>
    );
  }

  if (!data || data.count === 0) {
    return (
      <div className="rounded-2xl border border-border bg-card p-6 shadow-card">
        <h2 className="inline-flex items-center gap-2 text-lg font-bold">
          <MessageSquareQuote className="size-5 text-accent" aria-hidden="true" />
          What visitors say
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          No reviews yet for {name}. Travellers can review a place after a completed booking.
        </p>
      </div>
    );
  }

  const groups = [
    { title: "Visitors like", items: data.liked, icon: ThumbsUp },
    { title: "Common complaints", items: data.complaints, icon: ThumbsDown },
    { title: "Popular for", items: data.popularFor, icon: Tag },
  ];

  return (
    <div className="rounded-2xl border border-border bg-card p-6 shadow-card">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="inline-flex items-center gap-2 text-lg font-bold">
          <MessageSquareQuote className="size-5 text-accent" aria-hidden="true" />
          What visitors say
        </h2>
        <p className="text-sm text-muted-foreground">
          {data.average}/5 from {data.count} {data.count === 1 ? "review" : "reviews"}
        </p>
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-3">
        {groups.map((group) => (
          <div key={group.title}>
            <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-primary">
              <group.icon className="size-4" aria-hidden="true" />
              {group.title}
            </p>
            {group.items.length > 0 ? (
              <ul className="mt-2 space-y-1.5 text-sm text-muted-foreground">
                {group.items.map((item) => (
                  <li key={item} className="capitalize">
                    {item}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-sm text-muted-foreground">
                Reviews so far do not mention this.
              </p>
            )}
          </div>
        ))}
      </div>

      <p className="mt-5 text-xs text-muted-foreground">
        {data.source === "ai"
          ? "Summarised from traveller reviews on PARYATAK."
          : "Aggregated directly from traveller reviews on PARYATAK."}
      </p>
    </div>
  );
}
