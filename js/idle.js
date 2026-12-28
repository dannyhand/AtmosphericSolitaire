// Work that can wait until the browser has nothing better to do.

/**
 * Run fn(left) when the page is quiet. left.timeRemaining() is how many ms it may take
 * before something else is due.
 */
export function whenIdle(fn) {
  if (window.requestIdleCallback) return requestIdleCallback(fn);
  // Safari has no such thing: there it's simply a little later
  return setTimeout(() => {
    const start = performance.now();
    // (8 ms is about half a frame)
    fn({ timeRemaining: () => Math.max(0, 8 - (performance.now() - start)) });
  }, 100);
}
