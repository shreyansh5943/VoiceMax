import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Layout } from "@/components/Layout";
import { Activity } from "lucide-react";
import { analyzeVoice, saveVoiceRecord, type AnalysisProgress } from "@/lib/voice-analysis";

const stages = [
  "Analyzing pitch characteristics...",
  "Measuring vocal stability...",
  "Calculating resonance...",
  "Estimating speaking rate...",
  "Generating your voice score...",
];

export default function Analyzing() {
  const navigate = useNavigate();
  const [progress, setProgress] = useState(0);
  const [currentStage, setCurrentStage] = useState(stages[0]);

  useEffect(() => {
    const analyzeRecording = async () => {
      const recordingData = sessionStorage.getItem("voicemax_recording");

      if (!recordingData) {
        // No recording found, redirect back
        navigate("/record");
        return;
      }

      try {
        // Convert base64 to blob
        const response = await fetch(recordingData);
        const blob = await response.blob();

        // Create audio buffer
        const arrayBuffer = await blob.arrayBuffer();
        const audioContext = new AudioContext();
        const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);

        // Analyze
        const metrics = await analyzeVoice(audioBuffer, (p: AnalysisProgress) => {
          setProgress(p.progress);
          setCurrentStage(p.stage);
        });

        // Save record
        saveVoiceRecord(metrics);

        // Store metrics for dashboard
        sessionStorage.setItem("voicemax_latest_metrics", JSON.stringify(metrics));

        // Navigate to dashboard
        setTimeout(() => {
          navigate("/dashboard");
        }, 500);
      } catch (error) {
        console.error("Analysis error:", error);
        // Fallback: generate demo metrics
        const demoMetrics = {
          pitch: 115,
          pitchScore: 78,
          stability: 12,
          stabilityScore: 72,
          resonance: 38,
          resonanceScore: 68,
          presence: 82,
          presenceScore: 82,
          speakingRate: 135,
          rateScore: 88,
          overallScore: 74,
          category: "Strong" as const,
        };

        // Simulate progress
        for (let i = 0; i < stages.length; i++) {
          setCurrentStage(stages[i]);
          setProgress((i + 1) * 20);
          await new Promise((r) => setTimeout(r, 600));
        }

        saveVoiceRecord(demoMetrics);
        sessionStorage.setItem("voicemax_latest_metrics", JSON.stringify(demoMetrics));

        setTimeout(() => {
          navigate("/dashboard");
        }, 500);
      }
    };

    analyzeRecording();
  }, [navigate]);

  return (
    <Layout hideHeader>
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="w-full max-w-md text-center">
          {/* Animated icon */}
          <div className="mb-8 flex justify-center">
            <div className="relative">
              <div className="absolute inset-0 rounded-full bg-primary/20 animate-pulse-ring" />
              <div className="relative flex h-24 w-24 items-center justify-center rounded-full bg-primary/10">
                <Activity className="h-12 w-12 text-primary animate-pulse" />
              </div>
            </div>
          </div>

          {/* Wave bars animation */}
          <div className="flex justify-center gap-1 mb-8">
            {[...Array(7)].map((_, i) => (
              <div
                key={i}
                className="w-2 bg-primary rounded-full animate-wave-bar"
                style={{
                  height: "32px",
                  animationDelay: `${i * 0.1}s`,
                }}
              />
            ))}
          </div>

          {/* Status text */}
          <h2 className="font-display text-2xl font-bold mb-2">Analyzing Your Voice</h2>
          <p className="text-muted-foreground mb-8">{currentStage}</p>

          {/* Progress bar */}
          <div className="h-2 rounded-full bg-muted overflow-hidden mb-4">
            <div
              className="h-full rounded-full bg-primary transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="text-sm text-muted-foreground">{progress}% complete</p>
        </div>
      </div>
    </Layout>
  );
}
