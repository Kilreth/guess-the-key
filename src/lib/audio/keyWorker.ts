/// <reference lib="webworker" />
/** Web worker that estimates a song's key with essentia.js. */

import Essentia from 'essentia.js/dist/essentia.js-core.es.js';
import { EssentiaWASM } from 'essentia.js/dist/essentia-wasm.es.js';
import type { KeyWorkerRequest, KeyWorkerResponse } from './keyWorkerProtocol';

/**
 * Essentia's key profile. 'bgate' is its default; 'edma' and 'temperley'
 * are alternatives worth trying if detection seems off for a genre.
 */
const KEY_PROFILE = 'bgate';

const essentia = new Essentia(EssentiaWASM);

self.onmessage = ({ data }: MessageEvent<KeyWorkerRequest>) => {
  let response: KeyWorkerResponse;
  let signal: ReturnType<typeof essentia.arrayToVector> | undefined;
  try {
    signal = essentia.arrayToVector(data.samples);
    const { key, scale, strength } = essentia.KeyExtractor(
      signal, true, 4096, 4096, 12, 3500, 60, 25, 0.2, KEY_PROFILE,
    );
    response = { id: data.id, key, scale, strength };
  } catch (error) {
    response = { id: data.id, error: error instanceof Error ? error.message : String(error) };
  } finally {
    signal?.delete?.(); // Frees the WASM memory, even if analysis failed.
  }
  self.postMessage(response);
};
