/**
 * Main-thread client for the key analysis worker. Essentia runs in a worker
 * so the analysis doesn't stutter playback or the UI.
 */

import type { KeyEstimate } from '../game/session';
import { parseKey } from '../music/keys';
import type { KeyWorkerRequest, KeyWorkerResponse } from './keyWorkerProtocol';

let worker: Worker | null = null;
let nextRequestId = 0;
const pending = new Map<number, { resolve: (e: KeyEstimate) => void; reject: (e: Error) => void }>();

function getWorker(): Worker {
  if (worker) return worker;
  worker = new Worker(new URL('./keyWorker.ts', import.meta.url), { type: 'module' });
  worker.onmessage = ({ data }: MessageEvent<KeyWorkerResponse>) => {
    const request = pending.get(data.id);
    if (!request) return;
    pending.delete(data.id);
    if ('error' in data) request.reject(new Error(data.error));
    else request.resolve({ key: parseKey(data.key, data.scale), confidence: data.strength });
  };
  worker.onerror = () => {
    for (const request of pending.values()) request.reject(new Error("Couldn't load the key analyzer."));
    pending.clear();
    worker = null;
  };
  return worker;
}

export function estimateKey(samples: Float32Array): Promise<KeyEstimate> {
  return new Promise((resolve, reject) => {
    const id = nextRequestId++;
    pending.set(id, { resolve, reject });
    const message: KeyWorkerRequest = { id, samples };
    getWorker().postMessage(message, [samples.buffer]);
  });
}
