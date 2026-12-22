import { useEffect, useRef } from "react";

type Flake = {
  x: number;
  y: number;
  r: number;
  s: number;
  a: number;
};

export function Snowfall({ reducedMotion }: { reducedMotion: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    let frame = 0;
    let flakes: Flake[] = [];

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      const count = reducedMotion ? 18 : Math.min(90, Math.floor(window.innerWidth / 8));
      flakes = Array.from({ length: count }, () => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: 0.6 + Math.random() * 1.8,
        s: 0.25 + Math.random() * 0.7,
        a: 0.25 + Math.random() * 0.55,
      }));
    };

    const draw = () => {
      context.clearRect(0, 0, canvas.width, canvas.height);
      flakes.forEach((flake) => {
        flake.y += reducedMotion ? flake.s * 0.25 : flake.s;
        flake.x += Math.sin(flake.y * 0.01) * 0.3;
        if (flake.y > canvas.height) {
          flake.y = -4;
          flake.x = Math.random() * canvas.width;
        }
        context.beginPath();
        context.fillStyle = `rgba(255, 248, 235, ${flake.a})`;
        context.arc(flake.x, flake.y, flake.r, 0, Math.PI * 2);
        context.fill();
      });
      frame = requestAnimationFrame(draw);
    };

    resize();
    draw();
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
    };
  }, [reducedMotion]);

  return <canvas ref={canvasRef} className="cx-snow" aria-hidden="true" />;
}
