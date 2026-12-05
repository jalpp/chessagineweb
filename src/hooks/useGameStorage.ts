"use client";
import { useCallback } from "react";
import { useLocalStorage } from "usehooks-ts";
import type { SavedGameReview } from "@/componets/game/SaveGameReviewDialog";

export function useGameStorage() {
  const [localGames, setLocalGames] = useLocalStorage<SavedGameReview[]>(
    "chess-game-review-history-v1",
    []
  );

  const saveGame = useCallback(
    async (game: SavedGameReview): Promise<void> => {
      setLocalGames((prev) => {
        const idx = prev.findIndex((g) => g.id === game.id);
        if (idx !== -1) {
          const updated = [...prev];
          updated[idx] = game;
          return updated;
        }
        return [game, ...prev];
      });
    },
    [setLocalGames]
  );

  const deleteGame = useCallback(
    async (id: string) => {
      setLocalGames((p) => p.filter((g) => g.id !== id));
    },
    [setLocalGames]
  );

  return { games: localGames, loading: false, saveGame, deleteGame };
}