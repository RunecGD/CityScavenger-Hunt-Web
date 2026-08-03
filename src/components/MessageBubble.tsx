import { useState, useEffect } from "react";

interface MessageBubbleProps {
  text: string;
  emoji?: string;
  type?: "riddle" | "system" | "success" | "hint";
  animate?: boolean;
  delay?: number;
  children?: React.ReactNode;
}

export default function MessageBubble({
  text,
  emoji,
  type = "riddle",
  animate = true,
  delay = 0,
  children,
}: MessageBubbleProps) {
  const [visible, setVisible] = useState(!animate);
  const [displayedText, setDisplayedText] = useState(animate ? "" : text);

  useEffect(() => {
    if (!animate) return;

    const showTimer = setTimeout(() => {
      setVisible(true);

      let index = 0;
      const interval = setInterval(() => {
        setDisplayedText(text.slice(0, index + 1));
        index++;
        if (index >= text.length) {
          clearInterval(interval);
        }
      }, 20);

      return () => clearInterval(interval);
    }, delay);

    return () => clearTimeout(showTimer);
  }, [text, animate, delay]);

  if (!visible) return null;

  const bgMap = {
    riddle:
      "bg-gradient-to-br from-indigo-900/90 to-purple-900/90 border-indigo-500/30",
    system: "bg-gray-800/90 border-gray-600/30",
    success:
      "bg-gradient-to-br from-emerald-900/90 to-green-900/90 border-emerald-500/30",
    hint: "bg-gradient-to-br from-amber-900/90 to-yellow-900/90 border-amber-500/30",
  };

  const iconMap = {
    riddle: "📨",
    system: "ℹ️",
    success: "✅",
    hint: "💡",
  };

  return (
    <div
      className={`rounded-2xl border p-5 shadow-xl backdrop-blur-sm transition-all duration-500 ${
        bgMap[type]
      } ${animate ? "animate-fade-in" : ""}`}
    >
      <div className="flex items-start gap-3">
        <div className="flex-shrink-0 w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-xl">
          {emoji || iconMap[type]}
        </div>
        <div className="flex-1 min-w-0">
          <pre className="text-white/90 text-sm md:text-base whitespace-pre-wrap font-sans leading-relaxed">
            {displayedText}
          </pre>
          {children && <div className="mt-4">{children}</div>}
        </div>
      </div>
    </div>
  );
}
