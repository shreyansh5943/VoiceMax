import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { VoiceScoreCircle } from "@/components/VoiceScoreCircle";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Calendar, TrendingUp, Mic } from "lucide-react";
import { getVoiceRecords, type VoiceRecord } from "@/lib/voice-analysis";
import { format } from "date-fns";

export default function ProgressPage() {
  const navigate = useNavigate();
  const [records, setRecords] = useState<VoiceRecord[]>([]);

  useEffect(() => {
    const data = getVoiceRecords();
    if (data.length === 0) {
      navigate("/record");
    } else {
      setRecords(data);
    }
  }, [navigate]);

  const chartData = records.map((record) => ({
    date: format(new Date(record.date), "MMM d"),
    score: record.metrics.overallScore,
    pitch: record.metrics.pitchScore,
    stability: record.metrics.stabilityScore,
    resonance: record.metrics.resonanceScore,
  }));

  const latestRecord = records[records.length - 1];
  const previousRecord = records.length > 1 ? records[records.length - 2] : null;
  const scoreDiff = previousRecord
    ? latestRecord.metrics.overallScore - previousRecord.metrics.overallScore
    : 0;

  return (
    <Layout>
      <div className="container mx-auto px-4 py-12">
        <div className="text-center mb-8">
          <h1 className="font-display text-3xl font-bold md:text-4xl">
            Your Progress
          </h1>
          <p className="mt-2 text-muted-foreground">
            Track your voice improvement over time
          </p>
        </div>

        {/* Summary Cards */}
        <div className="grid gap-4 md:grid-cols-3 mb-12">
          <div className="rounded-xl border border-border bg-card p-6 text-center">
            <VoiceScoreCircle score={latestRecord?.metrics.overallScore || 0} size="md" animated={false} />
            <p className="mt-4 text-sm text-muted-foreground">Current Score</p>
          </div>

          <div className="rounded-xl border border-border bg-card p-6 flex flex-col items-center justify-center">
            <div className="flex items-center gap-2">
              <TrendingUp
                className={`h-8 w-8 ${scoreDiff >= 0 ? "text-emerald-500" : "text-red-500"}`}
              />
              <span className={`font-display text-4xl font-bold ${scoreDiff >= 0 ? "text-emerald-500" : "text-red-500"}`}>
                {scoreDiff >= 0 ? "+" : ""}
                {scoreDiff}
              </span>
            </div>
            <p className="mt-4 text-sm text-muted-foreground">Change from last</p>
          </div>

          <div className="rounded-xl border border-border bg-card p-6 flex flex-col items-center justify-center">
            <div className="flex items-center gap-2">
              <Calendar className="h-8 w-8 text-primary" />
              <span className="font-display text-4xl font-bold">{records.length}</span>
            </div>
            <p className="mt-4 text-sm text-muted-foreground">Total recordings</p>
          </div>
        </div>

        {/* Score History Chart */}
        {chartData.length > 1 && (
          <div className="rounded-xl border border-border bg-card p-6 mb-8">
            <h2 className="font-display text-xl font-semibold mb-6">Score History</h2>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 20%, 15%)" />
                  <XAxis
                    dataKey="date"
                    stroke="hsl(220, 10%, 55%)"
                    fontSize={12}
                  />
                  <YAxis
                    domain={[0, 100]}
                    stroke="hsl(220, 10%, 55%)"
                    fontSize={12}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(220, 25%, 9%)",
                      border: "1px solid hsl(220, 20%, 15%)",
                      borderRadius: "8px",
                    }}
                    labelStyle={{ color: "hsl(220, 10%, 95%)" }}
                  />
                  <Line
                    type="monotone"
                    dataKey="score"
                    stroke="hsl(180, 70%, 50%)"
                    strokeWidth={2}
                    dot={{ fill: "hsl(180, 70%, 50%)" }}
                    name="Overall"
                  />
                  <Line
                    type="monotone"
                    dataKey="pitch"
                    stroke="hsl(200, 80%, 55%)"
                    strokeWidth={1.5}
                    dot={false}
                    name="Pitch"
                    strokeDasharray="5 5"
                  />
                  <Line
                    type="monotone"
                    dataKey="resonance"
                    stroke="hsl(280, 60%, 60%)"
                    strokeWidth={1.5}
                    dot={false}
                    name="Resonance"
                    strokeDasharray="5 5"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* Recording History */}
        <div className="rounded-xl border border-border bg-card p-6">
          <h2 className="font-display text-xl font-semibold mb-6">Recording History</h2>
          <div className="space-y-3">
            {[...records].reverse().map((record, index) => (
              <div
                key={record.id}
                className="flex items-center justify-between py-3 px-4 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                    <Mic className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium">
                      Recording #{records.length - index}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {format(new Date(record.date), "MMMM d, yyyy 'at' h:mm a")}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-display text-xl font-bold text-primary">
                    {record.metrics.overallScore}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {record.metrics.category}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Action */}
        <div className="mt-8 text-center">
          <Button size="lg" className="glow-primary" asChild>
            <Link to="/record">
              <Mic className="mr-2 h-5 w-5" />
              New Recording
            </Link>
          </Button>
        </div>
      </div>
    </Layout>
  );
}
