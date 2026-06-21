import { useEffect, useRef } from "react";

interface MatrixRainProps {
  color?: string; // "red" or "green"
  opacity?: number;
}

export function MatrixRain({ color = "red", opacity = 0.7 }: MatrixRainProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Matrix characters — mix of katakana, latin, numbers, symbols
    const chars =
      "アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ@#$%^&*()";
    const charArray = chars.split("");

    const fontSize = 14;
    let columns: number;
    let drops: number[];

    function resize() {
      if (!canvas) return;
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      columns = Math.floor(canvas.width / fontSize);
      drops = Array(columns)
        .fill(0)
        .map(() => Math.random() * -100);
    }

    resize();
    window.addEventListener("resize", resize);

    const r = color === "red" ? 255 : 0;
    const g = color === "red" ? 0 : 255;
    const b = 0;

    function draw() {
      if (!ctx || !canvas) return;

      // Semi-transparent black to create trail effect
      ctx.fillStyle = `rgba(0, 0, 0, 0.05)`;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.font = `${fontSize}px monospace`;

      for (let i = 0; i < columns; i++) {
        const char = charArray[Math.floor(Math.random() * charArray.length)];
        const x = i * fontSize;
        const y = drops[i] * fontSize;

        // Brighter for the lead character
        const isLead = Math.random() > 0.95;
        if (isLead) {
          ctx.fillStyle = `rgba(255, 255, 255, 0.9)`;
        } else {
          const brightness = 0.3 + Math.random() * 0.7;
          ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${brightness * opacity})`;
        }

        ctx.fillText(char, x, y);

        // Reset drop to top randomly
        if (y > canvas.height && Math.random() > 0.975) {
          drops[i] = 0;
        }
        drops[i] += 0.5 + Math.random() * 0.5;
      }
    }

    const interval = setInterval(draw, 40);

    return () => {
      clearInterval(interval);
      window.removeEventListener("resize", resize);
    };
  }, [color, opacity]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 z-0 pointer-events-none"
      style={{ width: "100vw", height: "100vh" }}
    />
  );
}
