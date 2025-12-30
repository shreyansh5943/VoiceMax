import { useEffect, useState, useRef } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  ChevronLeft,
  ChevronRight,
  Play,
  Pause,
  RotateCcw,
  CheckCircle2,
} from "lucide-react";
import { type Exercise } from "@/lib/voice-analysis";
import { cn } from "@/lib/utils";

export default function Practice() {
  const navigate = useNavigate();
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [completedExercises, setCompletedExercises] = useState<Set<number>>(new Set());
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const routineData = sessionStorage.getItem("voicemax_routine");
    if (routineData) {
      const parsed = JSON.parse(routineData);
      setExercises(parsed);
      setTimeRemaining(parsed[0]?.duration * 60 || 0);
    } else {
      navigate("/routine");
    }
  }, [navigate]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  useEffect(() => {
    if (exercises[currentIndex]) {
      setTimeRemaining(exercises[currentIndex].duration * 60);
      setIsTimerRunning(false);
    }
  }, [currentIndex, exercises]);

  const startTimer = () => {
    setIsTimerRunning(true);
    timerRef.current = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          if (timerRef.current) clearInterval(timerRef.current);
          setIsTimerRunning(false);
          setCompletedExercises((s) => new Set(s).add(currentIndex));
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const pauseTimer = () => {
    setIsTimerRunning(false);
    if (timerRef.current) clearInterval(timerRef.current);
  };

  const resetTimer = () => {
    pauseTimer();
    if (exercises[currentIndex]) {
      setTimeRemaining(exercises[currentIndex].duration * 60);
    }
  };

  const goToNext = () => {
    if (currentIndex < exercises.length - 1) {
      setCurrentIndex(currentIndex + 1);
    }
  };

  const goToPrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  const completeSession = () => {
    sessionStorage.removeItem("voicemax_routine");
    navigate("/dashboard");
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  if (exercises.length === 0) {
    return (
      <Layout>
        <div className="min-h-screen flex items-center justify-center">
          <div className="animate-pulse">Loading...</div>
        </div>
      </Layout>
    );
  }

  const currentExercise = exercises[currentIndex];
  const totalDuration = currentExercise.duration * 60;
  const progress = ((totalDuration - timeRemaining) / totalDuration) * 100;
  const isCompleted = completedExercises.has(currentIndex);
  const allCompleted = completedExercises.size === exercises.length;

  return (
    <Layout>
      <div className="container mx-auto px-4 py-12 max-w-2xl">
        {/* Progress indicator */}
        <div className="flex items-center justify-between mb-8">
          <span className="text-sm text-muted-foreground">
            Exercise {currentIndex + 1} of {exercises.length}
          </span>
          <div className="flex gap-1.5">
            {exercises.map((_, i) => (
              <div
                key={i}
                className={cn(
                  "h-2 w-8 rounded-full transition-all",
                  i === currentIndex
                    ? "bg-primary"
                    : completedExercises.has(i)
                    ? "bg-emerald-500"
                    : "bg-muted"
                )}
              />
            ))}
          </div>
        </div>

        {/* Exercise Card */}
        <div className="rounded-2xl border border-border bg-card p-8 mb-8">
          <div className="text-center mb-8">
            <div className="mb-4 inline-flex items-center gap-2">
              {isCompleted && (
                <CheckCircle2 className="h-5 w-5 text-emerald-500" />
              )}
              <h1 className="font-display text-2xl font-bold md:text-3xl">
                {currentExercise.name}
              </h1>
            </div>
            <p className="text-muted-foreground">{currentExercise.description}</p>
          </div>

          {/* Timer */}
          <div className="flex flex-col items-center mb-8">
            <div className="font-mono text-6xl font-bold text-primary mb-4">
              {formatTime(timeRemaining)}
            </div>
            <Progress value={progress} className="w-full max-w-xs h-2" />
          </div>

          {/* Timer Controls */}
          <div className="flex items-center justify-center gap-4 mb-8">
            <Button variant="outline" size="icon" onClick={resetTimer}>
              <RotateCcw className="h-5 w-5" />
            </Button>
            {isTimerRunning ? (
              <Button size="lg" className="h-14 w-14 rounded-full" onClick={pauseTimer}>
                <Pause className="h-6 w-6" />
              </Button>
            ) : (
              <Button
                size="lg"
                className="h-14 w-14 rounded-full glow-primary"
                onClick={startTimer}
              >
                <Play className="h-6 w-6 ml-1" />
              </Button>
            )}
            <Button
              variant="outline"
              size="icon"
              onClick={() => {
                setCompletedExercises((s) => new Set(s).add(currentIndex));
              }}
              disabled={isCompleted}
            >
              <CheckCircle2 className="h-5 w-5" />
            </Button>
          </div>

          {/* Instructions */}
          <div className="border-t border-border pt-6">
            <h3 className="font-semibold mb-4">Instructions</h3>
            <ol className="space-y-3">
              {currentExercise.instructions.map((instruction, i) => (
                <li key={i} className="flex items-start gap-3 text-sm text-muted-foreground">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-medium text-primary">
                    {i + 1}
                  </span>
                  {instruction}
                </li>
              ))}
            </ol>
          </div>
        </div>

        {/* Navigation */}
        <div className="flex items-center justify-between">
          <Button
            variant="outline"
            onClick={goToPrev}
            disabled={currentIndex === 0}
          >
            <ChevronLeft className="mr-2 h-5 w-5" />
            Previous
          </Button>

          {currentIndex === exercises.length - 1 ? (
            <Button
              className="glow-primary"
              onClick={completeSession}
              disabled={!allCompleted}
            >
              Complete Session
              <CheckCircle2 className="ml-2 h-5 w-5" />
            </Button>
          ) : (
            <Button onClick={goToNext}>
              Next
              <ChevronRight className="ml-2 h-5 w-5" />
            </Button>
          )}
        </div>

        {!allCompleted && currentIndex === exercises.length - 1 && (
          <p className="text-center text-sm text-muted-foreground mt-4">
            Complete all exercises to finish the session
          </p>
        )}

        <div className="text-center mt-8">
          <Button variant="ghost" asChild>
            <Link to="/routine">Exit to Routine</Link>
          </Button>
        </div>
      </div>
    </Layout>
  );
}
