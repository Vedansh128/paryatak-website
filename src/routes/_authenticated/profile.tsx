import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/_authenticated/profile")({
  head: () => ({
    meta: [
      { title: "Your profile | PARYATAK" },
      { name: "description", content: "Update your PARYATAK name, home city and interests." },
      { property: "og:title", content: "Your profile | PARYATAK" },
      { property: "og:description", content: "Manage your PARYATAK account details." },
    ],
  }),
  component: Profile,
});

function Profile() {
  const { user, name, roles, refresh, signOut } = useAuth();
  const [fullName, setFullName] = useState(name);
  const [homeCity, setHomeCity] = useState("");
  const [busy, setBusy] = useState(false);

  async function save(event: React.FormEvent) {
    event.preventDefault();
    if (!user) return;
    setBusy(true);
    const { error } = await supabase
      .from("profiles")
      .upsert({ id: user.id, name: fullName.trim() || "Traveller", home_city: homeCity || null });
    setBusy(false);
    if (error) {
      toast.error("Could not save your profile.");
      return;
    }
    await refresh();
    toast.success("Profile updated");
  }

  return (
    <div className="container-page max-w-2xl py-12">
      <h1 className="text-4xl font-extrabold">Your profile</h1>
      <p className="mt-3 text-muted-foreground">
        Signed in as {user?.email} · {roles.length > 0 ? roles.join(", ") : "traveller"}
      </p>

      <form className="mt-8 space-y-4 rounded-3xl border border-border bg-card p-6 shadow-card" onSubmit={save}>
        <div>
          <Label htmlFor="p-name">Name</Label>
          <Input
            id="p-name"
            value={fullName}
            onChange={(event) => setFullName(event.target.value)}
            className="mt-1.5"
          />
        </div>
        <div>
          <Label htmlFor="p-city">Home city</Label>
          <Input
            id="p-city"
            value={homeCity}
            onChange={(event) => setHomeCity(event.target.value)}
            placeholder="Where do you usually travel from?"
            className="mt-1.5"
          />
        </div>
        <Button type="submit" variant="hero" disabled={busy}>
          Save changes
        </Button>
      </form>

      <div className="mt-8 flex flex-wrap gap-3">
        <Button asChild variant="brandOutline">
          <Link to="/my-trips">My trips</Link>
        </Button>
        <Button asChild variant="brandOutline">
          <Link to="/favorites">Favourites</Link>
        </Button>
        <Button variant="ghost" onClick={() => void signOut()}>
          Sign out
        </Button>
      </div>
    </div>
  );
}
