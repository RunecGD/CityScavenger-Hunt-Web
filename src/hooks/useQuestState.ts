import { useState, useCallback, useEffect } from "react";
import { TOTAL_STEPS } from "../data/quests";

export type QuestPhase = "welcome" | "playing" | "completed";

interface QuestState {
  currentStep: number;
  phase: QuestPhase;
  completedSteps: number[];
  showHint: boolean;
  showSuccess: boolean;
  totalSteps: number;
}

const STORAGE_KEY = "city-quest-state";

function loadState(): QuestState {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      // Если количество шагов изменилось — сбрасываем
      if (parsed.totalSteps !== TOTAL_STEPS) {
        localStorage.removeItem(STORAGE_KEY);
        return defaultState();
      }
      return parsed;
    }
  } catch {
    // ignore
  }
  return defaultState();
}

function defaultState(): QuestState {
  return {
    currentStep: 0,
    phase: "welcome",
    completedSteps: [],
    showHint: false,
    showSuccess: false,
    totalSteps: TOTAL_STEPS,
  };
}

function saveState(state: QuestState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore
  }
}

export function useQuestState() {
  const [state, setState] = useState<QuestState>(loadState);

  useEffect(() => {
    saveState(state);
  }, [state]);

  const startQuest = useCallback(() => {
    setState({
      currentStep: 0,
      phase: "playing",
      completedSteps: [],
      showHint: false,
      showSuccess: false,
      totalSteps: TOTAL_STEPS,
    });
  }, []);

  const completeStep = useCallback(() => {
    setState((prev) => {
      const newCompleted = [...prev.completedSteps, prev.currentStep];
      const nextStep = prev.currentStep + 1;
      const isFinished = nextStep >= TOTAL_STEPS;

      return {
        ...prev,
        completedSteps: newCompleted,
        currentStep: isFinished ? prev.currentStep : nextStep,
        phase: isFinished ? "completed" : "playing",
        showSuccess: true,
        showHint: false,
      };
    });
  }, []);

  const dismissSuccess = useCallback(() => {
    setState((prev) => ({
      ...prev,
      showSuccess: false,
    }));
  }, []);

  const toggleHint = useCallback(() => {
    setState((prev) => ({
      ...prev,
      showHint: !prev.showHint,
    }));
  }, []);

  const resetQuest = useCallback(() => {
    setState(defaultState());
  }, []);

  return {
    ...state,
    startQuest,
    completeStep,
    dismissSuccess,
    toggleHint,
    resetQuest,
  };
}
