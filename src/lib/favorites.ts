import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./auth";

export type FavoriteType = "destination" | "experience" | "business";

export function useFavorites() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ["favorites", user?.id ?? "anon"],
    enabled: Boolean(user),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("favorites")
        .select("id, item_type, item_key, created_at")
        .order("created_at", { ascending: false });
      if (error) throw new Error(error.message);
      return data ?? [];
    },
  });

  const toggle = useMutation({
    mutationFn: async ({ type, key }: { type: FavoriteType; key: string }) => {
      if (!user) throw new Error("not-signed-in");
      const existing = (query.data ?? []).find(
        (item) => item.item_type === type && item.item_key === key,
      );
      if (existing) {
        const { error } = await supabase.from("favorites").delete().eq("id", existing.id);
        if (error) throw new Error(error.message);
        return "removed" as const;
      }
      const { error } = await supabase
        .from("favorites")
        .insert({ user_id: user.id, item_type: type, item_key: key });
      if (error) throw new Error(error.message);
      return "added" as const;
    },
    onSuccess: (result) => {
      toast.success(result === "added" ? "Saved to favourites" : "Removed from favourites");
      void queryClient.invalidateQueries({ queryKey: ["favorites"] });
    },
    onError: (error) => {
      toast.error(
        error.message === "not-signed-in"
          ? "Sign in to save favourites"
          : "Could not update favourites. Please try again.",
      );
    },
  });

  return {
    favorites: query.data ?? [],
    isLoading: query.isLoading,
    isFavorite: (type: FavoriteType, key: string) =>
      (query.data ?? []).some((item) => item.item_type === type && item.item_key === key),
    toggle: (type: FavoriteType, key: string) => toggle.mutate({ type, key }),
    isToggling: toggle.isPending,
    signedIn: Boolean(user),
  };
}
