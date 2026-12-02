/**
 * Downloads a Deezer preview once, and uses the same bytes both for playback
 * and for key analysis.
 */

import type { SongResult } from '../game/session';
import type { KeyEstimate } from '../music/keys';
import { estimateKey } from './keyAnalysis';

/** Essentia's KeyExtractor defaults to 44.1 kHz. */
export const ANALYSIS_SAMPLE_RATE = 44_100;

export interface LoadedPreview {
  /** Object URL for an <audio> element. Call release() when done. */
  audioUrl: string;
  /** Resolves once the key has been estimated. */
  analysis: Promise<KeyEstimate>;
  release: () => void;
}

export async function loadPreview(previewUrl: string): Promise<LoadedPreview> {
  let bytes: ArrayBuffer;
  try {
    const response = await fetch(previewUrl);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    bytes = await response.arrayBuffer();
  } catch {
    throw new Error("Couldn't download the song preview from Deezer.");
  }

  const audioUrl = URL.createObjectURL(new Blob([bytes], { type: 'audio/mpeg' }));
  // decodeAudioData takes ownership of its buffer, so give it a copy.
  const analysis = decodeToMono(bytes.slice(0)).then(estimateKey);
  return { audioUrl, analysis, release: () => URL.revokeObjectURL(audioUrl) };
}

/** Frees the previews kept on a game's results (see PlayedResult.audioUrl). */
export function releasePreviews(results: readonly SongResult[]): void {
  for (const result of results) if (result.outcome !== 'skipped') URL.revokeObjectURL(result.audioUrl);
}

async function decodeToMono(bytes: ArrayBuffer): Promise<Float32Array> {
  // An OfflineAudioContext decodes and resamples without needing user interaction.
  const context = new OfflineAudioContext(1, 1, ANALYSIS_SAMPLE_RATE);
  const audio = await context.decodeAudioData(bytes);
  const mono = new Float32Array(audio.length);
  for (let channel = 0; channel < audio.numberOfChannels; channel++) {
    const data = audio.getChannelData(channel);
    for (let i = 0; i < data.length; i++) mono[i] += data[i] / audio.numberOfChannels;
  }
  return mono;
}
