import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { CheckCircle2, Loader2, Sparkles, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { destinationsQuery, formatInr, TRAVEL_STYLES } from "@/lib/destinations-query";
import { experiencesQuery } from "@/lib/catalog-query";
import {
  buildItinerary,
  calculateBudget,
  savingTips,
  type CostBreakdown,
  type ItineraryDay,
} from "@/lib/itinerary";

const INTERESTS = [
  "History",
  "Nature",
  "Food",
  "Adventure",
  "Culture",
  "Shopping",
  "Spiritual",
  "Photography",
] as const;

const CROWD_PREFERENCES = ["Low", "Moderate", "Popular"] as const;

const STEPS = [
  "Understanding your preferences",
  "Finding suitable places",
  "Optimising your itinerary",
  "Checking your budget",
  "Finding local experiences",
  "Preparing your journey",
];

export const Route = createFileRoute("/ai-planner")({
  head: () => ({
    meta: [
      { title: "Smart trip planner | PARYATAK" },
      {
        name: "description",
        content:
          "Tell PARYATAK your destination, days, budget and interests and get a day-by-day itinerary with a transparent cost breakdown.",
      },
      { property: "og:title", content: "Smart trip planner | PARYATAK" },
      {
        property: "og:description",
        content: "A personalised day-by-day Indian itinerary with real cost estimates.",
      },
    ],
  }),
  component: Planner,
});

function Planner() {
  const { data: destinations = [] } = useQuery(destinationsQuery);
  const { data: experiences = [] } = useQuery(experiencesQuery);
  const { user } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [slug, setSlug] = useState("");
  const [days, setDays] = useState(4);
  const [travelers, setTravelers] = useState(2);
  const [budget, setBudget] = useState(15000);
  const [interests, setInterests] = useState<string[]>(["History", "Food"]);
  const [travelStyle, setTravelStyle] = useState("Balanced");
  const [crowdPreference, setCrowdPreference] = useState("Low");
  const [startDate, setStartDate] = useState("");

  const [generating, setGenerating] = useState(false);
  const [progressStep, setProgressStep] = useState(0);
  const [plan, setPlan] = useState<{
    itinerary: ItineraryDay[];
    breakdown: CostBreakdown;
    destinationName: string;
    destinationSlug: string;
  } | null>(null);
  const [saving, setSaving] = useState(false);

  const mainDestinations = useMemo(
    () => destinations.filter((item) => !item.is_hidden_gem),
    [destinations],
  );
  const destination = destinations.find((item) => item.slug === slug);

  async function generate() {
    if (!destination) return;
    setGenerating(true);
    setPlan(null);
    setProgressStep(0);

    for (let index = 0; index < STEPS.length; index += 1) {
      setProgressStep(index + 1);
      await new Promise((resolve) => setTimeout(resolve, 260));
    }

    const input = { days, travelers, budget, interests, travelStyle, crowdPreference };
    const gems = destinations.filter(
      (item) => item.is_hidden_gem && item.near_of === destination.name,
    );
    const localExperiences = experiences
      .filter((item) => item.destination_slug === destination.slug)
      .map((item) => item.name);

    setPlan({
      itinerary: buildItinerary(destination, gems, localExperiences, input),
      breakdown: calculateBudget(destination, input),
      destinationName: destination.name,
      destinationSlug: destination.slug,
    });
    setGenerating(false);
    setStep(4);
  }

  async function saveTrip() {
    if (!plan) return;
    if (!user) {
      toast.error("Sign in to save this trip");
      navigate({ to: "/auth" });
      return;
    }
    setSaving(true);
    const end = startDate
      ? new Date(new Date(startDate).getTime() + (days - 1) * 86400000).toISOString().slice(0, 10)
      : null;
    const { data, error } = await supabase
      .from("trips")
      .insert({
        user_id: user.id,
        destination_slug: plan.destinationSlug,
        destination_name: plan.destinationName,
        start_date: startDate || null,
        end_date: end,
        days,
        travelers,
        budget,
        interests,
        travel_style: travelStyle,
        crowd_preference: crowdPreference,
        itinerary: plan.itinerary,
        cost_breakdown: plan.breakdown,
        estimated_cost: plan.breakdown.total,
      })
      .select("id")
      .single();
    setSaving(false);

    if (error || !data) {
      toast.error("Could not save the trip. Please try again.");
      return;
    }
    toast.success("Trip saved to My Trips");
    navigate({ to: "/trip/$id", params: { id: data.id } });
  }

  const overBudget = plan ? plan.breakdown.total - budget : 0;
  const tips = plan ? savingTips(plan.breakdown, budget) : [];

  return (
    <div className="container-page py-12">
      <header className="max-w-2xl">
        <span className="inline-flex items-center gap-2 rounded-full bg-primary-soft px-3 py-1 text-xs font-semibold uppercase tracking-wide text-primary">
          <Sparkles className="size-3.5" aria-hidden="true" />
          Smart planner
        </span>
        <h1 className="mt-4 text-4xl font-extrabold">Plan my trip</h1>
        <p className="mt-3 text-muted-foreground">
          Four quick questions and PARYATAK builds a day-by-day plan with honest costs.
        </p>
      </header>

      <ol className="mt-8 flex flex-wrap gap-2 text-sm" aria-label="Planner steps">
        {["Destination", "Trip size", "Your style", "Your plan"].map((label, index) => (
          <li
            key={label}
            className={`rounded-full px-4 py-1.5 font-semibold ${
              step === index + 1
                ? "bg-primary text-primary-foreground"
                : step > index + 1
                  ? "bg-primary-soft text-primary"
                  : "bg-muted text-muted-foreground"
            }`}
          >
            {index + 1}. {label}
          </li>
        ))}
      </ol>

      <div className="mt-8 grid gap-8 lg:grid-cols-[3fr_2fr]">
        <div className="rounded-3xl border border-border bg-card p-6 shadow-card">
          {step === 1 ? (
            <div>
              <h2 className="text-xl font-bold">Where do you want to go?</h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {mainDestinations.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSlug(item.slug)}
                    aria-pressed={slug === item.slug}
                    className={`flex items-center gap-3 rounded-xl border p-3 text-left transition-colors ${
                      slug === item.slug
                        ? "border-primary bg-primary-soft"
                        : "border-border hover:border-primary/40"
                    }`}
                  >
                    <img
                      src={item.image}
                      alt=""
                      loading="lazy"
                      width={96}
                      height={96}
                      className="size-12 rounded-lg object-cover"
                    />
                    <span>
                      <span className="block text-sm font-bold">{item.name}</span>
                      <span className="block text-xs text-muted-foreground">
                        {item.state} · {formatInr(item.estimated_cost)}
                      </span>
                    </span>
                  </button>
                ))}
              </div>
              <Button
                className="mt-6"
                variant="hero"
                size="lg"
                disabled={!slug}
                onClick={() => setStep(2)}
              >
                Continue
              </Button>
            </div>
          ) : null}

          {step === 2 ? (
            <div className="space-y-5">
              <h2 className="text-xl font-bold">How long, how many, how much?</h2>
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <Label htmlFor="days">Days</Label>
                  <Input
                    id="days"
                    type="number"
                    min={1}
                    max={21}
                    value={days}
                    onChange={(event) => setDays(Math.max(1, Number(event.target.value) || 1))}
                    className="mt-1.5"
                  />
                </div>
                <div>
                  <Label htmlFor="travelers">Travellers</Label>
                  <Input
                    id="travelers"
                    type="number"
                    min={1}
                    max={20}
                    value={travelers}
                    onChange={(event) => setTravelers(Math.max(1, Number(event.target.value) || 1))}
                    className="mt-1.5"
                  />
                </div>
                <div>
                  <Label htmlFor="budget">Total budget (₹)</Label>
                  <Input
                    id="budget"
                    type="number"
                    min={1000}
                    step={500}
                    value={budget}
                    onChange={(event) => setBudget(Math.max(1000, Number(event.target.value) || 1000))}
                    className="mt-1.5"
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="start">Start date (optional)</Label>
                <Input
                  id="start"
                  type="date"
                  value={startDate}
                  onChange={(event) => setStartDate(event.target.value)}
                  className="mt-1.5 sm:w-60"
                />
              </div>
              <div className="flex gap-3">
                <Button variant="brandOutline" size="lg" onClick={() => setStep(1)}>
                  Back
                </Button>
                <Button variant="hero" size="lg" onClick={() => setStep(3)}>
                  Continue
                </Button>
              </div>
            </div>
          ) : null}

          {step === 3 ? (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-bold">What are you into?</h2>
                <div className="mt-3 flex flex-wrap gap-2">
                  {INTERESTS.map((interest) => {
                    const active = interests.includes(interest);
                    return (
                      <button
                        key={interest}
                        type="button"
                        aria-pressed={active}
                        onClick={() =>
                          setInterests((current) =>
                            active
                              ? current.filter((item) => item !== interest)
                              : [...current, interest],
                          )
                        }
                        className={`rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${
                          active
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-border text-muted-foreground hover:border-primary/40"
                        }`}
                      >
                        {interest}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <h2 className="text-xl font-bold">Travel style</h2>
                <div className="mt-3 flex flex-wrap gap-2">
                  {TRAVEL_STYLES.map((style) => (
                    <button
                      key={style}
                      type="button"
                      aria-pressed={travelStyle === style}
                      onClick={() => setTravelStyle(style)}
                      className={`rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${
                        travelStyle === style
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border text-muted-foreground hover:border-primary/40"
                      }`}
                    >
                      {style}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h2 className="text-xl font-bold">Crowd preference</h2>
                <div className="mt-3 flex flex-wrap gap-2">
                  {CROWD_PREFERENCES.map((option) => (
                    <button
                      key={option}
                      type="button"
                      aria-pressed={crowdPreference === option}
                      onClick={() => setCrowdPreference(option)}
                      className={`rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${
                        crowdPreference === option
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border text-muted-foreground hover:border-primary/40"
                      }`}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex gap-3">
                <Button variant="brandOutline" size="lg" onClick={() => setStep(2)}>
                  Back
                </Button>
                <Button variant="hero" size="lg" onClick={generate} disabled={generating}>
                  {generating ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
                  Generate my itinerary
                </Button>
              </div>
            </div>
          ) : null}

          {generating ? (
            <div className="mt-6 rounded-2xl bg-primary-soft p-5" aria-live="polite">
              <p className="font-bold text-primary">Planning your journey…</p>
              <ul className="mt-3 space-y-2 text-sm">
                {STEPS.map((label, index) => (
                  <li
                    key={label}
                    className={`flex items-center gap-2 ${
                      progressStep > index ? "text-foreground" : "text-muted-foreground/60"
                    }`}
                  >
                    {progressStep > index ? (
                      <CheckCircle2 className="size-4 text-success" aria-hidden="true" />
                    ) : (
                      <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                    )}
                    {label}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {step === 4 && plan ? (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold">
                  {days} days in {plan.destinationName}
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Smart itinerary generated using PARYATAK's destination database.
                </p>
              </div>

              <ol className="space-y-4">
                {plan.itinerary.map((day) => (
                  <li
                    key={day.day}
                    className="animate-slide-up rounded-2xl border border-border bg-surface p-5 shadow-soft"
                  >
                    <h3 className="text-lg font-bold">{day.title}</h3>
                    <ul className="mt-3 space-y-3">
                      {day.activities.map((activity, index) => (
                        <li key={`${day.day}-${index}`} className="flex gap-4 text-sm">
                          <span className="w-14 shrink-0 font-bold text-primary">
                            {activity.time}
                          </span>
                          <span>
                            <span className="block font-semibold">{activity.place}</span>
                            <span className="block text-muted-foreground">{activity.note}</span>
                          </span>
                          <span className="ml-auto shrink-0 font-semibold">
                            {formatInr(activity.estimatedCost)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </li>
                ))}
              </ol>

              <div className="flex flex-wrap gap-3">
                <Button variant="hero" size="lg" onClick={saveTrip} disabled={saving}>
                  {saving ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
                  Save this trip
                </Button>
                <Button variant="brandOutline" size="lg" onClick={() => setStep(3)}>
                  Change preferences
                </Button>
                <Button asChild variant="ghost" size="lg">
                  <Link to="/destination/$slug" params={{ slug: plan.destinationSlug }}>
                    Open destination
                  </Link>
                </Button>
              </div>
            </div>
          ) : null}
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:h-fit">
          <div className="rounded-3xl border border-border bg-card p-6 shadow-card">
            <h2 className="inline-flex items-center gap-2 text-lg font-bold">
              <Wallet className="size-5 text-primary" aria-hidden="true" />
              Budget planner
            </h2>

            {plan ? (
              <>
                <p className="mt-4 text-sm text-muted-foreground">Your estimated trip cost</p>
                <p className="text-3xl font-extrabold">{formatInr(plan.breakdown.total)}</p>
                <Progress
                  className="mt-3"
                  value={Math.min(100, Math.round((plan.breakdown.total / budget) * 100))}
                />
                <p className="mt-2 text-xs text-muted-foreground">
                  Against your budget of {formatInr(budget)}
                </p>

                <dl className="mt-5 space-y-2 text-sm">
                  {(
                    [
                      ["Stay", plan.breakdown.stay],
                      ["Transport", plan.breakdown.transport],
                      ["Food", plan.breakdown.food],
                      ["Activities", plan.breakdown.activities],
                      ["Miscellaneous", plan.breakdown.miscellaneous],
                    ] as const
                  ).map(([label, value]) => (
                    <div key={label} className="flex justify-between">
                      <dt className="text-muted-foreground">{label}</dt>
                      <dd className="font-semibold">{formatInr(value)}</dd>
                    </div>
                  ))}
                </dl>

                {overBudget > 0 ? (
                  <div className="mt-5 rounded-xl bg-destructive/10 p-4">
                    <p className="text-sm font-bold text-destructive">
                      This plan exceeds your budget by {formatInr(overBudget)}.
                    </p>
                    <ul className="mt-2 space-y-1 text-xs text-foreground">
                      {tips.map((tip) => (
                        <li key={tip}>• {tip}</li>
                      ))}
                    </ul>
                  </div>
                ) : (
                  <p className="mt-5 rounded-xl bg-success/10 p-4 text-sm font-semibold text-success">
                    This plan fits inside your budget.
                  </p>
                )}
              </>
            ) : (
              <p className="mt-4 text-sm text-muted-foreground">
                Your cost breakdown appears here once you generate a plan — stay, transport, food,
                activities and a small buffer, all calculated from PARYATAK destination data.
              </p>
            )}
          </div>

          {destination ? (
            <div className="rounded-3xl border border-border bg-card p-6 shadow-soft">
              <h2 className="text-lg font-bold">{destination.name}</h2>
              <p className="mt-2 text-sm text-muted-foreground">{destination.summary}</p>
              <p className="mt-3 text-sm">
                <span className="font-semibold">Best time: </span>
                {destination.best_time}
              </p>
            </div>
          ) : null}
        </aside>
      </div>
    </div>
  );
}
