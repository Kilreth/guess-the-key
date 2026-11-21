/** App-wide popup notifications. */

export interface Toast {
  id: number;
  message: string;
}

const DISPLAY_MS = 6000;
let nextId = 0;

export const toasts: Toast[] = $state([]);

export function showToast(message: string): void {
  const id = nextId++;
  toasts.push({ id, message });
  setTimeout(() => dismissToast(id), DISPLAY_MS);
}

export function dismissToast(id: number): void {
  const index = toasts.findIndex((t) => t.id === id);
  if (index !== -1) toasts.splice(index, 1);
}
