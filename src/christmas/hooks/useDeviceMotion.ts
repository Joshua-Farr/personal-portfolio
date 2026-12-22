import { useCallback, useEffect, useRef, useState } from "react";

type MotionPermission = "unsupported" | "prompt" | "granted" | "denied";

type DeviceMotionEventWithPermission = typeof DeviceMotionEvent & {
  requestPermission?: () => Promise<"granted" | "denied">;
};

const SHAKE_THRESHOLD = 11;
const SHAKE_COOLDOWN_MS = 420;

export function useDeviceMotion(onShake: (intensity: number) => void) {
  const [permission, setPermission] = useState<MotionPermission>("unsupported");
  const lastMagnitude = useRef<number | null>(null);
  const lastShakeAt = useRef(0);
  const onShakeRef = useRef(onShake);
  onShakeRef.current = onShake;

  useEffect(() => {
    if (typeof window === "undefined" || typeof DeviceMotionEvent === "undefined") {
      setPermission("unsupported");
      return;
    }

    const motionEvent = DeviceMotionEvent as DeviceMotionEventWithPermission;
    if (typeof motionEvent.requestPermission === "function") {
      setPermission("prompt");
      return;
    }

    setPermission("granted");
  }, []);

  useEffect(() => {
    if (permission !== "granted") return;

    const handleMotion = (event: DeviceMotionEvent) => {
      const source = event.accelerationIncludingGravity ?? event.acceleration;
      if (!source) return;

      const x = source.x ?? 0;
      const y = source.y ?? 0;
      const z = source.z ?? 0;
      const magnitude = Math.sqrt(x * x + y * y + z * z);

      if (lastMagnitude.current == null) {
        lastMagnitude.current = magnitude;
        return;
      }

      const delta = Math.abs(magnitude - lastMagnitude.current);
      lastMagnitude.current = magnitude;

      const now = performance.now();
      if (delta < SHAKE_THRESHOLD || now - lastShakeAt.current < SHAKE_COOLDOWN_MS) {
        return;
      }

      lastShakeAt.current = now;
      onShakeRef.current(Math.min(2.4, delta / SHAKE_THRESHOLD));
    };

    window.addEventListener("devicemotion", handleMotion);
    return () => window.removeEventListener("devicemotion", handleMotion);
  }, [permission]);

  const requestPermission = useCallback(async () => {
    const motionEvent = DeviceMotionEvent as DeviceMotionEventWithPermission;
    if (typeof motionEvent.requestPermission !== "function") {
      setPermission("granted");
      return;
    }

    try {
      const result = await motionEvent.requestPermission();
      setPermission(result === "granted" ? "granted" : "denied");
    } catch {
      setPermission("denied");
    }
  }, []);

  return { permission, requestPermission };
}
