"use client";

import React, { useSyncExternalStore } from "react";

interface AmbientStar {
  id: number;
  x: number;
  y: number;
  size: number;
  opacity: number;
  duration: number;
  delay: number;
}

const AMBIENT_STARS: AmbientStar[] = [
  { id: 0, x: 9, y: 12, size: 2.5, opacity: 0.45, duration: 4.8, delay: 0 },
  { id: 1, x: 88, y: 15, size: 2.5, opacity: 0.5, duration: 5.4, delay: 0.8 },
  { id: 2, x: 22, y: 34, size: 2, opacity: 0.35, duration: 6.1, delay: 1.5 },
  { id: 3, x: 76, y: 41, size: 3, opacity: 0.48, duration: 5.0, delay: 0.4 },
  { id: 4, x: 12, y: 58, size: 2.5, opacity: 0.4, duration: 5.7, delay: 2.1 },
  { id: 5, x: 91, y: 63, size: 2, opacity: 0.42, duration: 6.4, delay: 1.1 },
  { id: 6, x: 31, y: 79, size: 2.5, opacity: 0.44, duration: 5.2, delay: 1.9 },
  { id: 7, x: 82, y: 86, size: 2.5, opacity: 0.46, duration: 4.9, delay: 0.6 },
  { id: 8, x: 52, y: 24, size: 2, opacity: 0.36, duration: 6.0, delay: 2.6 },
  { id: 9, x: 44, y: 92, size: 2.5, opacity: 0.4, duration: 5.5, delay: 1.3 },
];

const emptySubscribe = () => () => {};

/**
 * Restrained Atmospheric Studio Canvas
 * Soft warm rose & champagne ambient lighting with minimal low-CPU gold constellations.
 * Zero emoji particles or noisy click-confetti loops.
 */
export default function SparklesBackground() {
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);

  if (!mounted) return null;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none -z-10 overflow-hidden"
    >
      {/* Subtle Silk Rose & Warm Ivory Ambient Washes (radial gradients — zero GPU blur filters) */}
      <div
        className="absolute -top-36 -left-32 w-[38rem] h-[38rem] rounded-full"
        style={{
          background:
            "radial-gradient(circle, rgba(255,226,236,0.52) 0%, rgba(255,226,236,0.14) 48%, transparent 72%)",
        }}
      />
      <div
        className="absolute top-1/3 -right-28 w-[34rem] h-[34rem] rounded-full"
        style={{
          background:
            "radial-gradient(circle, rgba(253,232,207,0.42) 0%, rgba(253,232,207,0.12) 48%, transparent 72%)",
        }}
      />
      <div
        className="absolute bottom-0 left-1/4 w-[36rem] h-[36rem] rounded-full"
        style={{
          background:
            "radial-gradient(circle, rgba(244,185,201,0.42) 0%, rgba(244,185,201,0.1) 50%, transparent 72%)",
        }}
      />

      {/* Quiet Static Champagne Gold Dust Constellations */}
      {AMBIENT_STARS.map((star) => (
        <span
          key={star.id}
          className="ambient-star absolute rounded-full bg-gold-light"
          style={{
            left: `${star.x}%`,
            top: `${star.y}%`,
            width: `${star.size}px`,
            height: `${star.size}px`,
            opacity: star.opacity,
          }}
        />
      ))}
    </div>
  );
}
