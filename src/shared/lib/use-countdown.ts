import { useEffect, useState } from 'react';

function remaining(target: number | null): number {
  return target ? Math.max(0, target - Date.now()) : 0;
}

export function useCountdown(targetTimestamp: number | null, intervalMs = 1000): number {
  const [target, setTarget] = useState(targetTimestamp);
  const [msLeft, setMsLeft] = useState(() => remaining(targetTimestamp));

  if (target !== targetTimestamp) {
    setTarget(targetTimestamp);
    setMsLeft(remaining(targetTimestamp));
  }

  useEffect(() => {
    if (!targetTimestamp) return;

    const timer = setInterval(() => {
      const next = remaining(targetTimestamp);
      setMsLeft(next);
      if (next === 0) {
        clearInterval(timer);
      }
    }, intervalMs);

    return () => clearInterval(timer);
  }, [targetTimestamp, intervalMs]);

  return msLeft;
}

export function formatSeconds(ms: number): string {
  return `${Math.ceil(ms / 1000)} с`;
}
