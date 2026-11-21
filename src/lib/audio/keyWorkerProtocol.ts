/** Messages exchanged with keyWorker.ts. */

export interface KeyWorkerRequest {
  id: number;
  /** Mono samples at ANALYSIS_SAMPLE_RATE. */
  samples: Float32Array;
}

export type KeyWorkerResponse =
  | { id: number; key: string; scale: string; strength: number }
  | { id: number; error: string };
