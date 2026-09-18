import { Heart } from "lucide-react";
import { useNavigate } from "@tanstack/react-router";
import { useFavorites, type FavoriteType } from "@/lib/favorites";
import { cn } from "@/lib/utils";

export function FavoriteButton({
  type,
  itemKey,
  label,
  className,
}: {
  type: FavoriteType;
  itemKey: string;
  label: string;
  className?: string;
}) {
  const { isFavorite, toggle, signedIn } = useFavorites();
  const navigate = useNavigate();
  const active = isFavorite(type, itemKey);

  return (
    <button
      type="button"
      aria-label={active ? `Remove ${label} from favourites` : `Save ${label} to favourites`}
      aria-pressed={active}
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        if (!signedIn) {
          navigate({ to: "/auth" });
          return;
        }
        toggle(type, itemKey);
      }}
      className={cn(
        "grid size-9 place-items-center rounded-full bg-surface/90 text-foreground shadow-soft backdrop-blur transition-transform hover:scale-110 active:scale-95",
        className,
      )}
    >
      <Heart
        className={cn("size-4 transition-colors", active ? "fill-destructive text-destructive" : "")}
        aria-hidden="true"
      />
    </button>
  );
}
