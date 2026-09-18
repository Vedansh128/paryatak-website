import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useSuspenseQuery, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { BadgeCheck, Clock, Loader2, MapPin, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { FavoriteButton } from "@/components/destinations/FavoriteButton";
import { businessesQuery, experiencesQuery, reviewsQuery } from "@/lib/catalog-query";
import { formatInr } from "@/lib/destinations-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/experience/$id")({
  loader: async ({ context }) => {
    await Promise.all([
      context.queryClient.ensureQueryData(experiencesQuery),
      context.queryClient.ensureQueryData(businessesQuery),
    ]);
  },
  head: () => ({
    meta: [
      { title: "Local experience | PARYATAK" },
      {
        name: "description",
        content: "Experience details, host information and booking requests on PARYATAK.",
      },
      { property: "og:title", content: "Local experience | PARYATAK" },
      { property: "og:description", content: "Book directly with a local host on PARYATAK." },
    ],
  }),
  component: ExperienceDetail,
});

function ExperienceDetail() {
  const { id } = Route.useParams();
  const { data: experiences } = useSuspenseQuery(experiencesQuery);
  const { data: businesses } = useSuspenseQuery(businessesQuery);
  const { data: reviews = [] } = useQuery(reviewsQuery);
  const { user, name } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const experience = experiences.find((item) => item.id === id);
  const provider = experience
    ? businesses.find((business) => business.id === experience.business_id)
    : undefined;

  const [open, setOpen] = useState(false);
  const [date, setDate] = useState("");
  const [people, setPeople] = useState(2);
  const [request, setRequest] = useState("");
  const [busy, setBusy] = useState(false);

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  if (!experience) {
    return (
      <div className="container-page py-24 text-center">
        <h1 className="text-2xl font-bold">This experience is no longer listed</h1>
        <Button asChild className="mt-6" variant="hero">
          <Link to="/experiences">Browse experiences</Link>
        </Button>
      </div>
    );
  }

  const experienceReviews = reviews.filter((review) => review.experience_id === experience.id);
  const averageRating =
    experienceReviews.length > 0
      ? (
          experienceReviews.reduce((sum, review) => sum + review.rating, 0) /
          experienceReviews.length
        ).toFixed(1)
      : experience.rating;

  const current = experience;

  async function submitBooking(event: React.FormEvent) {
    event.preventDefault();
    if (!user) {
      toast.error("Sign in to request a booking");
      navigate({ to: "/auth" });
      return;
    }
    if (!date) {
      toast.error("Please pick a date");
      return;
    }
    setBusy(true);
    const { error } = await supabase.from("bookings").insert({
      user_id: user.id,
      experience_id: current.id,
      business_id: current.business_id,
      visit_date: date,
      number_of_people: people,
      amount: current.price * people,
      special_request: request,
      contact_name: name || "Traveller",
    });
    setBusy(false);

    if (error) {
      toast.error("Could not send the request. Please try again.");
      return;
    }
    setOpen(false);
    setRequest("");
    toast.success("Request sent. The host will confirm shortly.");
    void queryClient.invalidateQueries({ queryKey: ["bookings"] });
  }

  async function submitReview(event: React.FormEvent) {
    event.preventDefault();
    if (!user) {
      toast.error("Sign in to leave a review");
      navigate({ to: "/auth" });
      return;
    }
    const { data: completed } = await supabase
      .from("bookings")
      .select("id")
      .eq("experience_id", current.id)
      .in("status", ["Accepted", "Completed"])
      .limit(1);

    if (!completed || completed.length === 0) {
      toast.error("You can review an experience after your booking is accepted.");
      return;
    }

    const { error } = await supabase.from("reviews").insert({
      user_id: user.id,
      author_name: name || "Traveller",
      experience_id: current.id,
      business_id: current.business_id,
      rating,
      comment,
    });
    if (error) {
      toast.error("Could not save your review.");
      return;
    }
    setComment("");
    toast.success("Thanks for the review");
    void queryClient.invalidateQueries({ queryKey: ["reviews"] });
  }

  return (
    <div className="container-page py-12">
      <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
        <Link to="/experiences" className="hover:underline">
          Experiences
        </Link>
        <span className="px-2">/</span>
        <span>{experience.name}</span>
      </nav>

      <div className="mt-6 grid gap-10 lg:grid-cols-[3fr_2fr]">
        <div>
          <div className="relative overflow-hidden rounded-3xl">
            <img
              src={experience.image}
              alt={experience.name}
              width={1024}
              height={768}
              className="aspect-16/10 w-full object-cover"
            />
            <FavoriteButton
              type="experience"
              itemKey={experience.id}
              label={experience.name}
              className="absolute right-4 top-4 size-11"
            />
          </div>

          <h1 className="mt-6 text-4xl font-extrabold">{experience.name}</h1>
          <p className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="size-4" aria-hidden="true" />
              {experience.location}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="size-4" aria-hidden="true" />
              {experience.duration} · {experience.availability}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Star className="size-4 fill-accent text-accent" aria-hidden="true" />
              {averageRating} ({experienceReviews.length} reviews)
            </span>
          </p>

          <p className="mt-6 leading-relaxed text-muted-foreground">{experience.description}</p>

          <section className="mt-10">
            <h2 className="text-2xl font-bold">What visitors say</h2>
            {experienceReviews.length === 0 ? (
              <p className="mt-3 text-sm text-muted-foreground">
                No reviews yet. Reviews appear here once travellers complete this experience.
              </p>
            ) : (
              <ul className="mt-4 space-y-3">
                {experienceReviews.map((review) => (
                  <li key={review.id} className="rounded-2xl border border-border bg-card p-5">
                    <div className="flex items-center justify-between gap-3">
                      <p className="font-semibold">{review.author_name}</p>
                      <span className="inline-flex items-center gap-1 text-sm">
                        <Star className="size-3.5 fill-accent text-accent" aria-hidden="true" />
                        {review.rating}
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-muted-foreground">{review.comment}</p>
                  </li>
                ))}
              </ul>
            )}

            <form className="mt-6 rounded-2xl border border-border bg-card p-5" onSubmit={submitReview}>
              <h3 className="font-bold">Leave a review</h3>
              <p className="mt-1 text-xs text-muted-foreground">
                Available after a host accepts your booking.
              </p>
              <div className="mt-3 flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((value) => (
                  <button
                    key={value}
                    type="button"
                    aria-label={`${value} star${value > 1 ? "s" : ""}`}
                    aria-pressed={rating === value}
                    onClick={() => setRating(value)}
                  >
                    <Star
                      className={`size-6 ${
                        value <= rating ? "fill-accent text-accent" : "text-muted-foreground"
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                ))}
              </div>
              <Label htmlFor="comment" className="mt-4 block">
                Your comment
              </Label>
              <Textarea
                id="comment"
                value={comment}
                onChange={(event) => setComment(event.target.value)}
                required
                className="mt-1.5"
                placeholder="What was it like?"
              />
              <Button type="submit" variant="brandOutline" className="mt-3">
                Post review
              </Button>
            </form>
          </section>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:h-fit">
          <div className="rounded-3xl border border-border bg-card p-6 shadow-card">
            <p className="text-3xl font-extrabold">{formatInr(experience.price)}</p>
            <p className="text-sm text-muted-foreground">per person</p>

            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger asChild>
                <Button variant="hero" size="xl" className="mt-5 w-full">
                  Request booking
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Request {experience.name}</DialogTitle>
                  <DialogDescription>
                    No payment now — the host reviews your request and confirms.
                  </DialogDescription>
                </DialogHeader>
                <form className="space-y-4" onSubmit={submitBooking}>
                  <div>
                    <Label htmlFor="date">Date</Label>
                    <Input
                      id="date"
                      type="date"
                      value={date}
                      onChange={(event) => setDate(event.target.value)}
                      required
                      className="mt-1.5"
                    />
                  </div>
                  <div>
                    <Label htmlFor="people">Number of people</Label>
                    <Input
                      id="people"
                      type="number"
                      min={1}
                      max={30}
                      value={people}
                      onChange={(event) => setPeople(Math.max(1, Number(event.target.value) || 1))}
                      className="mt-1.5"
                    />
                  </div>
                  <div>
                    <Label htmlFor="special">Special request (optional)</Label>
                    <Textarea
                      id="special"
                      value={request}
                      onChange={(event) => setRequest(event.target.value)}
                      className="mt-1.5"
                      placeholder="Dietary needs, pickup point, timing…"
                    />
                  </div>
                  <p className="rounded-lg bg-primary-soft p-3 text-sm font-semibold">
                    Estimated total: {formatInr(experience.price * people)}
                  </p>
                  <Button type="submit" variant="hero" className="w-full" disabled={busy}>
                    {busy ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
                    Send request
                  </Button>
                </form>
              </DialogContent>
            </Dialog>

            <p className="mt-3 text-xs text-muted-foreground">
              You'll see the status in My Trips once the host responds.
            </p>
          </div>

          {provider ? (
            <div className="rounded-3xl border border-border bg-card p-6 shadow-soft">
              <h2 className="text-lg font-bold">Your host</h2>
              <p className="mt-2 font-semibold">{provider.name}</p>
              {provider.verification_status === "Verified" ? (
                <p className="mt-1 inline-flex items-center gap-1 text-sm font-semibold text-success">
                  <BadgeCheck className="size-4" aria-hidden="true" /> Verified by PARYATAK
                </p>
              ) : (
                <p className="mt-1 text-sm text-muted-foreground">Verification pending</p>
              )}
              <p className="mt-3 text-sm text-muted-foreground">{provider.description}</p>
              <p className="mt-3 text-sm">
                {provider.city}, {provider.state}
              </p>
              {provider.phone ? (
                <a
                  href={`tel:${provider.phone.replace(/\s/g, "")}`}
                  className="mt-2 inline-block text-sm font-semibold text-primary hover:underline"
                >
                  {provider.phone}
                </a>
              ) : null}
            </div>
          ) : null}
        </aside>
      </div>
    </div>
  );
}
