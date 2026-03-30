import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { MangaCreation } from "../backend.d.ts";
import { useActor } from "./useActor";

export function useGetRecentMangaCreations() {
  const { actor, isFetching } = useActor();
  return useQuery<MangaCreation[]>({
    queryKey: ["mangaCreations"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getRecentMangaCreations();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useSaveMangaCreation() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      promptText,
      panelCount,
    }: { id: string; promptText: string; panelCount: bigint }) => {
      if (!actor) return;
      await actor.saveMangaCreation(id, promptText, panelCount);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["mangaCreations"] });
    },
  });
}

export function useDeleteMangaCreation() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      if (!actor) return;
      await actor.deleteMangaCreation(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["mangaCreations"] });
    },
  });
}

export function formatTimeAgo(timestamp: bigint): string {
  const now = Date.now();
  // Motoko timestamps are in nanoseconds
  const tsMs = Number(timestamp) / 1_000_000;
  const diffMs = now - tsMs;
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 1) return "just now";
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  return `${diffDay}d ago`;
}
