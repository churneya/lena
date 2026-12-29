export type SceneFrame = {
  phase: 'idle' | 'flight' | 'impact' | 'dazed' | 'recover';
  progress: number;
  idleStep: number;
};

interface AnimationOptions {
  render: (frame: SceneFrame) => void;
  visibility: EventTarget & { readonly hidden: boolean };
  motion: EventTarget & { readonly matches: boolean };
  trigger?: EventTarget;
  random?: () => number;
}

const STATIC: SceneFrame = { phase: 'idle', progress: 0, idleStep: 0 };

function frameAt(elapsed: number, activeTime: number): SceneFrame {
  if (elapsed < 650) return { phase: 'flight', progress: elapsed / 650, idleStep: 0 };
  if (elapsed < 950) return { phase: 'impact', progress: (elapsed - 650) / 300, idleStep: 0 };
  if (elapsed < 1900) return { phase: 'dazed', progress: (elapsed - 950) / 950, idleStep: 0 };
  if (elapsed < 2400) return { phase: 'recover', progress: (elapsed - 1900) / 500, idleStep: 0 };
  return { phase: 'idle', progress: 0, idleStep: Math.floor(activeTime / 900) % 2 };
}

/** A single visible-time clock drives both the scene and the strike schedule. */
export function startAnimation({ render, visibility, motion, trigger, random = Math.random }: AnimationOptions): () => void {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let activeTime = 0;
  let previous = performance.now();
  let strikeStarted = 0;
  let nextStrike = 0;
  let running = false;
  let disposed = false;

  const tick = () => {
    if (disposed || !running) return;
    const now = performance.now();
    activeTime += Math.max(0, now - previous);
    previous = now;
    if (activeTime >= nextStrike) {
      strikeStarted = activeTime;
      nextStrike = activeTime + 10_000 + random() * 20_000;
    }
    render(frameAt(activeTime - strikeStarted, activeTime));
    // Pixel animation at ~12 fps; still wake exactly for the next strike.
    timer = setTimeout(tick, Math.min(80, nextStrike - activeTime));
  };

  const sync = () => {
    clearTimeout(timer);
    if (running) activeTime += Math.max(0, performance.now() - previous);
    running = false;
    if (motion.matches) {
      activeTime = 0;
      nextStrike = 0;
      render(STATIC);
    } else if (!visibility.hidden) {
      running = true;
      previous = performance.now();
      tick();
    }
  };

  const strike = () => {
    if (disposed || !running || visibility.hidden || motion.matches) return;
    const now = performance.now();
    activeTime += Math.max(0, now - previous);
    previous = now;
    // Ignore repeated clicks until the current sequence has fully recovered.
    if (activeTime - strikeStarted < 2400) return;
    clearTimeout(timer);
    strikeStarted = activeTime;
    nextStrike = activeTime + 10_000 + random() * 20_000;
    tick();
  };

  visibility.addEventListener('visibilitychange', sync);
  motion.addEventListener('change', sync);
  trigger?.addEventListener('click', strike);
  render(STATIC);
  sync();
  return () => {
    disposed = true;
    running = false;
    clearTimeout(timer);
    visibility.removeEventListener('visibilitychange', sync);
    motion.removeEventListener('change', sync);
    trigger?.removeEventListener('click', strike);
  };
}
