"use client";
import { useEffect, useRef } from "react";

interface Props {
  opacity?: number;
  className?: string;
}

export default function CandlestickBg({ opacity = 0.055, className = "" }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d")!;
    let animId: number;

    interface Candle {
      x: number; y: number; w: number; h: number;
      wick: number; up: boolean; spd: number; ph: number;
    }
    interface Wave {
      pts: { x: number; y: number }[];
      spd: number; ph: number; amp: number;
      color: string; opa: string;
    }

    let W = 0, H = 0;
    let candles: Candle[] = [];
    let waves: Wave[] = [];

    function resize() {
      W = canvas.width = window.innerWidth;
      H = canvas.height = window.innerHeight;
      buildScene();
    }

    function buildScene() {
      const n = Math.max(6, Math.floor(W / 50));
      candles = Array.from({ length: n }, (_, i) => ({
        x: (i / n) * W + 10 + Math.random() * 18,
        y: H * 0.18 + Math.random() * H * 0.6,
        w: 8 + Math.random() * 9,
        h: 14 + Math.random() * 72,
        wick: 6 + Math.random() * 22,
        up: Math.random() > 0.42,
        spd: 0.15 + Math.random() * 0.35,
        ph: Math.random() * Math.PI * 2,
      }));
      const pts = Math.ceil(W / 36) + 2;
      waves = [0, 1, 2, 3].map((i) => ({
        pts: Array.from({ length: pts }, (_, j) => ({
          x: j * 36,
          y: H * (0.12 + i * 0.22) + Math.random() * 44,
        })),
        spd: 0.1 + i * 0.04,
        ph: i * 1.4,
        amp: 13 + i * 8,
        color: i % 2 === 0 ? "rgba(74,103,65," : "rgba(184,147,90,",
        opa: i % 2 === 0 ? "0.72)" : "0.56)",
      }));
    }

    let T = 0;
    function draw() {
      ctx.clearRect(0, 0, W, H);
      T += 0.011;

      waves.forEach((w) => {
        ctx.beginPath();
        w.pts.forEach((p, j) => {
          const y = p.y + Math.sin(T * w.spd + j * 0.3 + w.ph) * w.amp;
          j === 0 ? ctx.moveTo(p.x, y) : ctx.lineTo(p.x, y);
        });
        ctx.strokeStyle = w.color + w.opa;
        ctx.lineWidth = 1;
        ctx.stroke();
      });

      candles.forEach((c) => {
        const bob = Math.sin(T * c.spd + c.ph) * 7;
        const x = c.x, y = c.y + bob;
        ctx.strokeStyle = "rgba(28,28,28,0.8)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x + c.w / 2, y - c.wick);
        ctx.lineTo(x + c.w / 2, y + c.h + c.wick);
        ctx.stroke();
        ctx.fillStyle = c.up
          ? "rgba(74,103,65,0.88)"
          : "rgba(184,147,90,0.82)";
        ctx.fillRect(x, y, c.w, c.h);
        ctx.strokeRect(x, y, c.w, c.h);
      });

      animId = requestAnimationFrame(draw);
    }

    window.addEventListener("resize", resize);
    resize();
    draw();

    return () => {
      window.removeEventListener("resize", resize);
      cancelAnimationFrame(animId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className={`fixed inset-0 w-full h-full pointer-events-none z-0 ${className}`}
      style={{ opacity }}
    />
  );
}