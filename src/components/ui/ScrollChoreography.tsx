"use client";

import React, { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { EASE_EDITORIAL, VIEWPORT_EDITORIAL } from "@/lib/motion";

/**
 * Returns true only on non-reduced-motion tablet/desktop viewports (`>= 768px`)
 * after hydration so SSR and narrow mobile layouts stay deterministic and overflow-free.
 */
export function useDesktopScrollEffects(): boolean {
  const prefersReduced = useReducedMotion();
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(min-width: 768px)");
    const sync = () => setIsDesktop(mq.matches);
    const timer = setTimeout(sync, 0);
    mq.addEventListener("change", sync);
    return () => {
      clearTimeout(timer);
      mq.removeEventListener("change", sync);
    };
  }, []);

  return isDesktop && !prefersReduced;
}

interface EditorialDividerProps {
  className?: string;
}

/**
 * Animated chapter divider that draws gold hairlines outward around a quiet diamond motif.
 */
export function EditorialDivider({ className = "" }: EditorialDividerProps) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return (
      <div className={`max-w-5xl mx-auto px-4 sm:px-6 ${className}`} aria-hidden="true">
        <div className="editorial-rule" />
      </div>
    );
  }

  return (
    <div
      className={`max-w-5xl mx-auto px-4 sm:px-6 py-0.5 flex items-center gap-3 ${className}`}
      aria-hidden="true"
    >
      <motion.div
        initial={{ scaleX: 0, opacity: 0.25 }}
        whileInView={{ scaleX: 1, opacity: 1 }}
        viewport={VIEWPORT_EDITORIAL}
        transition={{ duration: 0.8, ease: EASE_EDITORIAL }}
        className="flex-1 h-[1px] origin-right"
        style={{
          background:
            "linear-gradient(90deg, transparent 0%, rgba(184, 134, 45, 0.35) 100%)",
        }}
      />
      <motion.span
        initial={{ scale: 0.6, opacity: 0 }}
        whileInView={{ scale: 1, opacity: 1 }}
        viewport={VIEWPORT_EDITORIAL}
        transition={{ duration: 0.5, delay: 0.14, ease: EASE_EDITORIAL }}
        className="w-1.5 h-1.5 rotate-45 border border-gold/55 bg-gold-light/40 shrink-0"
      />
      <motion.div
        initial={{ scaleX: 0, opacity: 0.25 }}
        whileInView={{ scaleX: 1, opacity: 1 }}
        viewport={VIEWPORT_EDITORIAL}
        transition={{ duration: 0.8, ease: EASE_EDITORIAL }}
        className="flex-1 h-[1px] origin-left"
        style={{
          background:
            "linear-gradient(90deg, rgba(184, 134, 45, 0.35) 0%, transparent 100%)",
        }}
      />
    </div>
  );
}

interface ImageCurtainRevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}

/**
 * Editorial curtain mask reveal using GPU-composited clip-path + gentle settle.
 */
export function ImageCurtainReveal({
  children,
  className = "",
  delay = 0,
}: ImageCurtainRevealProps) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ clipPath: "inset(6% 0% 6% 0% round 16px)", scale: 1.025 }}
      whileInView={{ clipPath: "inset(0% 0% 0% 0% round 16px)", scale: 1 }}
      viewport={VIEWPORT_EDITORIAL}
      transition={{ duration: 0.82, delay, ease: EASE_EDITORIAL }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
