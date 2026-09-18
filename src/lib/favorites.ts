import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { listFavorites, toggleFavorite, type FavoriteType } from "./local-store";

export type { FavoriteType };

/** Favourites saved on this device — no account needed. */
export function useFavorites() {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ["favorites"],
    queryFn: () => listFavorites(),
    staleTime: 0,
  });

  const toggle = useMutation({
    mutationFn: async ({ type, key }: { type: FavoriteType; key: string }) =>
      toggleFavorite(type, key),
    onSuccess: (result) => {
      toast.success(result === "added" ? "Saved to favourites" : "Removed from favourites");
      void queryClient.invalidateQueries({ queryKey: ["favorites"] });
    },
    onError: () => toast.error("Could not update favourites on this device."),
  });

  const favorites = query.data ?? [];

  return {
    favorites,
    isLoading: query.isLoading,
    isFavorite: (type: FavoriteType, key: string) =>
      favorites.some((item) => item.item_type === type && item.item_key === key),
    toggle: (type: FavoriteType, key: string) => toggle.mutate({ type, key }),
    isToggling: toggle.isPending,
  };
}
