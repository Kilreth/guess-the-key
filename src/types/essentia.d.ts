/** Minimal type declarations for the parts of essentia.js this app uses. */

declare module 'essentia.js/dist/essentia-wasm.es.js' {
  export const EssentiaWASM: unknown;
}

declare module 'essentia.js/dist/essentia.js-core.es.js' {
  interface EssentiaVector {
    delete?: () => void;
  }
  export default class Essentia {
    constructor(wasm: unknown);
    arrayToVector(input: Float32Array): EssentiaVector;
    KeyExtractor(
      audio: EssentiaVector,
      averageDetuningCorrection?: boolean,
      frameSize?: number,
      hopSize?: number,
      hpcpSize?: number,
      maxFrequency?: number,
      maximumSpectralPeaks?: number,
      minFrequency?: number,
      pcpThreshold?: number,
      profileType?: string,
    ): { key: string; scale: string; strength: number };
  }
}
