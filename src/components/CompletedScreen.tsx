import { TOTAL_STEPS, questSteps } from "../data/quests";

interface CompletedScreenProps {
  onReset: () => void;
}

export default function CompletedScreen({ onReset }: CompletedScreenProps) {
  return (
    <div className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 z-0">
        <img
          src="/images/quest-complete.jpg"
          alt="Quest Complete"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-black/70" />
      </div>

      {/* Floating particles */}
      <div className="absolute inset-0 z-[1] overflow-hidden pointer-events-none">
        {Array.from({ length: 20 }).map((_, i) => (
          <div
            key={i}
            className="absolute text-2xl animate-float"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 5}s`,
              animationDuration: `${3 + Math.random() * 4}s`,
            }}
          >
            {["✨", "🌟", "⭐", "🎉", "🎊"][Math.floor(Math.random() * 5)]}
          </div>
        ))}
      </div>

      {/* Content */}
      <div className="relative z-10 max-w-md mx-auto px-6 text-center">
        <div className="mb-6">
          <span className="text-8xl block mb-4 animate-bounce">🏆</span>
          <h1 className="text-4xl md:text-5xl font-extrabold text-white mb-2">
            Поздравляем!
          </h1>
          <p className="text-xl text-amber-400 font-bold">
            Квест пройден!
          </p>
        </div>

        {/* Stats */}
        <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 mb-6 border border-white/10">
          <div className="text-center mb-4">
            <div className="text-4xl font-bold text-white">{TOTAL_STEPS} из {TOTAL_STEPS}</div>
            <div className="text-gray-400 text-sm mt-1">Все места найдены!</div>
          </div>

          <div className="border-t border-white/10 pt-4">
            <h3 className="text-amber-400 font-bold text-sm mb-3">📍 Найденные места:</h3>
            <ul className="space-y-2 text-left">
              {questSteps.map((step) => (
                <li key={step.id} className="flex items-start gap-2 text-gray-300 text-sm">
                  <span className="text-emerald-400 mt-0.5">✓</span>
                  <span>
                    <span className="text-white font-medium">{step.locationName}</span>
                    <br />
                    <span className="text-gray-500 text-xs">{step.address}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-4 pt-4 border-t border-white/10">
            <p className="text-gray-300 text-sm leading-relaxed">
              Вы прошли все {TOTAL_STEPS} локации и раскрыли секреты города! 
              Теперь вы настоящий знаток этих мест. Надеемся, прогулка была 
              увлекательной и вы узнали что-то новое! 🎉
            </p>
          </div>
        </div>

        {/* Completed steps visualization */}
        <div className="flex justify-center gap-3 mb-8">
          {questSteps.map((step) => (
            <div
              key={step.id}
              className="w-12 h-12 rounded-full bg-gradient-to-br from-emerald-400 to-green-600 flex items-center justify-center text-white text-lg shadow-lg shadow-emerald-500/30"
            >
              {step.emoji}
            </div>
          ))}
        </div>

        <div className="space-y-3">
          <button
            onClick={onReset}
            className="w-full py-4 px-8 bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-white font-bold text-lg rounded-2xl shadow-lg shadow-orange-500/30 transition-all duration-300 hover:scale-[1.02] active:scale-95"
          >
            🔄 Пройти ещё раз
          </button>

          <button
            onClick={() => {
              if (navigator.share) {
                navigator.share({
                  title: "Городской Квест",
                  text: `Я прошёл Городской Квест по Гродно! ${TOTAL_STEPS} локаций найдено! 🏆`,
                });
              }
            }}
            className="w-full py-3 px-6 bg-white/10 hover:bg-white/20 text-white font-medium rounded-xl transition-all duration-300 border border-white/10"
          >
            📤 Поделиться результатом
          </button>
        </div>
      </div>
    </div>
  );
}
