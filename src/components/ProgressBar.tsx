import { TOTAL_STEPS, questSteps } from "../data/quests";

interface ProgressBarProps {
  currentStep: number;
  completedSteps: number[];
}

export default function ProgressBar({ currentStep, completedSteps }: ProgressBarProps) {
  const progress = (completedSteps.length / TOTAL_STEPS) * 100;

  return (
    <div className="w-full">
      {/* Step indicators */}
      <div className="flex items-center justify-between mb-2">
        {questSteps.map((step, index) => {
          const isCompleted = completedSteps.includes(index);
          const isCurrent = index === currentStep;

          return (
            <div key={step.id} className="flex flex-col items-center">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center text-lg font-bold transition-all duration-500 ${
                  isCompleted
                    ? "bg-gradient-to-br from-emerald-400 to-green-600 text-white shadow-lg shadow-emerald-500/30 scale-100"
                    : isCurrent
                    ? "bg-gradient-to-br from-amber-400 to-orange-600 text-white shadow-lg shadow-orange-500/30 scale-110 animate-pulse"
                    : "bg-gray-700 text-gray-400"
                }`}
              >
                {isCompleted ? "✓" : step.emoji}
              </div>
              <span
                className={`text-xs mt-1 ${
                  isCompleted
                    ? "text-emerald-400"
                    : isCurrent
                    ? "text-amber-400"
                    : "text-gray-500"
                }`}
              >
                {index + 1}/{TOTAL_STEPS}
              </span>
            </div>
          );
        })}
      </div>

      {/* Progress bar */}
      <div className="w-full bg-gray-700 rounded-full h-2 overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-amber-400 to-orange-500 rounded-full transition-all duration-1000 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}
