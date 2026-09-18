import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { BadgeCheck, ShieldAlert, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { destinationsQuery } from "@/lib/destinations-query";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({
    meta: [
      { title: "Admin dashboard | PARYATAK" },
      {
        name: "description",
        content: "Platform statistics, business verification and review moderation for PARYATAK.",
      },
      { property: "og:title", content: "Admin dashboard | PARYATAK" },
      { property: "og:description", content: "Verify businesses and moderate content." },
    ],
  }),
  component: AdminDashboard,
});

function AdminDashboard() {
  const { isAdmin, loading } = useAuth();
  const queryClient = useQueryClient();

  const { data: destinations = [] } = useQuery(destinationsQuery);

  const businesses = useQuery({
    queryKey: ["admin-businesses"],
    enabled: isAdmin,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("businesses")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw new Error(error.message);
      return data ?? [];
    },
  });

  const experiences = useQuery({
    queryKey: ["admin-experiences"],
    enabled: isAdmin,
    queryFn: async () => {
      const { data, error } = await supabase.from("experiences").select("id, name, price");
      if (error) throw new Error(error.message);
      return data ?? [];
    },
  });

  const bookings = useQuery({
    queryKey: ["admin-bookings"],
    enabled: isAdmin,
    queryFn: async () => {
      const { data, error } = await supabase.from("bookings").select("id, status");
      if (error) throw new Error(error.message);
      return data ?? [];
    },
  });

  const reviews = useQuery({
    queryKey: ["admin-reviews"],
    enabled: isAdmin,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("reviews")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw new Error(error.message);
      return data ?? [];
    },
  });

  if (loading) {
    return (
      <div className="container-page space-y-4 py-12">
        <Skeleton className="h-10 w-72" />
        <Skeleton className="h-48 rounded-2xl" />
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="container-page py-24 text-center">
        <ShieldAlert className="mx-auto size-10 text-destructive" aria-hidden="true" />
        <h1 className="mt-4 text-2xl font-bold">Admins only</h1>
        <p className="mt-2 text-muted-foreground">
          This area is limited to PARYATAK administrators.
        </p>
        <Button asChild className="mt-6" variant="hero">
          <Link to="/explore">Back to exploring</Link>
        </Button>
      </div>
    );
  }

  const allBusinesses = businesses.data ?? [];
  const verified = allBusinesses.filter((item) => item.verification_status === "Verified");
  const pending = allBusinesses.filter((item) => item.verification_status === "Pending");

  async function verify(id: string, status: "Verified" | "Rejected") {
    const { error } = await supabase
      .from("businesses")
      .update({ verification_status: status })
      .eq("id", id);
    if (error) {
      toast.error("Could not update verification.");
      return;
    }
    toast.success(`Business ${status.toLowerCase()}`);
    void queryClient.invalidateQueries({ queryKey: ["admin-businesses"] });
    void queryClient.invalidateQueries({ queryKey: ["businesses"] });
  }

  async function removeReview(id: string) {
    const { error } = await supabase.from("reviews").delete().eq("id", id);
    if (error) {
      toast.error("Could not delete that review.");
      return;
    }
    toast.success("Review removed");
    void queryClient.invalidateQueries({ queryKey: ["admin-reviews"] });
    void queryClient.invalidateQueries({ queryKey: ["reviews"] });
  }

  return (
    <div className="container-page py-12">
      <h1 className="text-4xl font-extrabold">Admin dashboard</h1>
      <p className="mt-3 text-muted-foreground">Platform health, verification and moderation.</p>

      <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-6">
        {(
          [
            ["Destinations", destinations.filter((item) => !item.is_hidden_gem).length],
            ["Hidden gems", destinations.filter((item) => item.is_hidden_gem).length],
            ["Businesses", allBusinesses.length],
            ["Verified", verified.length],
            ["Experiences", (experiences.data ?? []).length],
            ["Bookings", (bookings.data ?? []).length],
          ] as const
        ).map(([label, value]) => (
          <div key={label} className="rounded-2xl border border-border bg-card p-5 shadow-soft">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              {label}
            </p>
            <p className="mt-2 text-3xl font-extrabold">{value}</p>
          </div>
        ))}
      </div>

      <section className="mt-12">
        <h2 className="text-2xl font-bold">Business verification</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          {pending.length} pending {pending.length === 1 ? "request" : "requests"}
        </p>

        {businesses.isLoading ? (
          <Skeleton className="mt-4 h-40 rounded-2xl" />
        ) : (
          <div className="mt-4 overflow-x-auto rounded-2xl border border-border bg-card shadow-soft">
            <table className="w-full min-w-[640px] text-sm">
              <thead className="bg-muted/50 text-left">
                <tr>
                  <th className="p-4 font-semibold">Business</th>
                  <th className="p-4 font-semibold">City</th>
                  <th className="p-4 font-semibold">Status</th>
                  <th className="p-4 font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {[...allBusinesses]
                  .sort((a, b) => {
                    const rank = (status: string) =>
                      status === "Pending" ? 0 : status === "Rejected" ? 1 : 2;
                    return rank(a.verification_status) - rank(b.verification_status);
                  })
                  .map((business) => (
                  <tr key={business.id}>
                    <td className="p-4 font-semibold">{business.name}</td>
                    <td className="p-4 text-muted-foreground">
                      {business.city}, {business.state}
                    </td>
                    <td className="p-4">
                      {business.verification_status === "Verified" ? (
                        <span className="inline-flex items-center gap-1 font-semibold text-success">
                          <BadgeCheck className="size-4" aria-hidden="true" /> Verified
                        </span>
                      ) : (
                        <span
                          className={
                            business.verification_status === "Rejected"
                              ? "text-destructive"
                              : "text-muted-foreground"
                          }
                        >
                          {business.verification_status}
                        </span>
                      )}
                    </td>
                    <td className="p-4">
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="hero"
                          disabled={business.verification_status === "Verified"}
                          onClick={() => verify(business.id, "Verified")}
                        >
                          Verify
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => verify(business.id, "Rejected")}
                        >
                          Reject
                        </Button>
                      </div>
                    </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="mt-12">
        <h2 className="text-2xl font-bold">Review moderation</h2>
        {(reviews.data ?? []).length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">No reviews to moderate.</p>
        ) : (
          <ul className="mt-4 space-y-3">
            {(reviews.data ?? []).map((review) => (
              <li
                key={review.id}
                className="flex items-start justify-between gap-4 rounded-2xl border border-border bg-card p-4"
              >
                <div>
                  <p className="font-semibold">
                    {review.author_name} · {review.rating}/5
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">{review.comment}</p>
                </div>
                <Button
                  variant="ghost"
                  aria-label="Delete review"
                  onClick={() => removeReview(review.id)}
                >
                  <Trash2 className="size-4 text-destructive" aria-hidden="true" />
                </Button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
