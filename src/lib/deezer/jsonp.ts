/**
 * Minimal JSONP client. The Deezer API sends no CORS headers, so a static
 * site can't use fetch() against it; it does support `output=jsonp`.
 */

const TIMEOUT_MS = 15_000;
let callbackCounter = 0;

type CallbackWindow = Window & Record<string, unknown>;

export function jsonp<T>(url: string): Promise<T> {
  return new Promise((resolve, reject) => {
    const callbackName = `__deezerJsonp${Date.now()}_${callbackCounter++}`;
    const target = window as unknown as CallbackWindow;
    const script = document.createElement('script');

    const cleanup = () => {
      clearTimeout(timer);
      // Leave a no-op behind in case a timed-out response arrives late.
      target[callbackName] = () => {};
      script.remove();
    };

    const timer = setTimeout(() => {
      cleanup();
      reject(new Error('Deezer took too long to respond.'));
    }, TIMEOUT_MS);

    target[callbackName] = (data: T) => {
      cleanup();
      resolve(data);
    };

    script.onerror = () => {
      cleanup();
      reject(new Error('Could not reach Deezer. Check your connection and try again.'));
    };

    const separator = url.includes('?') ? '&' : '?';
    script.src = `${url}${separator}output=jsonp&callback=${callbackName}`;
    document.head.appendChild(script);
  });
}
