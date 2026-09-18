import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { BadgeCheck, CalendarCheck, Eye, Loader2, Star, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { formatInr } from "@/lib/destinations-query";
import { EXPERIENCE_CATEGORIES } from "@/lib/catalog-query";

export const Route = createFileRoute("/_authenticated/business")({
  head: () => ({
    meta: [
      { title: "Business dashboard | PARYATAK" },
      {
        name: "description",
        content:
          "Manage your local tourism listing, publish experiences and respond to booking requests.",
      },
      { property: "og:title", content: "Grow your local tourism business | PARYATAK" },
      {
        property: "og:description",
        content: "List experiences and accept booking requests from travellers.",
      },
    ],
  }),
  component: BusinessDashboard,
});

function BusinessDashboard() {
  const { user, name } = useAuth();
  const queryClient = useQueryClient();
  const [busy, setBusy] = useState(false);

  const businessQuery = useQuery({
    queryKey: ["my-business", user?.id],
    enabled: Boolean(user),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("businesses")
        .select("*")
        .eq("owner_id", user!.id)
        .maybeSingle();
      if (error) throw new Error(error.message);
      return data;
    },
  });
  const business = businessQuery.data;

  const listingsQuery = useQuery({
    queryKey: ["my-experiences", business?.id],
    enabled: Boolean(business),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("experiences")
        .select("*")
        .eq("business_id", business!.id)
        .order("created_at", { ascending: false });
      if (error) throw new Error(error.message);
      return data ?? [];
    },
  });

  const bookingsQuery = useQuery({
    queryKey: ["business-bookings", business?.id],
    enabled: Boolean(business),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("bookings")
        .select("*")
        .eq("business_id", business!.id)
        .order("created_at", { ascending: false });
      if (error) throw new Error(error.message);
      return data ?? [];
    },
  });

  const reviewsQueryResult = useQuery({
    queryKey: ["business-reviews", business?.id],
    enabled: Boolean(business),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("reviews")
        .select("*")
        .eq("business_id", business!.id);
      if (error) throw new Error(error.message);
      return data ?? [];
    },
  });

  const listings = listingsQuery.data ?? [];
  const bookings = bookingsQuery.data ?? [];
  const reviews = reviewsQueryResult.data ?? [];
  const accepted = bookings.filter((booking) => booking.status === "Accepted");
  const averageRating =
    reviews.length > 0
      ? (reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length).toFixed(1)
      : business?.rating ?? "—";

  async function createBusiness(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!user) return;
    const form = new FormData(event.currentTarget);
    setBusy(true);
    const { error } = await supabase.from("businesses").insert({
      owner_id: user.id,
      name: String(form.get("name") ?? "").trim(),
      category: String(form.get("category") ?? "Local guide"),
      description: String(form.get("description") ?? ""),
      address: String(form.get("address") ?? ""),
      city: String(form.get("city") ?? ""),
      state: String(form.get("state") ?? ""),
      phone: String(form.get("phone") ?? ""),
      price_range: String(form.get("price_range") ?? "₹₹"),
      image: String(form.get("image") ?? ""),
      lat: Number(form.get("lat")) || null,
      lng: Number(form.get("lng")) || null,
      services: String(form.get("services") ?? "")
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
    });
    setBusy(false);
    if (error) {
      toast.error("Could not save the listing. Please check the fields and try again.");
      return;
    }
    toast.success("Listing created. An admin will review it for verification.");
    void queryClient.invalidateQueries({ queryKey: ["my-business"] });
    void queryClient.invalidateQueries({ queryKey: ["businesses"] });
  }

  async function addExperience(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!business) return;
    const form = new FormData(event.currentTarget);
    setBusy(true);
    const { error } = await supabase.from("experiences").insert({
      business_id: business.id,
      name: String(form.get("name") ?? "").trim(),
      description: String(form.get("description") ?? ""),
      category: String(form.get("category") ?? "Local guides"),
      price: Number(form.get("price")) || 0,
      duration: String(form.get("duration") ?? "2 hours"),
      location: String(form.get("location") ?? `${business.city}, ${business.state}`),
      destination_slug: business.destination_slug,
      image: String(form.get("image") ?? business.image),
      availability: String(form.get("availability") ?? "Daily"),
    });
    setBusy(false);
    if (error) {
      toast.error("Could not publish the experience.");
      return;
    }
    (event.target as HTMLFormElement).reset();
    toast.success("Experience published — travellers can find it now.");
    void queryClient.invalidateQueries({ queryKey: ["my-experiences"] });
    void queryClient.invalidateQueries({ queryKey: ["experiences"] });
  }

  async function removeExperience(id: string) {
    const { error } = await supabase.from("experiences").delete().eq("id", id);
    if (error) {
      toast.error("Could not delete that experience.");
      return;
    }
    toast.success("Experience removed");
    void queryClient.invalidateQueries({ queryKey: ["my-experiences"] });
    void queryClient.invalidateQueries({ queryKey: ["experiences"] });
  }

  async function setStatus(id: string, status: "Accepted" | "Rejected" | "Completed") {
    const { error } = await supabase.from("bookings").update({ status }).eq("id", id);
    if (error) {
      toast.error("Could not update that request.");
      return;
    }
    toast.success(`Request ${status.toLowerCase()}`);
    void queryClient.invalidateQueries({ queryKey: ["business-bookings"] });
  }

  const inputClass = "mt-1.5";

  if (businessQuery.isLoading) {
    return (
      <div className="container-page space-y-4 py-12">
        <Skeleton className="h-10 w-80" />
        <Skeleton className="h-64 rounded-2xl" />
      </div>
    );
  }

  if (!business) {
    return (
      <div className="container-page py-12">
        <h1 className="text-4xl font-extrabold">Grow your local tourism business</h1>
        <p className="mt-3 max-w-2xl text-muted-foreground">
          Add your details once. Travellers then find you on PARYATAK and send booking requests
          directly.
        </p>

        <form
          className="mt-8 grid max-w-3xl gap-4 rounded-3xl border border-border bg-card p-6 shadow-card sm:grid-cols-2"
          onSubmit={createBusiness}
        >
          <div className="sm:col-span-2">
            <Label htmlFor="b-name">Business name</Label>
            <Input id="b-name" name="name" required className={inputClass} />
          </div>
          <div>
            <Label htmlFor="b-category">Category</Label>
            <select
              id="b-category"
              name="category"
              className="mt-1.5 h-9 w-full rounded-md border border-input bg-surface px-3 text-sm"
            >
              {["Local guide", "Homestay", "Restaurant", "Artisan", "Experience provider"].map(
                (option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ),
              )}
            </select>
          </div>
          <div>
            <Label htmlFor="b-phone">Phone</Label>
            <Input id="b-phone" name="phone" required className={inputClass} />
          </div>
          <div className="sm:col-span-2">
            <Label htmlFor="b-description">Description</Label>
            <Textarea id="b-description" name="description" required className={inputClass} />
          </div>
          <div className="sm:col-span-2">
            <Label htmlFor="b-address">Address</Label>
            <Input id="b-address" name="address" className={inputClass} />
          </div>
          <div>
            <Label htmlFor="b-city">City</Label>
            <Input id="b-city" name="city" required className={inputClass} />
          </div>
          <div>
            <Label htmlFor="b-state">State</Label>
            <Input id="b-state" name="state" required className={inputClass} />
          </div>
          <div>
            <Label htmlFor="b-price">Price range</Label>
            <Input id="b-price" name="price_range" defaultValue="₹₹" className={inputClass} />
          </div>
          <div>
            <Label htmlFor="b-services">Services (comma separated)</Label>
            <Input
              id="b-services"
              name="services"
              placeholder="Walks, Cooking class"
              className={inputClass}
            />
          </div>
          <div className="sm:col-span-2">
            <Label htmlFor="b-image">Image URL</Label>
            <Input
              id="b-image"
              name="image"
              placeholder="https://…"
              className={inputClass}
            />
          </div>
          <div>
            <Label htmlFor="b-lat">Latitude (optional)</Label>
            <Input id="b-lat" name="lat" type="number" step="0.0001" className={inputClass} />
          </div>
          <div>
            <Label htmlFor="b-lng">Longitude (optional)</Label>
            <Input id="b-lng" name="lng" type="number" step="0.0001" className={inputClass} />
          </div>
          <div className="sm:col-span-2">
            <Button type="submit" variant="hero" size="xl" disabled={busy}>
              {busy ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
              Create my listing
            </Button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="container-page py-12">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-extrabold">{business.name}</h1>
          <p className="mt-2 text-muted-foreground">
            {business.city}, {business.state} · {business.category}
          </p>
          <p className="mt-2 text-sm font-semibold">
            {business.verification_status === "Verified" ? (
              <span className="inline-flex items-center gap-1 text-success">
                <BadgeCheck className="size-4" aria-hidden="true" /> Verified by PARYATAK
              </span>
            ) : business.verification_status === "Rejected" ? (
              <span className="text-destructive">Verification rejected</span>
            ) : (
              <span className="text-muted-foreground">Verification pending</span>
            )}
          </p>
        </div>
        <p className="text-sm text-muted-foreground">Signed in as {name || "host"}</p>
      </header>

      <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-5">
        {(
          [
            ["Listings", listings.length, null],
            ["Booking requests", bookings.length, CalendarCheck],
            ["Accepted", accepted.length, CalendarCheck],
            ["Profile views", business.profile_views, Eye],
            ["Average rating", averageRating, Star],
          ] as const
        ).map(([label, value, Icon]) => (
          <div key={label} className="rounded-2xl border border-border bg-card p-5 shadow-soft">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              {label}
            </p>
            <p className="mt-2 inline-flex items-center gap-2 text-2xl font-extrabold">
              {Icon ? <Icon className="size-5 text-primary" aria-hidden="true" /> : null}
              {value}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-2">
        <section>
          <h2 className="text-2xl font-bold">Your experiences</h2>
          {listings.length === 0 ? (
            <p className="mt-3 text-sm text-muted-foreground">
              Nothing published yet — add your first experience below.
            </p>
          ) : (
            <ul className="mt-4 space-y-3">
              {listings.map((listing) => (
                <li
                  key={listing.id}
                  className="flex items-center gap-4 rounded-2xl border border-border bg-card p-4 shadow-soft"
                >
                  <div className="flex-1">
                    <h3 className="font-bold">
                      <Link to="/experience/$id" params={{ id: listing.id }}>
                        {listing.name}
                      </Link>
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {listing.category} · {formatInr(listing.price)} · {listing.duration}
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    aria-label={`Delete ${listing.name}`}
                    onClick={() => removeExperience(listing.id)}
                  >
                    <Trash2 className="size-4 text-destructive" aria-hidden="true" />
                  </Button>
                </li>
              ))}
            </ul>
          )}

          <form
            className="mt-6 grid gap-4 rounded-3xl border border-border bg-card p-6 shadow-card sm:grid-cols-2"
            onSubmit={addExperience}
          >
            <h3 className="text-lg font-bold sm:col-span-2">Add an experience</h3>
            <div className="sm:col-span-2">
              <Label htmlFor="e-name">Name</Label>
              <Input id="e-name" name="name" required className={inputClass} />
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="e-description">Description</Label>
              <Textarea id="e-description" name="description" required className={inputClass} />
            </div>
            <div>
              <Label htmlFor="e-category">Category</Label>
              <select
                id="e-category"
                name="category"
                className="mt-1.5 h-9 w-full rounded-md border border-input bg-surface px-3 text-sm"
              >
                {EXPERIENCE_CATEGORIES.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <Label htmlFor="e-price">Price per person (₹)</Label>
              <Input id="e-price" name="price" type="number" min={0} required className={inputClass} />
            </div>
            <div>
              <Label htmlFor="e-duration">Duration</Label>
              <Input id="e-duration" name="duration" defaultValue="3 hours" className={inputClass} />
            </div>
            <div>
              <Label htmlFor="e-availability">Availability</Label>
              <Input id="e-availability" name="availability" defaultValue="Daily" className={inputClass} />
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="e-location">Location</Label>
              <Input
                id="e-location"
                name="location"
                defaultValue={`${business.city}, ${business.state}`}
                className={inputClass}
              />
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="e-image">Image URL</Label>
              <Input id="e-image" name="image" defaultValue={business.image} className={inputClass} />
            </div>
            <div className="sm:col-span-2">
              <Button type="submit" variant="hero" disabled={busy}>
                {busy ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
                Publish experience
              </Button>
            </div>
          </form>
        </section>

        <section>
          <h2 className="text-2xl font-bold">Booking requests</h2>
          {bookingsQuery.isLoading ? (
            <Skeleton className="mt-4 h-40 rounded-2xl" />
          ) : bookings.length === 0 ? (
            <p className="mt-3 text-sm text-muted-foreground">
              No requests yet. They appear here the moment a traveller sends one.
            </p>
          ) : (
            <ul className="mt-4 space-y-3">
              {bookings.map((booking) => (
                <li
                  key={booking.id}
                  className="rounded-2xl border border-border bg-card p-5 shadow-soft"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="font-bold">{booking.contact_name || "Traveller"}</p>
                      <p className="text-sm text-muted-foreground">
                        {booking.visit_date} · {booking.number_of_people} people ·{" "}
                        {formatInr(booking.amount)}
                      </p>
                    </div>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-bold ${
                        booking.status === "Accepted" || booking.status === "Completed"
                          ? "bg-success/12 text-success"
                          : booking.status === "Rejected" || booking.status === "Cancelled"
                            ? "bg-destructive/12 text-destructive"
                            : "bg-accent/18 text-accent-foreground"
                      }`}
                    >
                      {booking.status}
                    </span>
                  </div>
                  {booking.special_request ? (
                    <p className="mt-2 rounded-lg bg-muted/50 p-3 text-sm">
                      {booking.special_request}
                    </p>
                  ) : null}
                  {booking.status === "Pending" ? (
                    <div className="mt-3 flex gap-2">
                      <Button variant="hero" size="sm" onClick={() => setStatus(booking.id, "Accepted")}>
                        Accept
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => setStatus(booking.id, "Rejected")}
                      >
                        Reject
                      </Button>
                    </div>
                  ) : booking.status === "Accepted" ? (
                    <Button
                      className="mt-3"
                      variant="brandOutline"
                      size="sm"
                      onClick={() => setStatus(booking.id, "Completed")}
                    >
                      Mark completed
                    </Button>
                  ) : null}
                </li>
              ))}
            </ul>
          )}

          <h2 className="mt-10 text-2xl font-bold">Your reviews</h2>
          {reviews.length === 0 ? (
            <p className="mt-3 text-sm text-muted-foreground">No reviews yet.</p>
          ) : (
            <ul className="mt-4 space-y-3">
              {reviews.map((review) => (
                <li key={review.id} className="rounded-2xl border border-border bg-card p-4">
                  <p className="font-semibold">
                    {review.author_name} · {review.rating}/5
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">{review.comment}</p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
