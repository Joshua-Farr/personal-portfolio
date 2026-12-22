import { useEffect, useRef, useState } from "react";

const HOLD_MS = 1500;

export function HoldOpenButton({
  disabled,
  onComplete,
  onHoldStart,
}: {
  disabled?: boolean;
  onComplete: () => void;
  onHoldStart?: () => void;
}) {
  const [progress, setProgress] = useState(0);
  const holding = useRef(false);
  const frame = useRef(0);
  const startedAt = useRef(0);
  const completed = useRef(false);

  const stopHold = (reset: boolean) => {
    holding.current = false;
    if (frame.current) cancelAnimationFrame(frame.current);
    if (reset && !completed.current) setProgress(0);
  };

  useEffect(() => {
    return () => {
      if (frame.current) cancelAnimationFrame(frame.current);
    };
  }, []);

  const tick = (now: number) => {
    if (!holding.current) return;
    const next = Math.min(1, (now - startedAt.current) / HOLD_MS);
    setProgress(next);
    if (next >= 1) {
      completed.current = true;
      holding.current = false;
      onComplete();
      return;
    }
    frame.current = requestAnimationFrame(tick);
  };

  const startHold = () => {
    if (disabled || completed.current) return;
    holding.current = true;
    startedAt.current = performance.now();
    onHoldStart?.();
    frame.current = requestAnimationFrame(tick);
  };

  return (
    <button
      type="button"
      className="cx-hold"
      disabled={disabled}
      aria-label="Hold here to open your present"
      onPointerDown={(event) => {
        event.preventDefault();
        event.currentTarget.setPointerCapture(event.pointerId);
        startHold();
      }}
      onPointerUp={() => stopHold(true)}
      onPointerCancel={() => stopHold(true)}
      onKeyDown={(event) => {
        if (event.key === " " || event.key === "Enter") {
          event.preventDefault();
          if (!holding.current) startHold();
        }
      }}
      onKeyUp={(event) => {
        if (event.key === " " || event.key === "Enter") {
          event.preventDefault();
          stopHold(true);
        }
      }}
    >
      <svg className="cx-hold-ring" viewBox="0 0 200 48" preserveAspectRatio="none" aria-hidden="true">
        <rect className="cx-hold-ring-track" x="2" y="2" width="196" height="44" rx="22" pathLength={100} />
        <rect
          className="cx-hold-ring-progress"
          x="2"
          y="2"
          width="196"
          height="44"
          rx="22"
          pathLength={100}
          strokeDasharray={100}
          strokeDashoffset={100 * (1 - progress)}
          opacity={progress > 0 ? 1 : 0}
        />
      </svg>
      <span className="cx-hold-label">Hold here to open your present!</span>
    </button>
  );
}
