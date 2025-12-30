import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { VoiceScoreCircle } from "@/components/VoiceScoreCircle";
import { MetricCard } from "@/components/MetricCard";
import {
  Music,
  Waves,
  Activity,
  Volume2,
  Timer,
  ArrowRight,
  TrendingUp,
} from "lucide-react";
import { type VoiceMetrics, getLatestRecord } from "@/lib/voice-analysis";

export default function Dashboard() {
  const navigate = useNavigate();
  const [metrics, setMetrics] = useState<VoiceMetrics | null>(null);
  const [isNewAnalysis, setIsNewAnalysis] = useState(false);

  useEffect(() => {
    // Check for fresh analysis from session
    const latestMetrics = sessionStorage.getItem("voicemax_latest_metrics");
    if (latestMetrics) {
      setMetrics(JSON.parse(latestMetrics));
      setIsNewAnalysis(true);
      sessionStorage.removeItem("voicemax_latest_metrics");
    } else {
      // Load from storage
      const record = getLatestRecord();
      if (record) {
        setMetrics(record.metrics);
      } else {
        // No data, redirect to record
        navigate("/record");
      }
    }
  }, [navigate]);

  if (!metrics) {
    return (
      <Layout>
        <div className="min-h-screen flex items-center justify-center">
          <div className="animate-pulse">Loading...</div>
        </div>
      </Layout>
    );
  }

  const getCategoryDescription = (category: string) => {
    switch (category) {
      case "Exceptional":
        return "Your voice demonstrates exceptional control and presence. Focus on maintaining these qualities.";
      case "Strong":
        return "Your voice shows strong fundamentals. Targeted exercises can elevate it further.";
      case "Controlled":
        return "Your voice has a solid foundation. Consistent practice will yield noticeable improvements.";
      default:
        return "Your voice has room for growth. Daily training will help develop stronger vocal characteristics.";
    }
  };

  return (
    <Layout>
      <div className="container mx-auto px-4 py-12">
        {/* Hero Score Section */}
        <div className="text-center mb-12">
          {isNewAnalysis && (
            <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2 text-sm text-primary animate-fade-in-up">
              <Activity className="h-4 w-4" />
              Analysis complete!
            </div>
          )}

          <VoiceScoreCircle score={metrics.overallScore} animated={isNewAnalysis} />

          <div className="mt-6">
            <span
              className={`inline-block rounded-full px-4 py-1.5 text-sm font-medium ${
                metrics.category === "Exceptional"
                  ? "bg-emerald-500/10 text-emerald-400"
                  : metrics.category === "Strong"
                  ? "bg-primary/10 text-primary"
                  : metrics.category === "Controlled"
                  ? "bg-amber-500/10 text-amber-400"
                  : "bg-orange-500/10 text-orange-400"
              }`}
            >
              {metrics.category}
            </span>
          </div>

          <p className="mt-4 max-w-md mx-auto text-muted-foreground">
            {getCategoryDescription(metrics.category)}
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12">
          <Button size="lg" className="glow-primary" asChild>
            <Link to="/routine">
              View Daily Plan
              <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
          </Button>
          <Button variant="outline" size="lg" asChild>
            <Link to="/progress">
              <TrendingUp className="mr-2 h-5 w-5" />
              View Progress
            </Link>
          </Button>
        </div>

        {/* Metrics Grid */}
        <div className="mb-8">
          <h2 className="font-display text-xl font-semibold mb-6">Score Breakdown</h2>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <MetricCard
              title="Pitch"
              score={metrics.pitchScore}
              value={`${metrics.pitch} Hz`}
              description="Average fundamental frequency. Lower, controlled pitch projects authority."
              icon={Music}
              colorClass="text-voice-pitch"
            />
            <MetricCard
              title="Stability"
              score={metrics.stabilityScore}
              value={`±${metrics.stability} Hz variance`}
              description="Consistency of pitch throughout speech. Less variance indicates more control."
              icon={Waves}
              colorClass="text-voice-stability"
            />
            <MetricCard
              title="Resonance"
              score={metrics.resonanceScore}
              value={`${metrics.resonance}% chest`}
              description="Proportion of low-frequency energy indicating chest voice resonance."
              icon={Activity}
              colorClass="text-voice-resonance"
            />
            <MetricCard
              title="Presence"
              score={metrics.presenceScore}
              value={`${metrics.presence}% consistent`}
              description="Volume consistency and projection. Higher scores indicate commanding presence."
              icon={Volume2}
              colorClass="text-voice-presence"
            />
            <MetricCard
              title="Speaking Rate"
              score={metrics.rateScore}
              value={`${metrics.speakingRate} WPM`}
              description="Words per minute. 120-150 WPM is ideal for clear, authoritative speech."
              icon={Timer}
              colorClass="text-voice-rate"
            />
          </div>
        </div>

        {/* Improvement Areas */}
        <div className="rounded-xl border border-border bg-card p-6">
          <h3 className="font-semibold mb-4">Priority Focus Areas</h3>
          <div className="space-y-3">
            {[
              { name: "Pitch", score: metrics.pitchScore },
              { name: "Stability", score: metrics.stabilityScore },
              { name: "Resonance", score: metrics.resonanceScore },
              { name: "Presence", score: metrics.presenceScore },
            ]
              .sort((a, b) => a.score - b.score)
              .slice(0, 2)
              .map((item) => (
                <div
                  key={item.name}
                  className="flex items-center justify-between py-2 px-3 rounded-lg bg-muted/50"
                >
                  <span className="text-sm">{item.name}</span>
                  <span className="text-sm text-muted-foreground">
                    Score: {item.score} — Focus on this in your daily routine
                  </span>
                </div>
              ))}
          </div>
        </div>
      </div>
    </Layout>
  );
}
