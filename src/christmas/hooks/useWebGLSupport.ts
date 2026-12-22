import { useMemo } from "react";

export function useWebGLSupport(): boolean {
  return useMemo(() => {
    try {
      const canvas = document.createElement("canvas");
      return Boolean(
        canvas.getContext("webgl") || canvas.getContext("experimental-webgl")
      );
    } catch {
      return false;
    }
  }, []);
}
