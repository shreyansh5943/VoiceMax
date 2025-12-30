import { useState, useRef, useCallback, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { WaveformVisualizer } from "@/components/WaveformVisualizer";
import { Mic, Square, Play, RotateCcw, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

const READING_SCRIPT =
  "Today I am recording my voice to analyze pitch, resonance, and control. A strong, controlled voice projects confidence and authority in every conversation.";

const RECORDING_DURATION = 30; // seconds

export default function Record() {
  const navigate = useNavigate();
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [analyser, setAnalyser] = useState<AnalyserNode | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const cleanupRecording = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
    setAnalyser(null);
  }, []);

  useEffect(() => {
    return () => {
      cleanupRecording();
      if (audioUrl) URL.revokeObjectURL(audioUrl);
    };
  }, [cleanupRecording, audioUrl]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          sampleRate: 16000,
        },
      });

      streamRef.current = stream;

      // Setup audio context for visualization
      const audioContext = new AudioContext();
      audioContextRef.current = audioContext;
      const source = audioContext.createMediaStreamSource(stream);
      const analyserNode = audioContext.createAnalyser();
      analyserNode.fftSize = 2048;
      source.connect(analyserNode);
      setAnalyser(analyserNode);

      // Setup media recorder
      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: "audio/webm;codecs=opus",
      });
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        setAudioBlob(blob);
        setAudioUrl(URL.createObjectURL(blob));
      };

      mediaRecorder.start(100);
      setIsRecording(true);
      setRecordingTime(0);

      // Start timer
      timerRef.current = setInterval(() => {
        setRecordingTime((prev) => {
          if (prev >= RECORDING_DURATION - 1) {
            stopRecording();
            return RECORDING_DURATION;
          }
          return prev + 1;
        });
      }, 1000);
    } catch (error) {
      console.error("Error starting recording:", error);
    }
  };

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
    cleanupRecording();
  }, [cleanupRecording]);

  const resetRecording = () => {
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
    }
    setAudioBlob(null);
    setAudioUrl(null);
    setRecordingTime(0);
    setIsPaused(false);
  };

  const handleSubmit = () => {
    if (audioBlob) {
      // Store audio blob in session storage for analysis page
      const reader = new FileReader();
      reader.onloadend = () => {
        sessionStorage.setItem("voicemax_recording", reader.result as string);
        navigate("/analyzing");
      };
      reader.readAsDataURL(audioBlob);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const progress = (recordingTime / RECORDING_DURATION) * 100;

  return (
    <Layout>
      <div className="container mx-auto px-4 py-12 max-w-2xl">
        <div className="text-center mb-8">
          <h1 className="font-display text-3xl font-bold md:text-4xl">
            Record Your Voice
          </h1>
          <p className="mt-2 text-muted-foreground">
            Read the passage below clearly and naturally.
          </p>
        </div>

        {/* Reading Script */}
        <div className="rounded-xl border border-border bg-card p-6 mb-8">
          <p className="text-lg leading-relaxed text-foreground">
            "{READING_SCRIPT}"
          </p>
        </div>

        {/* Waveform Visualization */}
        <div className="mb-8">
          <WaveformVisualizer analyser={analyser} isRecording={isRecording} />
        </div>

        {/* Timer and Progress */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-muted-foreground">Recording time</span>
            <span className="font-mono text-lg font-semibold">
              {formatTime(recordingTime)} / {formatTime(RECORDING_DURATION)}
            </span>
          </div>
          <div className="h-2 rounded-full bg-muted overflow-hidden">
            <div
              className={cn(
                "h-full rounded-full transition-all duration-300",
                isRecording ? "bg-red-500" : audioBlob ? "bg-primary" : "bg-muted"
              )}
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Controls */}
        <div className="flex flex-col items-center gap-4">
          {!audioBlob ? (
            <>
              {!isRecording ? (
                <Button
                  size="lg"
                  className="h-20 w-20 rounded-full glow-primary"
                  onClick={startRecording}
                >
                  <Mic className="h-8 w-8" />
                </Button>
              ) : (
                <Button
                  size="lg"
                  variant="destructive"
                  className="h-20 w-20 rounded-full"
                  onClick={stopRecording}
                >
                  <Square className="h-8 w-8" />
                </Button>
              )}
              <p className="text-sm text-muted-foreground">
                {isRecording ? "Tap to stop" : "Tap to start recording"}
              </p>
            </>
          ) : (
            <>
              {/* Playback controls */}
              <div className="flex items-center gap-4 mb-4">
                <audio src={audioUrl!} controls className="hidden" id="audio-preview" />
                <Button
                  variant="outline"
                  size="lg"
                  onClick={() => {
                    const audio = document.getElementById("audio-preview") as HTMLAudioElement;
                    if (audio.paused) {
                      audio.play();
                      setIsPaused(false);
                    } else {
                      audio.pause();
                      setIsPaused(true);
                    }
                  }}
                >
                  <Play className="h-5 w-5 mr-2" />
                  Preview
                </Button>
                <Button variant="outline" size="lg" onClick={resetRecording}>
                  <RotateCcw className="h-5 w-5 mr-2" />
                  Re-record
                </Button>
              </div>

              <Button
                size="lg"
                className="text-base px-8 h-12 glow-primary"
                onClick={handleSubmit}
              >
                Analyze My Voice
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </>
          )}
        </div>

        {/* Tips */}
        <div className="mt-12 rounded-xl border border-border bg-card/50 p-6">
          <h3 className="font-semibold mb-3">Tips for best results:</h3>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li className="flex items-start gap-2">
              <span className="text-primary">•</span>
              Find a quiet environment with minimal background noise
            </li>
            <li className="flex items-start gap-2">
              <span className="text-primary">•</span>
              Speak at your natural pace and volume
            </li>
            <li className="flex items-start gap-2">
              <span className="text-primary">•</span>
              Hold your device about 6-12 inches from your mouth
            </li>
            <li className="flex items-start gap-2">
              <span className="text-primary">•</span>
              Don't try to alter your voice - we want your authentic sound
            </li>
          </ul>
        </div>
      </div>
    </Layout>
  );
}
