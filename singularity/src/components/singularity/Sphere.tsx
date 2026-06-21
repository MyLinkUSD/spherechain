import { useEffect, useRef } from "react";

interface SphereProps {
  phase: "idle" | "blue" | "red" | "hidden";
  size?: number;
}

export function Sphere({ phase, size = 280 }: SphereProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);
  const timeRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.scale(dpr, dpr);

    const cx = size / 2;
    const cy = size / 2;
    const radius = size * 0.38;

    function draw() {
      if (!ctx) return;
      timeRef.current += 0.008;
      const t = timeRef.current;

      ctx.clearRect(0, 0, size, size);

      // Outer glow
      const glowColor =
        phase === "blue"
          ? "rgba(59, 130, 246, 0.15)"
          : phase === "red"
            ? "rgba(239, 68, 68, 0.15)"
            : "rgba(139, 92, 246, 0.08)";
      const glowGrad = ctx.createRadialGradient(
        cx,
        cy,
        radius * 0.8,
        cx,
        cy,
        radius * 1.8,
      );
      glowGrad.addColorStop(0, glowColor);
      glowGrad.addColorStop(1, "transparent");
      ctx.fillStyle = glowGrad;
      ctx.fillRect(0, 0, size, size);

      // Main sphere gradient
      const primaryColor =
        phase === "blue"
          ? [59, 130, 246]
          : phase === "red"
            ? [220, 38, 38]
            : [100, 60, 180];

      const grad = ctx.createRadialGradient(
        cx - radius * 0.3,
        cy - radius * 0.3,
        0,
        cx,
        cy,
        radius,
      );

      const pulse = 0.6 + Math.sin(t * 2) * 0.1;
      grad.addColorStop(
        0,
        `rgba(${primaryColor[0] + 80}, ${primaryColor[1] + 60}, ${primaryColor[2] + 60}, ${pulse + 0.3})`,
      );
      grad.addColorStop(
        0.5,
        `rgba(${primaryColor[0]}, ${primaryColor[1]}, ${primaryColor[2]}, ${pulse})`,
      );
      grad.addColorStop(
        1,
        `rgba(${Math.floor(primaryColor[0] * 0.3)}, ${Math.floor(primaryColor[1] * 0.3)}, ${Math.floor(primaryColor[2] * 0.3)}, ${pulse - 0.1})`,
      );

      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();

      // Surface lines (latitude/longitude) — wireframe sphere feel
      ctx.strokeStyle =
        phase === "blue"
          ? "rgba(147, 197, 253, 0.15)"
          : phase === "red"
            ? "rgba(252, 165, 165, 0.15)"
            : "rgba(196, 181, 253, 0.1)";
      ctx.lineWidth = 0.5;

      // Longitude lines (rotating)
      for (let i = 0; i < 8; i++) {
        const angle = (i / 8) * Math.PI + t;
        ctx.beginPath();
        for (let j = 0; j <= 50; j++) {
          const phi = (j / 50) * Math.PI * 2;
          const x3d = Math.cos(angle) * Math.sin(phi);
          const z3d = Math.sin(angle) * Math.sin(phi);
          const y3d = Math.cos(phi);

          // Simple 3D to 2D projection
          const scale = 1 / (1 + z3d * 0.3);
          const px = cx + x3d * radius * scale;
          const py = cy + y3d * radius * scale;

          if (j === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
      }

      // Latitude lines
      for (let i = 1; i < 6; i++) {
        const lat = (i / 6) * Math.PI;
        const r2 = Math.sin(lat) * radius;
        const yOff = Math.cos(lat) * radius;
        ctx.beginPath();
        ctx.ellipse(cx, cy + yOff, r2, r2 * 0.3, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Specular highlight
      const specGrad = ctx.createRadialGradient(
        cx - radius * 0.35,
        cy - radius * 0.35,
        0,
        cx - radius * 0.2,
        cy - radius * 0.2,
        radius * 0.5,
      );
      specGrad.addColorStop(0, "rgba(255, 255, 255, 0.25)");
      specGrad.addColorStop(1, "rgba(255, 255, 255, 0)");
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fillStyle = specGrad;
      ctx.fill();

      // Orbiting particles
      for (let i = 0; i < 12; i++) {
        const orbitAngle = t * (0.3 + i * 0.1) + (i * Math.PI * 2) / 12;
        const orbitRadius = radius * (1.15 + Math.sin(t + i) * 0.1);
        const orbitTilt = (i % 3) * 0.3 - 0.3;
        const px =
          cx + Math.cos(orbitAngle) * orbitRadius * Math.cos(orbitTilt);
        const py = cy + Math.sin(orbitAngle) * orbitRadius;

        const particleAlpha = 0.3 + Math.sin(t * 2 + i) * 0.2;
        ctx.beginPath();
        ctx.arc(px, py, 1.5, 0, Math.PI * 2);
        ctx.fillStyle =
          phase === "blue"
            ? `rgba(147, 197, 253, ${particleAlpha})`
            : phase === "red"
              ? `rgba(252, 165, 165, ${particleAlpha})`
              : `rgba(196, 181, 253, ${particleAlpha})`;
        ctx.fill();
      }

      animRef.current = requestAnimationFrame(draw);
    }

    draw();

    return () => {
      cancelAnimationFrame(animRef.current);
    };
  }, [phase, size]);

  if (phase === "hidden") return null;

  return (
    <canvas
      ref={canvasRef}
      style={{ width: size, height: size }}
      className="transition-opacity duration-1000"
    />
  );
}
