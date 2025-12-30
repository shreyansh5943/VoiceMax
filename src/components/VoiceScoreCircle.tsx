import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

interface VoiceScoreCircleProps {
  score: number;
  size?: "sm" | "md" | "lg";
  animated?: boolean;
  className?: string;
}

export function VoiceScoreCircle({
  score,
  size = "lg",
  animated = true,
  className,
}: VoiceScoreCircleProps) {
  const [displayScore, setDisplayScore] = useState(animated ? 0 : score);

  const sizes = {
    sm: { container: "w-24 h-24", text: "text-2xl", stroke: 6 },
    md: { container: "w-36 h-36", text: "text-4xl", stroke: 8 },
    lg: { container: "w-48 h-48", text: "text-5xl", stroke: 10 },
  };

  const { container, text, stroke } = sizes[size];
  const radius = 45;
  const circumference = 2 * Math.PI * radius;
  const progress = (displayScore / 100) * circumference;

  useEffect(() => {
    if (!animated) {
      setDisplayScore(score);
      return;
    }

    let start: number | null = null;
    const duration = 1500;

    const animate = (timestamp: number) => {
      if (!start) start = timestamp;
      const elapsed = timestamp - start;
      const progress = Math.min(elapsed / duration, 1);

      // Easing function for smooth animation
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayScore(Math.round(score * eased));

      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };

    requestAnimationFrame(animate);
  }, [score, animated]);

  const getScoreColor = (s: number) => {
    if (s >= 85) return "text-emerald-400";
    if (s >= 70) return "text-primary";
    if (s >= 55) return "text-amber-400";
    return "text-orange-400";
  };

  const getStrokeColor = (s: number) => {
    if (s >= 85) return "stroke-emerald-400";
    if (s >= 70) return "stroke-primary";
    if (s >= 55) return "stroke-amber-400";
    return "stroke-orange-400";
  };

  return (
    <div className={cn("relative", container, className)}>
      <svg
        className="w-full h-full -rotate-90 transform"
        viewBox="0 0 100 100"
      >
        {/* Background circle */}
        <circle
          cx="50"
          cy="50"
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={stroke}
          className="text-muted/30"
        />
        {/* Progress circle */}
        <circle
          cx="50"
          cy="50"
          r={radius}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference - progress}
          className={cn("transition-all duration-300", getStrokeColor(displayScore))}
          style={{
            filter: "drop-shadow(0 0 10px currentColor)",
          }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className={cn("font-display font-bold", text, getScoreColor(displayScore))}>
          {displayScore}
        </span>
        <span className="text-sm text-muted-foreground font-medium">Voice Score</span>
      </div>
    </div>
  );
}
