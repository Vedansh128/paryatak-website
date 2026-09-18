import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { addReview, deleteReview, listReviews, type StoredReview } from "./local-store";

export type { StoredReview };

export type ReviewSummary = {
  count: number;
  average: number;
  liked: string[];
  complaints: string[];
  popularFor: string[];
};

const STOP_WORDS = new Set([
  "the", "and", "was", "were", "with", "very", "this", "that", "from", "have", "for", "but",
  "you", "your", "our", "not", "are", "had", "his", "her", "they", "them", "there", "here",
  "place", "visit", "visited", "really", "good", "nice", "great", "also", "just", "lot",
]);

/** Plain aggregation over real reviews — never invents opinions. */
export function summariseReviews(rows: StoredReview[]): ReviewSummary {
  const count = rows.length;
  const average = count
    ? Math.round((rows.reduce((sum, row) => sum + row.rating, 0) / count) * 10) / 10
    : 0;

  const liked = rows
    .filter((row) => row.rating >= 4 && row.comment.trim().length > 0)
    .slice(0, 3)
    .map((row) => row.comment.trim());
  const complaints = rows
    .filter((row) => row.rating <= 3 && row.comment.trim().length > 0)
    .slice(0, 3)
    .map((row) => row.comment.trim());

  const words = new Map<string, number>();
  for (const row of rows) {
    for (const raw of row.comment.toLowerCase().split(/[^a-z]+/)) {
      if (raw.length < 4 || STOP_WORDS.has(raw)) continue;
      words.set(raw, (words.get(raw) ?? 0) + 1);
    }
  }
  const popularFor = [...words.entries()]
    .filter(([, times]) => times > 1)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([word]) => word);

  return { count, average, liked, complaints, popularFor };
}

export function useReviews(targetType: StoredReview["target_type"], targetKey: string) {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ["reviews", targetType, targetKey],
    queryFn: () =>
      listReviews().filter(
        (row) => row.target_type === targetType && row.target_key === targetKey,
      ),
  });

  const create = useMutation({
    mutationFn: async (input: { rating: number; comment: string; author: string }) =>
      addReview({ ...input, target_type: targetType, target_key: targetKey }),
    onSuccess: () => {
      toast.success("Thanks — your review is saved on this device.");
      void queryClient.invalidateQueries({ queryKey: ["reviews"] });
    },
    onError: () => toast.error("Could not save your review on this device."),
  });

  const remove = useMutation({
    mutationFn: async (id: string) => deleteReview(id),
    onSuccess: () => {
      toast.success("Review removed");
      void queryClient.invalidateQueries({ queryKey: ["reviews"] });
    },
  });

  return {
    reviews: query.data ?? [],
    isLoading: query.isLoading,
    summary: summariseReviews(query.data ?? []),
    addReview: create.mutate,
    isSaving: create.isPending,
    removeReview: remove.mutate,
  };
}
