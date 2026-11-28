"use client";

import React, { useRef, useState, useEffect } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";
import { SPRING_MAGNETIC } from "@/lib/motion";

interface MagneticProps {
  children: React.ReactNode;
  strength?: number;
  maxOffset?: number;
  className?: string;
  disabled?: boolean;
}

/**
 * Magnetic Interaction Wrapper
 * Subtly pulls key interactive controls toward the pointer using transform-only springs.
 * Automatically disabled on touch devices (`pointer: coarse`) and `prefers-reduced-motion`.
 */
export default function Magnetic({
  children,
  strength = 0.28,
  maxOffset = 10,
  className = "",
  disabled = false,
}: MagneticProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [canMagnetize, setCanMagnetize] = useState(false);

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, SPRING_MAGNETIC);
  const y = useSpring(rawY, SPRING_MAGNETIC);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const fineMq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reduceMq = window.matchMedia("(prefers-reduced-motion: reduce)");

    const update = () => {
      setCanMagnetize(!disabled && fineMq.matches && !reduceMq.matches);
    };

    const timer = setTimeout(update, 0);
    fineMq.addEventListener("change", update);
    reduceMq.addEventListener("change", update);

    return () => {
      clearTimeout(timer);
      fineMq.removeEventListener("change", update);
      reduceMq.removeEventListener("change", update);
    };
  }, [disabled]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!canMagnetize || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);

    const clampedX = Math.max(-maxOffset, Math.min(maxOffset, dx * strength));
    const clampedY = Math.max(-maxOffset, Math.min(maxOffset, dy * strength));
    rawX.set(clampedX);
    rawY.set(clampedY);
  };

  const handlePointerLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  if (!canMagnetize) {
    return <div className={`inline-flex ${className}`}>{children}</div>;
  }

  return (
    <motion.div
      ref={ref}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onPointerCancel={handlePointerLeave}
      style={{ x, y }}
      className={`inline-flex ${className}`}
    >
      {children}
    </motion.div>
  );
}
