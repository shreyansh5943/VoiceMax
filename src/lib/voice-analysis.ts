// VoiceMax Voice Analysis Engine
// Browser-based audio analysis using Web Audio API

export interface VoiceMetrics {
  pitch: number;        // Average fundamental frequency (Hz)
  pitchScore: number;   // 0-100
  stability: number;    // Pitch variance
  stabilityScore: number;
  resonance: number;    // Low-frequency energy ratio
  resonanceScore: number;
  presence: number;     // RMS loudness consistency
  presenceScore: number;
  speakingRate: number; // Estimated words per minute
  rateScore: number;
  overallScore: number;
  category: 'Developing' | 'Controlled' | 'Strong' | 'Exceptional';
}

export interface AnalysisProgress {
  stage: string;
  progress: number;
}

// Autocorrelation-based pitch detection
function detectPitch(buffer: Float32Array, sampleRate: number): number {
  const SIZE = buffer.length;
  const MAX_SAMPLES = Math.floor(SIZE / 2);
  let bestOffset = -1;
  let bestCorrelation = 0;
  let foundGoodCorrelation = false;
  const correlations = new Float32Array(MAX_SAMPLES);

  for (let offset = 0; offset < MAX_SAMPLES; offset++) {
    let correlation = 0;
    for (let i = 0; i < MAX_SAMPLES; i++) {
      correlation += Math.abs(buffer[i] - buffer[i + offset]);
    }
    correlation = 1 - correlation / MAX_SAMPLES;
    correlations[offset] = correlation;

    if (correlation > 0.9 && correlation > bestCorrelation) {
      bestCorrelation = correlation;
      bestOffset = offset;
      foundGoodCorrelation = true;
    } else if (foundGoodCorrelation) {
      const shift = (correlations[bestOffset + 1] - correlations[bestOffset - 1]) /
        (2 * (2 * correlations[bestOffset] - correlations[bestOffset - 1] - correlations[bestOffset + 1]));
      return sampleRate / (bestOffset + shift);
    }
  }

  if (bestCorrelation > 0.01) {
    return sampleRate / bestOffset;
  }
  return -1;
}

// Calculate RMS (Root Mean Square) for loudness
function calculateRMS(buffer: Float32Array): number {
  let sum = 0;
  for (let i = 0; i < buffer.length; i++) {
    sum += buffer[i] * buffer[i];
  }
  return Math.sqrt(sum / buffer.length);
}

// Analyze frequency bands for resonance estimation
function analyzeFrequencyBands(analyser: AnalyserNode): { low: number; mid: number; high: number } {
  const bufferLength = analyser.frequencyBinCount;
  const dataArray = new Uint8Array(bufferLength);
  analyser.getByteFrequencyData(dataArray);

  const lowEnd = Math.floor(bufferLength * 0.1);
  const midEnd = Math.floor(bufferLength * 0.4);

  let lowSum = 0, midSum = 0, highSum = 0;

  for (let i = 0; i < lowEnd; i++) lowSum += dataArray[i];
  for (let i = lowEnd; i < midEnd; i++) midSum += dataArray[i];
  for (let i = midEnd; i < bufferLength; i++) highSum += dataArray[i];

  const lowAvg = lowSum / lowEnd;
  const midAvg = midSum / (midEnd - lowEnd);
  const highAvg = highSum / (bufferLength - midEnd);

  return { low: lowAvg, mid: midAvg, high: highAvg };
}

// Detect silence gaps for speaking rate estimation
function detectSilenceGaps(buffer: Float32Array, sampleRate: number, threshold: number = 0.02): number {
  const windowSize = Math.floor(sampleRate * 0.05); // 50ms windows
  let gapCount = 0;
  let inSilence = false;

  for (let i = 0; i < buffer.length; i += windowSize) {
    const windowEnd = Math.min(i + windowSize, buffer.length);
    let maxAmp = 0;
    for (let j = i; j < windowEnd; j++) {
      maxAmp = Math.max(maxAmp, Math.abs(buffer[j]));
    }

    if (maxAmp < threshold && !inSilence) {
      inSilence = true;
      gapCount++;
    } else if (maxAmp >= threshold) {
      inSilence = false;
    }
  }

  return gapCount;
}

// Score calculation helpers
function calculatePitchScore(avgPitch: number): number {
  // Ideal male speaking pitch: 85-180 Hz, optimal around 100-130 Hz
  if (avgPitch < 60 || avgPitch > 300) return 30;
  if (avgPitch >= 85 && avgPitch <= 130) return 85 + (1 - Math.abs(avgPitch - 107.5) / 22.5) * 15;
  if (avgPitch > 130 && avgPitch <= 180) return 70 - (avgPitch - 130) * 0.4;
  if (avgPitch < 85) return 60 + (avgPitch - 60) * 0.4;
  return 50;
}

function calculateStabilityScore(variance: number): number {
  // Lower variance = more stable = higher score
  if (variance < 5) return 95;
  if (variance < 10) return 85;
  if (variance < 20) return 70;
  if (variance < 35) return 55;
  return 40;
}

function calculateResonanceScore(lowRatio: number): number {
  // Higher low-frequency energy ratio indicates chest resonance
  if (lowRatio > 0.5) return 90;
  if (lowRatio > 0.4) return 80;
  if (lowRatio > 0.3) return 65;
  if (lowRatio > 0.2) return 50;
  return 40;
}

function calculatePresenceScore(rmsConsistency: number): number {
  // Higher consistency = more controlled projection
  return Math.min(95, Math.max(35, rmsConsistency * 100));
}

function calculateRateScore(wordsPerMinute: number): number {
  // Ideal speaking rate: 120-150 wpm
  if (wordsPerMinute >= 120 && wordsPerMinute <= 150) return 90;
  if (wordsPerMinute >= 100 && wordsPerMinute <= 170) return 75;
  if (wordsPerMinute >= 80 && wordsPerMinute <= 200) return 60;
  return 45;
}

function getCategory(score: number): VoiceMetrics['category'] {
  if (score >= 85) return 'Exceptional';
  if (score >= 70) return 'Strong';
  if (score >= 55) return 'Controlled';
  return 'Developing';
}

// Main analysis function
export async function analyzeVoice(
  audioBuffer: AudioBuffer,
  onProgress?: (progress: AnalysisProgress) => void
): Promise<VoiceMetrics> {
  const sampleRate = audioBuffer.sampleRate;
  const channelData = audioBuffer.getChannelData(0);

  onProgress?.({ stage: 'Analyzing pitch characteristics...', progress: 20 });
  await new Promise(r => setTimeout(r, 500));

  // Pitch analysis - sample multiple segments
  const segmentSize = Math.floor(sampleRate * 0.1); // 100ms segments
  const pitches: number[] = [];

  for (let i = 0; i < channelData.length - segmentSize; i += segmentSize) {
    const segment = channelData.slice(i, i + segmentSize);
    const pitch = detectPitch(segment, sampleRate);
    if (pitch > 50 && pitch < 500) {
      pitches.push(pitch);
    }
  }

  const avgPitch = pitches.length > 0 
    ? pitches.reduce((a, b) => a + b, 0) / pitches.length 
    : 120;
  const pitchVariance = pitches.length > 1
    ? Math.sqrt(pitches.reduce((sum, p) => sum + Math.pow(p - avgPitch, 2), 0) / pitches.length)
    : 15;

  onProgress?.({ stage: 'Measuring vocal stability...', progress: 40 });
  await new Promise(r => setTimeout(r, 400));

  // RMS analysis for presence/loudness consistency
  const rmsValues: number[] = [];
  for (let i = 0; i < channelData.length - segmentSize; i += segmentSize) {
    const segment = channelData.slice(i, i + segmentSize);
    const rms = calculateRMS(segment);
    if (rms > 0.01) rmsValues.push(rms);
  }

  const avgRMS = rmsValues.reduce((a, b) => a + b, 0) / rmsValues.length || 0.1;
  const rmsVariance = Math.sqrt(
    rmsValues.reduce((sum, r) => sum + Math.pow(r - avgRMS, 2), 0) / rmsValues.length
  );
  const rmsConsistency = 1 - Math.min(1, rmsVariance / avgRMS);

  onProgress?.({ stage: 'Calculating resonance...', progress: 60 });
  await new Promise(r => setTimeout(r, 400));

  // Simple FFT-based resonance estimation
  const fftSize = 2048;
  const offlineContext = new OfflineAudioContext(1, channelData.length, sampleRate);
  const source = offlineContext.createBufferSource();
  source.buffer = audioBuffer;
  const analyser = offlineContext.createAnalyser();
  analyser.fftSize = fftSize;
  source.connect(analyser);
  analyser.connect(offlineContext.destination);
  source.start();

  await offlineContext.startRendering();
  const bands = analyzeFrequencyBands(analyser);
  const totalEnergy = bands.low + bands.mid + bands.high;
  const lowRatio = totalEnergy > 0 ? bands.low / totalEnergy : 0.3;

  onProgress?.({ stage: 'Estimating speaking rate...', progress: 80 });
  await new Promise(r => setTimeout(r, 400));

  // Speaking rate estimation
  const silenceGaps = detectSilenceGaps(channelData, sampleRate);
  const durationSeconds = channelData.length / sampleRate;
  const estimatedWords = silenceGaps + 1; // Rough estimate: gaps ≈ word boundaries
  const wordsPerMinute = (estimatedWords / durationSeconds) * 60;

  onProgress?.({ stage: 'Generating your voice score...', progress: 95 });
  await new Promise(r => setTimeout(r, 300));

  // Calculate individual scores
  const pitchScore = calculatePitchScore(avgPitch);
  const stabilityScore = calculateStabilityScore(pitchVariance);
  const resonanceScore = calculateResonanceScore(lowRatio);
  const presenceScore = calculatePresenceScore(rmsConsistency);
  const rateScore = calculateRateScore(wordsPerMinute);

  // Weighted overall score
  const overallScore = Math.round(
    pitchScore * 0.30 +
    resonanceScore * 0.25 +
    stabilityScore * 0.20 +
    presenceScore * 0.15 +
    rateScore * 0.10
  );

  return {
    pitch: Math.round(avgPitch),
    pitchScore: Math.round(pitchScore),
    stability: Math.round(pitchVariance * 10) / 10,
    stabilityScore: Math.round(stabilityScore),
    resonance: Math.round(lowRatio * 100),
    resonanceScore: Math.round(resonanceScore),
    presence: Math.round(rmsConsistency * 100),
    presenceScore: Math.round(presenceScore),
    speakingRate: Math.round(wordsPerMinute),
    rateScore: Math.round(rateScore),
    overallScore,
    category: getCategory(overallScore),
  };
}

// Generate training routine based on weak areas
export interface Exercise {
  id: string;
  name: string;
  duration: number; // minutes
  description: string;
  goal: string;
  instructions: string[];
}

export function generateRoutine(metrics: VoiceMetrics): Exercise[] {
  const exercises: Exercise[] = [];

  // Always include breathing
  exercises.push({
    id: 'breathing',
    name: 'Diaphragmatic Breathing',
    duration: 3,
    description: 'Build the foundation for vocal power',
    goal: 'Develop proper breath support for speaking',
    instructions: [
      'Sit or stand with good posture',
      'Place one hand on your chest, one on your belly',
      'Breathe in slowly through your nose for 4 seconds',
      'Feel your belly expand, chest stays still',
      'Exhale slowly through your mouth for 6 seconds',
      'Repeat for the full duration',
    ],
  });

  // Pitch exercises if score is low
  if (metrics.pitchScore < 70) {
    exercises.push({
      id: 'pitch-descent',
      name: 'Pitch Descent Drill',
      duration: 4,
      description: 'Train your voice to sit lower naturally',
      goal: 'Lower average speaking pitch',
      instructions: [
        'Start humming at a comfortable pitch',
        'Slowly slide your hum down to your lowest comfortable note',
        'Hold the low note for 3 seconds',
        'Return to starting pitch',
        'Repeat, trying to go slightly lower each time',
        'Focus on keeping the sound relaxed, not strained',
      ],
    });
  }

  // Resonance exercises
  if (metrics.resonanceScore < 70) {
    exercises.push({
      id: 'chest-resonance',
      name: 'Chest Resonance Humming',
      duration: 3,
      description: 'Develop a richer, fuller voice',
      goal: 'Increase chest voice resonance',
      instructions: [
        'Place your hand on your chest',
        'Hum a low "mmmm" sound',
        'Feel the vibration in your chest',
        'If vibration is weak, lower the pitch',
        'Sustain for 5 seconds, rest, repeat',
        'Try adding vowel sounds: "mmmm-ahhh"',
      ],
    });
  }

  // Stability exercises
  if (metrics.stabilityScore < 70) {
    exercises.push({
      id: 'slow-reading',
      name: 'Slow Reading Practice',
      duration: 4,
      description: 'Develop controlled, steady speech',
      goal: 'Improve vocal stability and control',
      instructions: [
        'Choose any text or passage',
        'Read aloud at half your normal speed',
        'Focus on keeping each word at the same volume',
        'Maintain a consistent pitch throughout',
        'Pause naturally between sentences',
        'Gradually increase speed while maintaining control',
      ],
    });
  }

  // Presence exercises
  if (metrics.presenceScore < 70) {
    exercises.push({
      id: 'projection',
      name: 'Vocal Projection Drill',
      duration: 3,
      description: 'Command attention with your voice',
      goal: 'Improve vocal presence and projection',
      instructions: [
        'Stand and imagine speaking to someone across a room',
        'Say "Good morning" at a comfortable volume',
        'Repeat, projecting as if they\'re further away',
        'Focus on using breath, not straining throat',
        'Practice with different phrases',
        'Maintain the same relaxed tone at higher volume',
      ],
    });
  }

  // Always end with integration exercise
  exercises.push({
    id: 'integration',
    name: 'Integration Speaking',
    duration: 3,
    description: 'Put it all together',
    goal: 'Apply all techniques in natural speech',
    instructions: [
      'Speak freely about any topic for 1 minute',
      'Focus on breathing deeply',
      'Keep your pitch relaxed and low',
      'Project with confidence',
      'Maintain a steady pace',
      'Record yourself and listen back if possible',
    ],
  });

  return exercises;
}

// Mock storage for demo purposes (replace with MongoDB Data API calls)
export interface VoiceRecord {
  id: string;
  date: string;
  metrics: VoiceMetrics;
}

export function saveVoiceRecord(metrics: VoiceMetrics): VoiceRecord {
  const record: VoiceRecord = {
    id: crypto.randomUUID(),
    date: new Date().toISOString(),
    metrics,
  };

  const existing = localStorage.getItem('voicemax_records');
  const records: VoiceRecord[] = existing ? JSON.parse(existing) : [];
  records.push(record);
  localStorage.setItem('voicemax_records', JSON.stringify(records));

  return record;
}

export function getVoiceRecords(): VoiceRecord[] {
  const existing = localStorage.getItem('voicemax_records');
  return existing ? JSON.parse(existing) : [];
}

export function getLatestRecord(): VoiceRecord | null {
  const records = getVoiceRecords();
  return records.length > 0 ? records[records.length - 1] : null;
}
