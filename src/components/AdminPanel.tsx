import { useState, useEffect } from "react";
import { questSteps } from "../data/quests";
import { useReadPlayerData, PlayerData } from "../hooks/usePlayerTracker";

const ADMIN_PASSWORD = "quest2024";

function getTimeSince(ts: number): string {
  const diff = Math.floor((Date.now() - ts) / 1000);
  if (diff < 5) return "только что";
  if (diff < 60) return `${diff} сек назад`;
  if (diff < 3600) return `${Math.floor(diff / 60)} мин назад`;
  return `${Math.floor(diff / 3600)} ч назад`;
}

function getDistanceMeters(
  lat1: number, lng1: number, lat2: number, lng2: number
): number {
  const R = 6371000;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
    Math.cos((lat2 * Math.PI) / 180) *
    Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function formatDistance(m: number): string {
  return m < 1000 ? `${Math.round(m)} м` : `${(m / 1000).toFixed(1)} км`;
}

/* ───────── SVG-карта ───────── */
function MiniMap({ player }: { player: PlayerData | null }) {
  const allPts = questSteps.map((s) => ({ lat: s.lat, lng: s.lng }));
  if (player && player.latitude) {
    allPts.push({ lat: player.latitude, lng: player.longitude });
  }

  const pad = 0.003;
  const minLat = Math.min(...allPts.map((p) => p.lat)) - pad;
  const maxLat = Math.max(...allPts.map((p) => p.lat)) + pad;
  const minLng = Math.min(...allPts.map((p) => p.lng)) - pad;
  const maxLng = Math.max(...allPts.map((p) => p.lng)) + pad;

  const W = 600, H = 400;
  const toX = (lng: number) => ((lng - minLng) / (maxLng - minLng)) * W;
  const toY = (lat: number) => H - ((lat - minLat) / (maxLat - minLat)) * H;

  const mPerDeg = 111320;
  const px100m = (100 / ((maxLat - minLat) * mPerDeg)) * H;

  return (
    <div className="w-full bg-gray-800 rounded-2xl border border-white/10 overflow-hidden">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto">
        {/* grid */}
        {Array.from({ length: 11 }).map((_, i) => (
          <g key={i}>
            <line x1={0} y1={(H / 10) * i} x2={W} y2={(H / 10) * i}
              stroke="rgba(255,255,255,0.04)" />
            <line x1={(W / 10) * i} y1={0} x2={(W / 10) * i} y2={H}
              stroke="rgba(255,255,255,0.04)" />
          </g>
        ))}

        {/* quest points */}
        {questSteps.map((step, idx) => {
          const x = toX(step.lng), y = toY(step.lat);
          const isCompleted = player ? (player.completedSteps ?? []).includes(idx) : false;
          const isCurrent = player ? idx === player.currentStep && player.phase === "playing" : false;
          return (
            <g key={step.id}>
              <circle cx={x} cy={y} r={px100m}
                fill={isCompleted ? "rgba(52,211,153,0.1)" : isCurrent ? "rgba(251,191,36,0.15)" : "rgba(255,255,255,0.05)"}
                stroke={isCompleted ? "rgba(52,211,153,0.3)" : isCurrent ? "rgba(251,191,36,0.4)" : "rgba(255,255,255,0.1)"}
                strokeWidth="1" strokeDasharray={isCurrent ? "4 2" : "none"} />
              <circle cx={x} cy={y} r={7}
                fill={isCompleted ? "#34d399" : isCurrent ? "#fbbf24" : "#6b7280"}
                stroke="white" strokeWidth="2" />
              <text x={x} y={y - 12} textAnchor="middle"
                fill="white" fontSize="10" fontWeight="bold">
                #{idx + 1} {step.locationName}
              </text>
            </g>
          );
        })}

        {/* player */}
        {player && player.latitude !== 0 && (
          <g>
            <circle cx={toX(player.longitude)} cy={toY(player.latitude)}
              r={Math.max((player.accuracy / ((maxLat - minLat) * mPerDeg)) * H, 4)}
              fill="rgba(59,130,246,0.15)" stroke="rgba(59,130,246,0.3)" strokeWidth="1" />
            <circle cx={toX(player.longitude)} cy={toY(player.latitude)}
              r={12} fill="none" stroke="#3b82f6" strokeWidth="2" opacity="0.5">
              <animate attributeName="r" values="12;20;12" dur="2s" repeatCount="indefinite" />
              <animate attributeName="opacity" values="0.5;0;0.5" dur="2s" repeatCount="indefinite" />
            </circle>
            <circle cx={toX(player.longitude)} cy={toY(player.latitude)}
              r={7} fill="#3b82f6" stroke="white" strokeWidth="3" />
            <text x={toX(player.longitude)} y={toY(player.latitude) - 14}
              textAnchor="middle" fill="#60a5fa" fontSize="10" fontWeight="bold">
              🎮 Игрок
            </text>
          </g>
        )}

        {/* scale */}
        <g>
          <line x1={20} y1={H - 20} x2={20 + px100m} y2={H - 20}
            stroke="rgba(255,255,255,0.4)" strokeWidth="2" />
          <line x1={20} y1={H - 24} x2={20} y2={H - 16}
            stroke="rgba(255,255,255,0.4)" strokeWidth="2" />
          <line x1={20 + px100m} y1={H - 24} x2={20 + px100m} y2={H - 16}
            stroke="rgba(255,255,255,0.4)" strokeWidth="2" />
          <text x={20 + px100m / 2} y={H - 26} textAnchor="middle"
            fill="rgba(255,255,255,0.4)" fontSize="9">100 м</text>
        </g>
      </svg>
    </div>
  );
}

/* ───────── Главный компонент ───────── */
export default function AdminPanel() {
  const [authenticated, setAuthenticated] = useState(false);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const player = useReadPlayerData(2000);

  // Тик для обновления «N сек назад»
  const [, setTick] = useState(0);
  useEffect(() => {
    if (!authenticated) return;
    const t = setInterval(() => setTick((p) => p + 1), 1000);
    return () => clearInterval(t);
  }, [authenticated]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === ADMIN_PASSWORD) {
      setAuthenticated(true);
      setError("");
    } else {
      setError("Неверный пароль");
    }
  };

  /* ── Экран входа ── */
  if (!authenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-900 via-slate-900 to-gray-900 flex items-center justify-center p-4">
        <div className="max-w-sm w-full">
          <div className="text-center mb-8">
            <span className="text-5xl block mb-4">🔐</span>
            <h1 className="text-2xl font-bold text-white">Админ-панель</h1>
            <p className="text-gray-400 text-sm mt-2">Введите пароль для доступа</p>
          </div>
          <form onSubmit={handleLogin} className="space-y-4">
            <input
              type="password" value={password}
              onChange={(e) => { setPassword(e.target.value); setError(""); }}
              placeholder="Пароль"
              className="w-full px-4 py-3 bg-white/10 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-amber-500/50 focus:ring-1 focus:ring-amber-500/50 transition-colors"
              autoFocus
            />
            {error && <p className="text-red-400 text-sm text-center">{error}</p>}
            <button type="submit"
              className="w-full py-3 px-6 bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-white font-bold rounded-xl transition-all duration-300 hover:scale-[1.02] active:scale-95">
              Войти
            </button>
          </form>
        </div>
      </div>
    );
  }

  const isOnline = player ? Date.now() - player.lastUpdate < 30000 : false;
  const currentTarget = player && player.phase === "playing" ? questSteps[player.currentStep] : null;
  const distToTarget =
    player && currentTarget && player.latitude !== 0
      ? getDistanceMeters(player.latitude, player.longitude, currentTarget.lat, currentTarget.lng)
      : null;

  const phaseLabels: Record<string, string> = {
    welcome: "⏸️ На стартовом экране",
    playing: "🎮 Играет",
    completed: "🏆 Квест пройден!",
  };

  const completedCount = player?.completedSteps?.length ?? 0;

  /* ── Основной интерфейс ── */
  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 via-slate-900 to-gray-900">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-gray-900/80 backdrop-blur-xl border-b border-white/5">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xl">🛡️</span>
            <h1 className="text-white font-bold text-lg">Админ-панель</h1>
          </div>
          <div className="flex items-center gap-2 text-xs text-gray-400">
            <div className={`w-2 h-2 rounded-full ${isOnline ? "bg-emerald-400 animate-pulse" : "bg-red-400"}`} />
            <span>{isOnline ? "Online" : "Offline"}</span>
            <span className="text-amber-400 ml-1">🔴 Live</span>
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-6 space-y-6">
        {!player ? (
          <div className="text-center py-20">
            <span className="text-6xl block mb-4">📡</span>
            <h2 className="text-xl font-bold text-white mb-2">Ожидание данных игрока...</h2>
            <p className="text-gray-400 text-sm max-w-xs mx-auto">
              Данные появятся, когда игрок откроет квест и нажмёт «Я на месте» хотя бы один раз.
              Обновление каждые 2 секунды.
            </p>
            <div className="mt-6 flex justify-center">
              <div className="w-8 h-8 border-2 border-amber-500 border-t-transparent rounded-full animate-spin" />
            </div>
          </div>
        ) : (
          <>
            {/* Status cards */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-white/5 backdrop-blur-sm rounded-xl p-4 border border-white/5">
                <div className="text-gray-400 text-xs mb-1">Статус</div>
                <div className="text-white font-bold text-sm">
                  {phaseLabels[player.phase] ?? player.phase}
                </div>
                <div className="text-gray-500 text-xs mt-1">
                  Прогресс: {completedCount}/{questSteps.length}
                  {player.phase === "playing" && (
                    <span className="text-amber-400 ml-1">→ шаг #{player.currentStep + 1}</span>
                  )}
                </div>
              </div>

              <div className="bg-white/5 backdrop-blur-sm rounded-xl p-4 border border-white/5">
                <div className="text-gray-400 text-xs mb-1">Обновлено</div>
                <div className="text-white font-bold text-sm">
                  {getTimeSince(player.lastUpdate)}
                </div>
                <div className="text-gray-600 text-xs mt-1">
                  {new Date(player.lastUpdate).toLocaleTimeString("ru-RU")}
                </div>
              </div>

              <div className="bg-white/5 backdrop-blur-sm rounded-xl p-4 border border-white/5">
                <div className="text-gray-400 text-xs mb-1">Координаты</div>
                {player.latitude !== 0 ? (
                  <>
                    <div className="text-white font-mono text-xs">{player.latitude.toFixed(6)}</div>
                    <div className="text-white font-mono text-xs">{player.longitude.toFixed(6)}</div>
                    <div className="text-gray-500 text-xs mt-0.5">±{Math.round(player.accuracy)} м</div>
                  </>
                ) : (
                  <div className="text-gray-500 text-sm">нет данных</div>
                )}
              </div>

              <div className="bg-white/5 backdrop-blur-sm rounded-xl p-4 border border-white/5">
                <div className="text-gray-400 text-xs mb-1">До цели</div>
                {distToTarget !== null ? (
                  <>
                    <div className={`font-bold text-lg ${
                      distToTarget <= 100 ? "text-emerald-400" : distToTarget <= 300 ? "text-amber-400" : "text-white"
                    }`}>
                      {formatDistance(distToTarget)}
                    </div>
                    <div className="text-gray-500 text-xs">→ {currentTarget?.locationName}</div>
                    {distToTarget <= 100 && <div className="text-emerald-400 text-xs">🔥 В зоне!</div>}
                  </>
                ) : (
                  <div className="text-gray-500 text-sm">—</div>
                )}
              </div>
            </div>

            {/* Map */}
            <div>
              <h2 className="text-white font-bold text-sm mb-3 flex items-center gap-2">🗺️ Карта</h2>
              <MiniMap player={player} />
              <p className="text-gray-600 text-xs mt-2 text-center">
                🟡 Точки квеста (радиус 100м) · 🔵 Игрок
              </p>
            </div>

            {/* Progress */}
            <div>
              <h2 className="text-white font-bold text-sm mb-3 flex items-center gap-2">📋 Прогресс по точкам</h2>
              <div className="space-y-2">
                {questSteps.map((step, idx) => {
                  const isCompleted = (player.completedSteps ?? []).includes(idx);
                  const isCurrent = idx === player.currentStep && player.phase === "playing";
                  const dist = player.latitude !== 0
                    ? getDistanceMeters(player.latitude, player.longitude, step.lat, step.lng)
                    : null;

                  return (
                    <div key={step.id}
                      className={`flex items-center gap-3 p-3 rounded-xl border transition-all ${
                        isCompleted ? "bg-emerald-500/10 border-emerald-500/20"
                        : isCurrent ? "bg-amber-500/10 border-amber-500/20"
                        : "bg-white/5 border-white/5"
                      }`}>
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center text-lg shrink-0 ${
                        isCompleted ? "bg-emerald-500/20" : isCurrent ? "bg-amber-500/20" : "bg-white/5"
                      }`}>
                        {isCompleted ? "✅" : step.emoji}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-white font-medium text-sm">{step.locationName}</span>
                          {isCurrent && (
                            <span className="text-xs px-1.5 py-0.5 bg-amber-500/20 text-amber-400 rounded-full">текущая</span>
                          )}
                        </div>
                        <div className="text-gray-500 text-xs">{step.address}</div>
                      </div>
                      <div className="text-right shrink-0">
                        {dist !== null ? (
                          <div className={`text-sm font-bold ${
                            dist <= 100 ? "text-emerald-400" : dist <= 300 ? "text-amber-400" : "text-gray-400"
                          }`}>
                            {formatDistance(dist)}
                          </div>
                        ) : (
                          <div className="text-gray-600 text-sm">—</div>
                        )}
                        {dist !== null && dist <= 100 && !isCompleted && (
                          <div className="text-emerald-400 text-xs">в зоне!</div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Google Maps link */}
            {player.latitude !== 0 && (
              <div className="text-center pt-2">
                <a
                  href={`https://www.google.com/maps?q=${player.latitude},${player.longitude}`}
                  target="_blank" rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 rounded-xl text-white text-sm transition-colors border border-white/10"
                >
                  🌍 Открыть позицию в Google Maps
                </a>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
