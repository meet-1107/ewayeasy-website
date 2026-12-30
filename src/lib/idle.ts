/** Runs `task` when the browser has nothing better to do, at the latest after `timeout` ms. Returns how to call it off. */
export function whenIdle(task: () => void, timeout = 3000): () => void {
  // Safari has no requestIdleCallback.
  if (typeof window.requestIdleCallback !== 'function') {
    const timer = setTimeout(task, 200);
    return () => clearTimeout(timer);
  }
  const id = window.requestIdleCallback(task, { timeout });
  return () => window.cancelIdleCallback(id);
}
