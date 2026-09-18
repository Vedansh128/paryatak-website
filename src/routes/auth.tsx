import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { Compass, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { provisionAccount, useAuth, type Role } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Sign in or join | PARYATAK" },
      {
        name: "description",
        content:
          "Create a PARYATAK account to save trips and favourites, or register your local tourism business.",
      },
      { property: "og:title", content: "Sign in or join | PARYATAK" },
      {
        property: "og:description",
        content: "Save trips, favourites and manage your local tourism business on PARYATAK.",
      },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const { refresh } = useAuth();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [role, setRole] = useState<Role>("tourist");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);

    if (mode === "register" && fullName.trim().length < 2) {
      setError("Please enter your name.");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    setBusy(true);
    try {
      if (mode === "register") {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { emailRedirectTo: window.location.origin },
        });
        if (signUpError) throw signUpError;

        if (!data.session) {
          toast.success("Account created. Please sign in to continue.");
          setMode("login");
          return;
        }
        await provisionAccount(data.session.user.id, fullName.trim(), role);
        await refresh();
        toast.success(`Welcome to PARYATAK, ${fullName.trim().split(" ")[0]}!`);
        navigate({ to: role === "business" ? "/business" : "/my-trips" });
        return;
      }

      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (signInError) throw signInError;
      await refresh();

      const { data: roleRows } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", data.user.id);
      const roles = (roleRows ?? []).map((row) => row.role);
      toast.success("Signed in");
      navigate({
        to: roles.includes("admin") ? "/admin" : roles.includes("business") ? "/business" : "/my-trips",
      });
    } catch (submitError) {
      const message =
        submitError instanceof Error ? submitError.message : "Something went wrong. Please try again.";
      setError(
        message.toLowerCase().includes("already registered")
          ? "That email is already registered. Try signing in instead."
          : message.toLowerCase().includes("invalid login")
            ? "Email or password is incorrect."
            : message,
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="container-page grid gap-10 py-16 lg:grid-cols-2">
      <div className="max-w-md">
        <span className="grid size-11 place-items-center rounded-xl gradient-brand text-primary-foreground">
          <Compass className="size-6" aria-hidden="true" />
        </span>
        <h1 className="mt-5 text-4xl font-extrabold">
          {mode === "login" ? "Welcome back" : "Join PARYATAK"}
        </h1>
        <p className="mt-3 text-muted-foreground">
          Travellers save trips, itineraries and favourite places. Local businesses list experiences
          and receive booking requests.
        </p>
        <div className="mt-8 rounded-2xl border border-border bg-card p-5 shadow-soft">
          <h2 className="text-sm font-bold uppercase tracking-wide text-muted-foreground">
            What you get
          </h2>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li>Personalised day-by-day itineraries with real cost estimates</li>
            <li>Saved favourites across destinations, gems and experiences</li>
            <li>Booking requests sent straight to local hosts</li>
          </ul>
        </div>
      </div>

      <div className="rounded-3xl border border-border bg-card p-8 shadow-card">
        <div className="flex gap-2 rounded-xl bg-muted p-1">
          {(["login", "register"] as const).map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => {
                setMode(option);
                setError(null);
              }}
              aria-pressed={mode === option}
              className={`flex-1 rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
                mode === option ? "bg-surface text-primary shadow-soft" : "text-muted-foreground"
              }`}
            >
              {option === "login" ? "Sign in" : "Create account"}
            </button>
          ))}
        </div>

        <form className="mt-6 space-y-4" onSubmit={submit}>
          {mode === "register" ? (
            <div>
              <Label htmlFor="name">Full name</Label>
              <Input
                id="name"
                value={fullName}
                onChange={(event) => setFullName(event.target.value)}
                autoComplete="name"
                required
                className="mt-1.5"
              />
            </div>
          ) : null}

          <div>
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="email"
              required
              className="mt-1.5"
            />
          </div>

          <div>
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              required
              minLength={8}
              className="mt-1.5"
            />
            {mode === "register" ? (
              <p className="mt-1 text-xs text-muted-foreground">At least 8 characters.</p>
            ) : null}
          </div>

          {mode === "register" ? (
            <fieldset>
              <legend className="text-sm font-medium">I am joining as</legend>
              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                {(
                  [
                    { value: "tourist", label: "Traveller", body: "Plan trips and explore" },
                    { value: "business", label: "Business owner", body: "List local experiences" },
                  ] as const
                ).map((option) => (
                  <label
                    key={option.value}
                    className={`cursor-pointer rounded-xl border p-3 text-sm transition-colors ${
                      role === option.value
                        ? "border-primary bg-primary-soft"
                        : "border-border bg-surface"
                    }`}
                  >
                    <input
                      type="radio"
                      name="role"
                      value={option.value}
                      checked={role === option.value}
                      onChange={() => setRole(option.value)}
                      className="sr-only"
                    />
                    <span className="block font-semibold">{option.label}</span>
                    <span className="block text-xs text-muted-foreground">{option.body}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          ) : null}

          {error ? (
            <p role="alert" className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
              {error}
            </p>
          ) : null}

          <Button type="submit" variant="hero" size="xl" className="w-full" disabled={busy}>
            {busy ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
            {mode === "login" ? "Sign in" : "Create account"}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-muted-foreground">
          Just browsing?{" "}
          <Link to="/explore" className="font-semibold text-primary hover:underline">
            Explore destinations
          </Link>
        </p>
      </div>
    </div>
  );
}
