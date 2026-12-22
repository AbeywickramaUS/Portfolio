/** Runs once the opening animation is over and the visitor has paused scrolling, so the work is never felt. */
export function whenQuiet(delay: number, run: () => void) {
  let idle = 0;
  let timer = 0;
  let lastScroll = 0;
  const onScroll = () => { lastScroll = performance.now(); };
  const stop = () => {
    clearTimeout(timer);
    if (idle) cancelIdleCallback(idle);
    window.removeEventListener("scroll", onScroll);
  };
  const attempt = () => {
    if (performance.now() - lastScroll < 700) {
      timer = window.setTimeout(attempt, 400);
      return;
    }
    stop();
    if ("requestIdleCallback" in window) idle = requestIdleCallback(run, { timeout: 1500 });
    else run();
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  timer = window.setTimeout(attempt, delay);
  return stop;
}
