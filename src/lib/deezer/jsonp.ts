/**
 * Minimal JSONP client. The Deezer API sends no CORS headers, so a static
 * site can't use fetch() against it; it does support `output=jsonp`.
 */

const TIMEOUT_MS = 15_000;
let callbackCounter = 0;

type CallbackWindow = Window & Record<string, unknown>;

export function jsonp<T>(url: string): Promise<T> {
  return new Promise((resolve, reject) => {
    const callbackName = `__deezerJsonp${callbackCounter++}`;
    const target = window as unknown as CallbackWindow;
    const script = document.createElement('script');

    const cleanup = () => {
      clearTimeout(timer);
      delete target[callbackName];
      script.remove();
    };

    const timer = setTimeout(() => {
      cleanup();
      // Leave a no-op behind in case the response still arrives late.
      target[callbackName] = () => {};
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
