import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import {
  Clock,
  Play,
  Wind,
  Music,
  Volume2,
  BookOpen,
  Sparkles,
} from "lucide-react";
import { generateRoutine, getLatestRecord, type Exercise } from "@/lib/voice-analysis";
import { cn } from "@/lib/utils";

const exerciseIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  breathing: Wind,
  "pitch-descent": Music,
  "chest-resonance": Volume2,
  "slow-reading": BookOpen,
  projection: Volume2,
  integration: Sparkles,
};

export default function Routine() {
  const navigate = useNavigate();
  const [exercises, setExercises] = useState<Exercise[]>([]);

  useEffect(() => {
    const record = getLatestRecord();
    if (record) {
      const routine = generateRoutine(record.metrics);
      setExercises(routine);
    } else {
      // No data, redirect to record
      navigate("/record");
    }
  }, [navigate]);

  const totalDuration = exercises.reduce((sum, ex) => sum + ex.duration, 0);

  const handleStartTraining = () => {
    sessionStorage.setItem("voicemax_routine", JSON.stringify(exercises));
    navigate("/practice");
  };

  return (
    <Layout>
      <div className="container mx-auto px-4 py-12 max-w-2xl">
        <div className="text-center mb-8">
          <h1 className="font-display text-3xl font-bold md:text-4xl">
            Your Daily Routine
          </h1>
          <p className="mt-2 text-muted-foreground">
            Personalized exercises based on your voice analysis
          </p>
        </div>

        {/* Summary Card */}
        <div className="rounded-xl border border-primary/30 bg-primary/5 p-6 mb-8">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Today's Routine</p>
              <p className="font-display text-2xl font-bold">
                {exercises.length} exercises
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm text-muted-foreground">Total Time</p>
              <div className="flex items-center gap-2 font-display text-2xl font-bold text-primary">
                <Clock className="h-5 w-5" />
                {totalDuration} min
              </div>
            </div>
          </div>
        </div>

        {/* Exercise List */}
        <div className="space-y-4 mb-8">
          {exercises.map((exercise, index) => {
            const Icon = exerciseIcons[exercise.id] || Wind;
            return (
              <div
                key={exercise.id}
                className={cn(
                  "rounded-xl border border-border bg-card p-5 transition-all hover:border-primary/30",
                  "animate-fade-in-up"
                )}
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                    <Icon className="h-6 w-6 text-primary" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-semibold">{exercise.name}</h3>
                        <p className="text-sm text-muted-foreground mt-1">
                          {exercise.description}
                        </p>
                      </div>
                      <span className="shrink-0 text-sm font-medium text-primary">
                        {exercise.duration} min
                      </span>
                    </div>
                    <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
                      <span className="rounded-full bg-muted px-2 py-1">
                        Goal: {exercise.goal}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Start Button */}
        <div className="flex flex-col items-center gap-4">
          <Button
            size="lg"
            className="text-base px-8 h-12 glow-primary w-full sm:w-auto"
            onClick={handleStartTraining}
          >
            <Play className="mr-2 h-5 w-5" />
            Start Training
          </Button>
          <Button variant="ghost" asChild>
            <Link to="/dashboard">Back to Dashboard</Link>
          </Button>
        </div>

        {/* Tips */}
        <div className="mt-12 rounded-xl border border-border bg-card/50 p-6">
          <h3 className="font-semibold mb-3">Training Tips</h3>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li className="flex items-start gap-2">
              <span className="text-primary">•</span>
              Complete your routine at the same time each day for best results
            </li>
            <li className="flex items-start gap-2">
              <span className="text-primary">•</span>
              Warm up with water and avoid straining your voice
            </li>
            <li className="flex items-start gap-2">
              <span className="text-primary">•</span>
              Focus on quality over speed — controlled practice builds lasting habits
            </li>
          </ul>
        </div>
      </div>
    </Layout>
  );
}
