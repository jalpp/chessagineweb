import { useState, useCallback } from 'react';
import { GameReviewTheme } from '@/libs/themes/helper';
import { useSessionStorage } from 'usehooks-ts';

interface UseGameThemeReturn {
  gameReviewTheme: GameReviewTheme | null;
  setGameReviewTheme: (theme: GameReviewTheme | null) => void;
  isLoading: boolean;
  error: string | null;
  analyzeGameTheme: (pgn: string, customFen?: string, criticalMomentThreshold?: number) => Promise<void>;
  reset: () => void;
}

export function useGameTheme(storageKey: string = "agine_themes_game_review"): UseGameThemeReturn {
  const [gameReviewTheme, setGameReviewTheme] = useSessionStorage<GameReviewTheme | null>(storageKey, null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const analyzeGameTheme = useCallback(async (
    pgn: string,
    customFen?: string, 
  ) => {
  
    setError(null);
    setIsLoading(true);

    try {
      const response = await fetch('/api/gametheme', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          pgn: pgn,
          fen: customFen,
        }),
      });

      const rawData = await response.json();
      if (!response.ok) {
        console.log(rawData);
        setError(rawData?.error || 'Failed to analyze game theme');
        setGameReviewTheme(null);
        return;
      }

      const normalizedData = (
        rawData?.success === true && rawData?.data ? rawData.data : rawData
      ) as GameReviewTheme;

      if (
        !normalizedData ||
        !normalizedData.whiteAnalysis ||
        !normalizedData.blackAnalysis ||
        !normalizedData.insights
      ) {
        setError('Invalid theme analysis response format');
        setGameReviewTheme(null);
        return;
      }

      setGameReviewTheme(normalizedData);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred';
      setError(errorMessage);
      setGameReviewTheme(null);
      console.error('Error analyzing game:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const reset = useCallback(() => {
    setGameReviewTheme(null);
    setError(null);
    setIsLoading(false);
  }, []);

  return {
    gameReviewTheme,
    setGameReviewTheme,
    isLoading,
    error,
    analyzeGameTheme,
    reset,
  };
}