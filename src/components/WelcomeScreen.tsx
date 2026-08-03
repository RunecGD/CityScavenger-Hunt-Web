import { TOTAL_STEPS } from "../data/quests";

interface WelcomeScreenProps {
  onStart: () => void;
}

export default function WelcomeScreen({ onStart }: WelcomeScreenProps) {
  return (
    <div className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 z-0">
        <img
          src="/images/city-bg.jpg"
          alt="City"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/50 to-black/80" />
      </div>

      {/* Content */}
      <div className="relative z-10 max-w-lg mx-auto px-6 text-center">
        {/* Animated compass */}
        <div className="mb-8 inline-flex items-center justify-center w-24 h-24 rounded-full bg-gradient-to-br from-amber-400 to-orange-600 shadow-2xl shadow-orange-500/30 animate-pulse">
          <span className="text-5xl">🧭</span>
        </div>

        <h1 className="text-5xl md:text-6xl font-extrabold text-white mb-4 tracking-tight">
          Городской
          <span className="block bg-gradient-to-r from-amber-400 to-orange-400 bg-clip-text text-transparent">
            Квест
          </span>
        </h1>

        <p className="text-lg text-gray-300 mb-3 leading-relaxed">
          Отправляйся в увлекательное приключение по городу! 
          Разгадывай загадки, находи тайные места и открывай историю города.
        </p>

        <div className="flex items-center justify-center gap-4 mb-8">
          <div className="flex items-center gap-2 text-amber-400">
            <span className="text-xl">📍</span>
            <span className="text-sm font-medium">{TOTAL_STEPS} локации</span>
          </div>
          <div className="w-px h-5 bg-gray-600" />
          <div className="flex items-center gap-2 text-amber-400">
            <span className="text-xl">🧩</span>
            <span className="text-sm font-medium">{TOTAL_STEPS} загадки</span>
          </div>
          <div className="w-px h-5 bg-gray-600" />
          <div className="flex items-center gap-2 text-amber-400">
            <span className="text-xl">♾️</span>
            <span className="text-sm font-medium">Без лимита</span>
          </div>
        </div>

        {/* Rules */}
        <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 mb-8 text-left border border-white/10">
          <h3 className="text-amber-400 font-bold text-lg mb-3">📜 Как играть:</h3>
          <ul className="space-y-2 text-gray-300 text-sm">
            <li className="flex items-start gap-2">
              <span className="text-amber-400 mt-0.5">1.</span>
              <span>Прочитай загадку — в ней зашифровано реальное место в городе</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-amber-400 mt-0.5">2.</span>
              <span>Разгадай загадку и отправляйся на это место</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-amber-400 mt-0.5">3.</span>
              <span>Когда будешь рядом, нажми «Я на месте» — GPS проверит твою позицию</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-amber-400 mt-0.5">4.</span>
              <span>После подтверждения получишь новую загадку!</span>
            </li>
          </ul>
        </div>

        <button
          onClick={onStart}
          className="w-full py-4 px-8 bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-white font-bold text-xl rounded-2xl shadow-lg shadow-orange-500/30 transition-all duration-300 hover:scale-[1.02] hover:shadow-xl hover:shadow-orange-500/40 active:scale-95"
        >
          🚀 Начать приключение
        </button>

        <p className="mt-4 text-gray-500 text-xs">
          Для работы квеста необходим доступ к геолокации
        </p>
      </div>
    </div>
  );
}
