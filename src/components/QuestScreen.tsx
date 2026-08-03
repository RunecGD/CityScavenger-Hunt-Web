import { useState, useEffect } from "react";
import { questSteps } from "../data/quests";
import { useGeolocation } from "../hooks/useGeolocation";
import { useSavePlayerPosition } from "../hooks/usePlayerTracker";
import MessageBubble from "./MessageBubble";
import ProgressBar from "./ProgressBar";

interface QuestScreenProps {
  currentStep: number;
  completedSteps: number[];
  showHint: boolean;
  showSuccess: boolean;
  onCompleteStep: () => void;
  onDismissSuccess: () => void;
  onToggleHint: () => void;
  onReset: () => void;
}

export default function QuestScreen({
  currentStep,
  completedSteps,
  showHint,
  showSuccess,
  onCompleteStep,
  onDismissSuccess,
  onToggleHint,
  onReset,
}: QuestScreenProps) {
  const step = questSteps[currentStep];
  const geo = useGeolocation();
  const [checkResult, setCheckResult] = useState<{
    checked: boolean;
    isNear: boolean;
    distance: number;
  }>({ checked: false, isNear: false, distance: Infinity });
  const [isChecking, setIsChecking] = useState(false);

  // Непрерывно отслеживаем позицию
  useEffect(() => {
    geo.startWatching();
    return () => geo.stopWatching();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Сохраняем позицию игрока для админ-панели
  useSavePlayerPosition(
    geo.latitude, geo.longitude, geo.accuracy,
    currentStep, completedSteps, "playing"
  );

  // Сброс результата проверки при смене шага
  useEffect(() => {
    setCheckResult({ checked: false, isNear: false, distance: Infinity });
  }, [currentStep]);

  const handleCheckLocation = () => {
    setIsChecking(true);
    setCheckResult({ checked: false, isNear: false, distance: Infinity });
    geo.requestPosition();
  };

  // Обработка результата проверки позиции
  useEffect(() => {
    if (!isChecking || geo.loading) return;

    if (geo.error) {
      setIsChecking(false);
      setCheckResult({ checked: true, isNear: false, distance: Infinity });
      return;
    }

    if (geo.latitude !== null && geo.longitude !== null) {
      const result = geo.checkProximity(step.lat, step.lng, step.radius);
      setCheckResult({ checked: true, ...result });
      setIsChecking(false);

      if (result.isNear) {
        setTimeout(() => onCompleteStep(), 500);
      }
    }
  }, [geo.latitude, geo.longitude, geo.loading, geo.error, isChecking, step, geo, onCompleteStep]);

  const formatDistance = (meters: number): string => {
    if (meters === Infinity) return "—";
    if (meters < 1000) return `${Math.round(meters)} м`;
    return `${(meters / 1000).toFixed(1)} км`;
  };

  // Живое расстояние до цели
  const liveDistance =
    geo.latitude !== null && geo.longitude !== null
      ? geo.checkProximity(step.lat, step.lng, step.radius)
      : null;

  const proximityHint = liveDistance
    ? liveDistance.distance <= 100
      ? "🔥 Вы совсем рядом! Нажмите «Я на месте»!"
      : liveDistance.distance <= 200
      ? "🔥 Уже тепло! До цели менее 200м"
      : liveDistance.distance <= 500
      ? "🌤️ Вы приближаетесь..."
      : null
    : null;

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 via-slate-900 to-gray-900">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-gray-900/80 backdrop-blur-xl border-b border-white/5">
        <div className="max-w-lg mx-auto px-4 py-3">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <span className="text-2xl">🧭</span>
              <h1 className="text-white font-bold text-lg">Городской Квест</h1>
            </div>
            <button onClick={onReset}
              className="text-gray-400 hover:text-white text-sm px-3 py-1 rounded-lg hover:bg-white/10 transition-colors">
              Сначала
            </button>
          </div>
          <ProgressBar currentStep={currentStep} completedSteps={completedSteps} />
        </div>
      </header>

      {/* Messages area */}
      <main className="max-w-lg mx-auto px-4 py-6 space-y-4 pb-40">
        <div className="text-center">
          <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 text-gray-400 text-sm">
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
            Загадка {currentStep + 1} из {questSteps.length}
          </span>
        </div>

        <MessageBubble key={`riddle-${currentStep}`} text={step.riddle} type="riddle" emoji="📨" animate={true} />

        {/* Proximity hint */}
        {proximityHint && (
          <div className="text-center">
            <span className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium animate-pulse ${
              liveDistance && liveDistance.distance <= 100
                ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                : liveDistance && liveDistance.distance <= 200
                ? "bg-amber-500/20 text-amber-400 border border-amber-500/30"
                : "bg-blue-500/10 text-blue-400 border border-blue-500/20"
            }`}>
              {proximityHint}
            </span>
          </div>
        )}

        {showHint && (
          <MessageBubble key={`hint-${currentStep}`} text={step.hint} type="hint" emoji="💡" animate={true} />
        )}

        {checkResult.checked && !checkResult.isNear && !geo.error && (
          <MessageBubble
            text={`Вы ещё не на месте. Расстояние до цели: ${formatDistance(checkResult.distance)}. Продолжайте искать! 🔍`}
            type="system" animate={true}
          />
        )}

        {geo.error && (
          <MessageBubble text={geo.error} type="system" emoji="⚠️" animate={true} />
        )}

        {/* Success modal */}
        {showSuccess && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
            <div className="max-w-md w-full bg-gradient-to-br from-emerald-900 to-green-900 rounded-3xl p-8 border border-emerald-500/30 shadow-2xl text-center animate-bounce-in">
              <div className="text-6xl mb-4 animate-bounce">🎉</div>
              <h2 className="text-2xl font-bold text-white mb-3">Место найдено!</h2>
              <p className="text-emerald-200 mb-6 leading-relaxed">{step.funFact}</p>
              <button onClick={onDismissSuccess}
                className="w-full py-3 px-6 bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-400 hover:to-green-500 text-white font-bold text-lg rounded-xl transition-all duration-300 hover:scale-[1.02] active:scale-95">
                {currentStep + 1 < questSteps.length ? "➡️ Следующая загадка" : "🏆 Завершить квест"}
              </button>
            </div>
          </div>
        )}
      </main>

      {/* Bottom bar */}
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-gray-900/90 backdrop-blur-xl border-t border-white/5">
        <div className="max-w-lg mx-auto px-4 py-4 space-y-3">
          {liveDistance && liveDistance.distance !== Infinity && (
            <div className="flex items-center justify-center gap-2 text-sm">
              <span className="text-gray-400">Расстояние:</span>
              <span className={`font-bold ${
                liveDistance.distance <= 100 ? "text-emerald-400"
                : liveDistance.distance <= 300 ? "text-amber-400" : "text-white"
              }`}>
                {formatDistance(liveDistance.distance)}
              </span>
            </div>
          )}

          <button onClick={handleCheckLocation}
            disabled={isChecking || geo.loading}
            className={`w-full py-4 px-6 font-bold text-lg rounded-2xl shadow-lg transition-all duration-300 active:scale-95 ${
              isChecking || geo.loading
                ? "bg-gray-700 text-gray-400 cursor-wait"
                : liveDistance && liveDistance.distance <= 100
                ? "bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-400 hover:to-green-500 text-white hover:scale-[1.02] hover:shadow-xl hover:shadow-emerald-500/30"
                : "bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-white hover:scale-[1.02] hover:shadow-xl hover:shadow-orange-500/30"
            }`}>
            {isChecking || geo.loading ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Определяю местоположение...
              </span>
            ) : liveDistance && liveDistance.distance <= 100 ? (
              "✅ Я на месте!"
            ) : (
              "📍 Я на месте!"
            )}
          </button>

          <button onClick={onToggleHint}
            className="w-full py-2 text-amber-400 hover:text-amber-300 text-sm font-medium transition-colors">
            {showHint ? "🙈 Скрыть подсказку" : "💡 Нужна подсказка?"}
          </button>
        </div>
      </div>
    </div>
  );
}
