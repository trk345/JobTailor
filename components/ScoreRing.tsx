"use client";
import { useEffect, useState } from "react";

export function ScoreRing({ score }: { score: number }) {
  const [animated, setAnimated] = useState(0);
  const r = 52;
  const circ = 2 * Math.PI * r;

  useEffect(() => {
    const t = setTimeout(() => setAnimated(score), 100);
    return () => clearTimeout(t);
  }, [score]);

  const dash = (animated / 100) * circ;
  const color = score >= 75 ? "#4ade80" : score >= 50 ? "#facc15" : "#f87171";

  return (
    <div className="relative inline-flex items-center justify-center">
      <svg width="120" height="120" viewBox="0 0 120 120" className="score-ring">
        <circle cx="60" cy="60" r={r} fill="none" strokeWidth="8" stroke="var(--surface)" />
        <circle
          cx="60" cy="60" r={r} fill="none" strokeWidth="8"
          stroke={color} strokeLinecap="round"
          strokeDasharray={`${dash} ${circ}`}
          style={{ transform: "rotate(-90deg)", transformOrigin: "60px 60px", transition: "stroke-dasharray 1.2s cubic-bezier(0.4,0,0.2,1)" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-2xl font-black" style={{ fontFamily: "Syne, sans-serif", color }}>
          {score}%
        </span>
        <span className="text-xs" style={{ color: "var(--text-muted)" }}>match</span>
      </div>
    </div>
  );
}
