import { cn } from "@/lib/utils";
import { LucideIcon } from "lucide-react";

interface MetricCardProps {
  title: string;
  score: number;
  value: string;
  description: string;
  icon: LucideIcon;
  colorClass: string;
  className?: string;
}

export function MetricCard({
  title,
  score,
  value,
  description,
  icon: Icon,
  colorClass,
  className,
}: MetricCardProps) {
  const getScoreLabel = (s: number) => {
    if (s >= 85) return "Excellent";
    if (s >= 70) return "Good";
    if (s >= 55) return "Average";
    return "Needs Work";
  };

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-xl border border-border bg-card p-5 transition-all hover:border-primary/30",
        className
      )}
    >
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className={cn("rounded-lg p-2", colorClass.replace("text-", "bg-").replace("voice-", "voice-") + "/10")}>
            <Icon className={cn("h-5 w-5", colorClass)} />
          </div>
          <div>
            <h3 className="font-medium text-foreground">{title}</h3>
            <p className="text-sm text-muted-foreground">{value}</p>
          </div>
        </div>
        <div className="text-right">
          <div className={cn("text-2xl font-display font-bold", colorClass)}>
            {score}
          </div>
          <div className="text-xs text-muted-foreground">{getScoreLabel(score)}</div>
        </div>
      </div>
      
      {/* Progress bar */}
      <div className="mt-4 h-1.5 rounded-full bg-muted">
        <div
          className={cn("h-full rounded-full transition-all", colorClass.replace("text-", "bg-"))}
          style={{ width: `${score}%` }}
        />
      </div>
      
      <p className="mt-3 text-xs text-muted-foreground">{description}</p>
    </div>
  );
}
