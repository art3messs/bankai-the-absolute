"use client";

import React, { useState, useRef, useEffect } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowLeftRight } from "lucide-react";
import { COPY } from "@/data/copy";
import { EASE_EDITORIAL, VIEWPORT_EDITORIAL } from "@/lib/motion";
import { SectionMasthead } from "@/components/ui/TextReveal";
import Magnetic from "@/components/ui/Magnetic";

export default function PhotoScrollReveal() {
  const [sliderPos, setSliderPos] = useState(50);
  const [isDragging, setIsDragging] = useState(false);
  const [isTouchDevice, setIsTouchDevice] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const coarseMq = window.matchMedia("(pointer: coarse)");
    const sync = () => setIsTouchDevice(coarseMq.matches);
    const t = setTimeout(sync, 0);
    coarseMq.addEventListener("change", sync);
    return () => {
      clearTimeout(t);
      coarseMq.removeEventListener("change", sync);
    };
  }, []);

  const updatePosition = (clientX: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(clientX - rect.left, rect.width));
    const pct = (x / rect.width) * 100;
    setSliderPos(pct);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    setIsDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
    updatePosition(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    updatePosition(e.clientX);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    setIsDragging(false);
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {}
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      setSliderPos((p) => Math.max(0, Math.round(p) - 5));
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      setSliderPos((p) => Math.min(100, Math.round(p) + 5));
    } else if (e.key === "Home") {
      e.preventDefault();
      setSliderPos(0);
    } else if (e.key === "End") {
      e.preventDefault();
      setSliderPos(100);
    }
  };

  return (
    <section
      id="reveal"
      className="relative max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-16 flex flex-col items-center text-center"
    >
      <SectionMasthead
        index="02"
        eyebrow="Dual Exposure"
        heading={COPY.photoReveal.heading}
        subtitle={COPY.photoReveal.instruction}
      />

      {/* Architectural Exhibition Matte Frame with Curtain Veil */}
      <motion.div
        initial={{ opacity: 0.25, y: 24, clipPath: "inset(5% 0% 5% 0% round 22px)" }}
        whileInView={{ opacity: 1, y: 0, clipPath: "inset(0% 0% 0% 0% round 22px)" }}
        viewport={VIEWPORT_EDITORIAL}
        transition={{ duration: 0.78, ease: EASE_EDITORIAL }}
        className="relative w-full max-w-3xl mt-7 p-2.5 sm:p-3.5 rounded-[22px] editorial-frame"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-4 -z-10 rounded-[32px] transition-opacity duration-300"
          style={{
            opacity: 0.3 + (sliderPos / 100) * 0.42,
            background: "radial-gradient(circle at 22% 50%, rgba(200,155,60,0.28), transparent 62%)",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-4 -z-10 rounded-[32px] transition-opacity duration-300"
          style={{
            opacity: 0.3 + ((100 - sliderPos) / 100) * 0.42,
            background: "radial-gradient(circle at 78% 50%, rgba(212,40,90,0.2), transparent 62%)",
          }}
        />

        {/* Instruction Strip Placed Cleanly Above Frame */}
        <div className="flex items-center justify-between gap-2 px-1.5 pb-2.5 text-[10px] sm:text-[11px] font-sans text-mauve">
          <span className="uppercase tracking-[0.18em] font-semibold text-strawberry">
            {isTouchDevice ? "Touch & drag handle left or right" : COPY.photoReveal.dragHint}
          </span>
          <span className="font-mono text-ink/70 tabular-nums">
            {Math.round(sliderPos)}% / {100 - Math.round(sliderPos)}%
          </span>
        </div>

        <div
          ref={containerRef}
          role="slider"
          tabIndex={0}
          aria-label="Compare warm embrace left against royal emerald tiara right"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(sliderPos)}
          onKeyDown={handleKeyDown}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          data-cursor-mode="drag"
          style={{ touchAction: "pan-y" }}
          className={`relative w-full aspect-[4/5] sm:aspect-[16/10] rounded-[14px] overflow-hidden border transition-colors cursor-ew-resize select-none bg-stone-900 outline-hidden focus-visible:ring-2 focus-visible:ring-strawberry ${
            isDragging ? "border-strawberry/70" : "border-gold/30"
          }`}
        >
          {/* UNDER LAYER (Right Side: Royal Emerald Grace — faces positioned center-right) */}
          <div className="absolute inset-0 w-full h-full">
            <Image
              src="/media/ethnic-dragonfly-tiara.jpg"
              alt="Royal emerald tiara"
              fill
              sizes="(max-width: 640px) 100vw, 768px"
              className="object-cover object-[58%_38%] sm:object-[54%_42%]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ink/30 via-transparent to-black/10 pointer-events-none" />
          </div>

          {/* TOP LAYER (Left Side: Warm Embrace — faces positioned left-center) */}
          <div
            className="absolute inset-0 w-full h-full overflow-hidden"
            style={{
              clipPath: `polygon(0 0, ${sliderPos}% 0, ${sliderPos}% 100%, 0 100%)`,
              transition: isDragging ? "none" : "clip-path 380ms cubic-bezier(0.22, 1, 0.36, 1)",
            }}
          >
            <Image
              src="/media/harleen-warm-hug.jpg"
              alt="Warm embrace"
              fill
              sizes="(max-width: 640px) 100vw, 768px"
              className="object-cover object-[24%_52%] sm:object-[32%_52%]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ink/30 via-transparent to-black/10 pointer-events-none" />
          </div>

          {/* LUMINOUS SLIDER SEAM + TACTILE GRIP */}
          <div
            className="absolute top-0 bottom-0 w-[2px] bg-gradient-to-b from-gold-light via-paper to-gold-light shadow-[0_0_16px_rgba(212,40,90,0.6)] pointer-events-none z-20"
            style={{
              left: `${sliderPos}%`,
              transition: isDragging ? "none" : "left 380ms cubic-bezier(0.22, 1, 0.36, 1)",
            }}
          >
            <div
              className={`absolute top-1/2 -translate-y-1/2 -translate-x-1/2 rounded-full bg-paper shadow-[0_8px_24px_rgba(43,21,36,0.3)] border-2 border-strawberry ring-2 ring-gold-light/70 flex items-center justify-center text-strawberry transition-transform duration-150 ${
                isDragging ? "w-12 h-12 scale-110" : "w-11 h-11"
              }`}
            >
              {isDragging ? (
                <span className="font-mono text-[10px] font-bold text-ink">
                  {Math.round(sliderPos)}%
                </span>
              ) : (
                <ArrowLeftRight className="w-4 h-4" />
              )}
            </div>
          </div>
        </div>

        {/* Full Untruncated Archival Comparison Plaque Below Frame */}
        <div className="mt-2.5 sm:mt-3 grid grid-cols-1 sm:grid-cols-2 gap-1.5 sm:gap-3 px-1 text-left">
          <div
            className={`px-3 py-2 rounded-xl border transition-colors ${
              sliderPos >= 50
                ? "bg-paper border-gold/45 text-ink"
                : "bg-paper/65 border-gold/20 text-mauve"
            }`}
          >
            <span className="block font-mono text-[9px] uppercase tracking-[0.2em] text-strawberry">
              Left Plate
            </span>
            <span className="block font-sans text-xs font-medium leading-snug mt-0.5">
              {COPY.photoReveal.beforeLabel}
            </span>
          </div>
          <div
            className={`px-3 py-2 rounded-xl border sm:text-right transition-colors ${
              sliderPos <= 50
                ? "bg-paper border-gold/45 text-ink"
                : "bg-paper/65 border-gold/20 text-mauve"
            }`}
          >
            <span className="block font-mono text-[9px] uppercase tracking-[0.2em] text-strawberry">
              Right Plate
            </span>
            <span className="block font-sans text-xs font-medium leading-snug mt-0.5">
              {COPY.photoReveal.afterLabel}
            </span>
          </div>
        </div>
      </motion.div>

      {/* Preset Controls */}
      <div className="flex flex-wrap items-center justify-center gap-2.5 mt-5">
        {[
          { label: "Warm Embrace", val: 100 },
          { label: "50 / 50 Split", val: 50 },
          { label: "Royal Emerald", val: 0 },
        ].map((preset) => {
          const active = Math.round(sliderPos) === preset.val;
          return (
            <Magnetic key={preset.label} strength={0.2} maxOffset={5}>
              <button
                type="button"
                onClick={() => setSliderPos(preset.val)}
                className={`relative px-4 py-2 min-h-[44px] rounded-full text-xs font-sans transition-colors cursor-pointer border ${
                  active
                    ? "text-paper font-semibold border-gold-light/30"
                    : "bg-paper text-ink/80 border-gold/30 hover:border-strawberry/50"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="revealPresetPill"
                    transition={{ type: "spring", stiffness: 360, damping: 28 }}
                    className="absolute inset-0 rounded-full bg-strawberry -z-10"
                  />
                )}
                {preset.label}
              </button>
            </Magnetic>
          );
        })}
      </div>
    </section>
  );
}
