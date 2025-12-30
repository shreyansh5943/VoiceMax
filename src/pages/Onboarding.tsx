import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Activity, Mic, ChevronRight, Volume2, BarChart3 } from "lucide-react";
import { cn } from "@/lib/utils";

const steps = [
  {
    icon: Activity,
    title: "Welcome to VoiceMax",
    description:
      "You're about to discover insights about your voice that most people never learn. We'll analyze your pitch, resonance, stability, and more.",
  },
  {
    icon: Mic,
    title: "We'll need your microphone",
    description:
      "In a moment, you'll record a short passage. This helps us analyze the unique characteristics of your voice. Make sure you're in a quiet environment.",
  },
  {
    icon: Volume2,
    title: "What we measure",
    description:
      "Pitch depth, vocal stability, chest resonance, projection presence, and speaking rate. These combine into your overall Voice Score.",
  },
  {
    icon: BarChart3,
    title: "Your personalized plan",
    description:
      "Based on your results, we'll create a daily training routine targeting your specific weak areas. Most users see improvement within 2-4 weeks.",
  },
];

export default function Onboarding() {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(0);
  const [micPermissionGranted, setMicPermissionGranted] = useState(false);
  const [isRequestingMic, setIsRequestingMic] = useState(false);

  const requestMicPermission = async () => {
    setIsRequestingMic(true);
    try {
      await navigator.mediaDevices.getUserMedia({ audio: true });
      setMicPermissionGranted(true);
      // Auto-advance after permission granted
      setTimeout(() => {
        setCurrentStep((prev) => Math.min(prev + 1, steps.length - 1));
      }, 500);
    } catch (error) {
      console.error("Microphone permission denied:", error);
    } finally {
      setIsRequestingMic(false);
    }
  };

  const handleNext = () => {
    if (currentStep === 1 && !micPermissionGranted) {
      requestMicPermission();
      return;
    }

    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      navigate("/record");
    }
  };

  const handleSkip = () => {
    navigate("/record");
  };

  const CurrentIcon = steps[currentStep].icon;

  return (
    <Layout hideHeader>
      <div className="min-h-screen flex flex-col">
        {/* Progress bar */}
        <div className="fixed top-0 left-0 right-0 h-1 bg-muted z-50">
          <div
            className="h-full bg-primary transition-all duration-500"
            style={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
          />
        </div>

        {/* Skip button */}
        <div className="absolute top-6 right-6">
          <Button variant="ghost" size="sm" onClick={handleSkip}>
            Skip
          </Button>
        </div>

        {/* Main content */}
        <div className="flex-1 flex items-center justify-center p-6">
          <div className="w-full max-w-lg text-center">
            {/* Icon */}
            <div className="mb-8 flex justify-center">
              <div
                className={cn(
                  "relative flex h-24 w-24 items-center justify-center rounded-2xl transition-all duration-500",
                  currentStep === 1 && micPermissionGranted
                    ? "bg-emerald-500/10"
                    : "bg-primary/10"
                )}
              >
                <CurrentIcon
                  className={cn(
                    "h-12 w-12 transition-all duration-500",
                    currentStep === 1 && micPermissionGranted
                      ? "text-emerald-500"
                      : "text-primary"
                  )}
                />
                {currentStep === 1 && micPermissionGranted && (
                  <div className="absolute -bottom-2 -right-2 flex h-8 w-8 items-center justify-center rounded-full bg-emerald-500 text-background">
                    ✓
                  </div>
                )}
              </div>
            </div>

            {/* Content */}
            <h1 className="font-display text-3xl font-bold md:text-4xl">
              {steps[currentStep].title}
            </h1>
            <p className="mt-4 text-lg text-muted-foreground">
              {steps[currentStep].description}
            </p>

            {/* Microphone permission status */}
            {currentStep === 1 && micPermissionGranted && (
              <div className="mt-6 inline-flex items-center gap-2 rounded-full bg-emerald-500/10 px-4 py-2 text-sm text-emerald-500">
                <Mic className="h-4 w-4" />
                Microphone access granted
              </div>
            )}

            {/* Action button */}
            <div className="mt-10">
              <Button
                size="lg"
                className="text-base px-8 h-12 glow-primary"
                onClick={handleNext}
                disabled={isRequestingMic}
              >
                {isRequestingMic ? (
                  "Requesting access..."
                ) : currentStep === 1 && !micPermissionGranted ? (
                  <>
                    Allow Microphone
                    <Mic className="ml-2 h-5 w-5" />
                  </>
                ) : currentStep === steps.length - 1 ? (
                  <>
                    Start Recording
                    <ChevronRight className="ml-2 h-5 w-5" />
                  </>
                ) : (
                  <>
                    Continue
                    <ChevronRight className="ml-2 h-5 w-5" />
                  </>
                )}
              </Button>
            </div>

            {/* Step indicators */}
            <div className="mt-12 flex justify-center gap-2">
              {steps.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentStep(index)}
                  className={cn(
                    "h-2 rounded-full transition-all duration-300",
                    index === currentStep
                      ? "w-8 bg-primary"
                      : index < currentStep
                      ? "w-2 bg-primary/50"
                      : "w-2 bg-muted"
                  )}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
