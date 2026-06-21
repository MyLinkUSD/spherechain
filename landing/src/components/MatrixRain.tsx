import { useEffect, useRef } from "react";

// Characters from multiple alphabets — Latin, Greek, Cyrillic, and symbols
const CHARS =
  "ABCDEFGHIJKLMNOPQRSTUVWXYZΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠΡΣΤΥΦΧΨΩαβγδεζηθικλμνξοπρστυφχψωАБВГДЕЖЗИКЛМНОПРСТУФХЦЧШЩЫЮЯ0123456789@#$%&*+=-<>{}[]|/\\~";

export function MatrixRain() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationId: number;
    let columns: number[];
    let speeds: number[];
    let brightnesses: number[];

    const fontSize = 14;

    function resize() {
      if (!canvas) return;
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      const colCount = Math.ceil(canvas.width / fontSize);
      columns = Array.from({ length: colCount }, () =>
        Math.random() * canvas.height / fontSize
      );
      speeds = Array.from({ length: colCount }, () =>
        0.5 + Math.random() * 1.5
      );
      brightnesses = Array.from({ length: colCount }, () =>
        Math.random()
      );
    }

    resize();
    window.addEventListener("resize", resize);

    function draw() {
      if (!ctx || !canvas) return;

      // Semi-transparent black for trail effect
      ctx.fillStyle = "rgba(0, 0, 0, 0.06)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.font = `${fontSize}px monospace`;

      for (let i = 0; i < columns.length; i++) {
        const char = CHARS[Math.floor(Math.random() * CHARS.length)];
        const x = i * fontSize;
        const y = columns[i] * fontSize;

        // Vary brightness per column for depth effect
        const brightness = brightnesses[i];
        if (brightness > 0.9) {
          // Bright lead character — white-ish red
          ctx.fillStyle = "rgba(255, 180, 180, 0.95)";
        } else if (brightness > 0.6) {
          // Medium brightness — bright red
          ctx.fillStyle = "rgba(220, 38, 38, 0.85)";
        } else if (brightness > 0.3) {
          // Standard — medium red
          ctx.fillStyle = "rgba(185, 28, 28, 0.7)";
        } else {
          // Dim — dark red
          ctx.fillStyle = "rgba(127, 29, 29, 0.5)";
        }

        ctx.fillText(char, x, y);

        // Reset column when it goes off screen
        if (y > canvas.height && Math.random() > 0.975) {
          columns[i] = 0;
          brightnesses[i] = Math.random();
          speeds[i] = 0.5 + Math.random() * 1.5;
        }

        columns[i] += speeds[i];
      }

      animationId = requestAnimationFrame(draw);
    }

    draw();

    return () => {
      window.removeEventListener("resize", resize);
      cancelAnimationFrame(animationId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 z-0"
      style={{ background: "#000" }}
    />
  );
}
