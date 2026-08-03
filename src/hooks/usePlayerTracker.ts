import { useEffect, useState } from "react";

export interface PlayerData {
  latitude: number;
  longitude: number;
  accuracy: number;
  currentStep: number;
  completedSteps: number[];
  phase: string;
  lastUpdate: number;
}

const PLAYER_DATA_KEY = "city-quest-player-data";

/**
 * Сохраняет позицию игрока в localStorage.
 */
export function useSavePlayerPosition(
  lat: number | null,
  lng: number | null,
  accuracy: number | null,
  currentStep: number,
  completedSteps: number[],
  phase: string
) {
  useEffect(() => {
    if (lat === null || lng === null) return;

    const data: PlayerData = {
      latitude: lat,
      longitude: lng,
      accuracy: accuracy ?? 0,
      currentStep,
      completedSteps,
      phase,
      lastUpdate: Date.now(),
    };

    try {
      localStorage.setItem(PLAYER_DATA_KEY, JSON.stringify(data));
    } catch {
      // ignore
    }
  }, [lat, lng, accuracy, currentStep, completedSteps, phase]);
}

/**
 * Сохраняет только фазу (без координат).
 */
export function useSavePlayerPhase(
  currentStep: number,
  completedSteps: number[],
  phase: string
) {
  useEffect(() => {
    const data: PlayerData = {
      latitude: 0,
      longitude: 0,
      accuracy: 0,
      currentStep,
      completedSteps,
      phase,
      lastUpdate: Date.now(),
    };

    try {
      localStorage.setItem(PLAYER_DATA_KEY, JSON.stringify(data));
    } catch {
      // ignore
    }
  }, [currentStep, completedSteps, phase]);
}

/**
 * Читает данные игрока из localStorage каждые N мс.
 */
export function useReadPlayerData(intervalMs = 2000) {
  const [player, setPlayer] = useState<PlayerData | null>(null);

  useEffect(() => {
    const read = () => {
      try {
        const raw = localStorage.getItem(PLAYER_DATA_KEY);
        if (raw) {
          setPlayer(JSON.parse(raw));
        } else {
          setPlayer(null);
        }
      } catch {
        setPlayer(null);
      }
    };

    read();
    const id = setInterval(read, intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);

  return player;
}
