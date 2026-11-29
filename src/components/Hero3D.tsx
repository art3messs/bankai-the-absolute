"use client";

import React, { useState, useEffect, useRef, useSyncExternalStore } from "react";
import Image from "next/image";
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useSpring,
  useTransform,
  useMotionTemplate,
  useScroll,
} from "framer-motion";
import { Sparkles, ArrowDown } from "lucide-react";
import { COPY } from "@/data/copy";
import {
  getBirthdayDetails,
  getCountdownBreakdown,
  CountdownBreakdown,
} from "@/data/config";
import { EASE_EDITORIAL } from "@/lib/motion";
import TextReveal from "@/components/ui/TextReveal";
import Magnetic from "@/components/ui/Magnetic";
import { useDesktopScrollEffects } from "@/components/ui/ScrollChoreography";

const emptySubscribe = () => () => {};

export default function Hero3D() {
  const staticDetails = getBirthdayDetails();
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);
  const enableDesktopScroll = useDesktopScrollEffects();
  const [countdown, setCountdown] = useState<CountdownBreakdown | null>(null);
  const [tapCount, setTapCount] = useState(0);
  const [floatingHearts, setFloatingHearts] = useState<{ id: number; x: number }[]>([]);
  const sectionRef = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const heartIdRef = useRef(0);

  // Layered scroll-linked choreography for opening scene transition
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const glowParallaxY = useTransform(scrollYProgress, [0, 1], [0, 64]);
  const textParallaxY = useTransform(scrollYProgress, [0, 1], [0, -18]);
  const textExitOpacity = useTransform(scrollYProgress, [0, 0.72, 1], [1, 1, 0.48]);
  const frameParallaxY = useTransform(scrollYProgress, [0, 1], [0, -44]);
  const frameScrollScale = useTransform(scrollYProgress, [0, 1], [1, 0.965]);
  const photoInnerScale = useTransform(scrollYProgress, [0, 1], [1, 1.07]);
  const photoInnerY = useTransform(scrollYProgress, [0, 1], [0, 14]);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const springConfig = { damping: 24, stiffness: 210, mass: 0.55 };
  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [9, -9]), springConfig);
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-9, 9]), springConfig);
  const glareX = useTransform(mouseX, [-0.5, 0.5], ["10%", "90%"]);
  const glareY = useTransform(mouseY, [-0.5, 0.5], ["10%", "90%"]);
  const glareBg = useMotionTemplate`radial-gradient(circle at ${glareX} ${glareY}, rgba(255,248,235,0.4) 0%, rgba(255,255,255,0) 62%)`;

  useEffect(() => {
    const sync = () => setCountdown(getCountdownBreakdown(new Date()));
    const initTimer = setTimeout(sync, 0);
    const interval = setInterval(sync, 1000);
    return () => {
      clearTimeout(initTimer);
      clearInterval(interval);
    };
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!frameRef.current) return;
    const rect = frameRef.current.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  const handlePortraitTap = () => {
    setTapCount((c) => c + 1);
    const id = ++heartIdRef.current;
    const xOffset = (id % 2 === 0 ? 1 : -1) * (12 + ((id * 13) % 34));
    setFloatingHearts((prev) => [...prev.slice(-6), { id, x: xOffset }]);
    setTimeout(() => {
      setFloatingHearts((prev) => prev.filter((h) => h.id !== id));
    }, 1050);
  };

  const pad = (n: number) => String(n).padStart(2, "0");
  const activeDetails = countdown || staticDetails;

  return (
    <section
      ref={sectionRef}
      className="relative max-w-6xl mx-auto px-4 sm:px-8 pt-4 sm:pt-14 pb-10 sm:pb-16"
    >
      {/* Diffused Studio Lighting Behind Split (radial gradient — zero blur pass) */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute top-6 right-1/4 w-80 h-80 sm:w-[460px] sm:h-[460px] rounded-full -z-10"
        style={{
          y: enableDesktopScroll ? glowParallaxY : 0,
          background:
            "radial-gradient(circle, rgba(246,229,182,0.28) 0%, rgba(212,40,90,0.1) 44%, transparent 72%)",
        }}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-10 items-center">
        {/* Editorial Typography Column */}
        <motion.div
          style={enableDesktopScroll ? { y: textParallaxY, opacity: textExitOpacity } : undefined}
          className="order-1 lg:col-span-6 flex flex-col items-center lg:items-start text-center lg:text-left"
        >
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.52, ease: EASE_EDITORIAL }}
            className="inline-flex items-center gap-2.5 text-[11px] font-sans uppercase tracking-[0.26em] text-mauve font-semibold mb-2 sm:mb-3"
          >
            <span className="font-mono text-strawberry">00</span>
            <span className="w-6 h-[1px] bg-gold/60" aria-hidden="true" />
            <span>{activeDetails.formattedDate} • Edition {activeDetails.turningAge}</span>
          </motion.div>

          <TextReveal
            text={COPY.hero.name}
            as="h1"
            mode="line"
            immediate
            tokenClassName="text-foil"
            className="font-serif text-5xl sm:text-7xl lg:text-[5.5rem] tracking-tight font-normal leading-[1.06] pb-1 text-balance"
          />

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.08, ease: EASE_EDITORIAL }}
            className="mt-2.5 sm:mt-3 inline-flex items-center gap-2 bg-paper/90 px-4 py-1.5 rounded-full border hairline-gold"
          >
            <Sparkles className="w-3.5 h-3.5 text-gold" />
            <span className="font-sans font-semibold text-strawberry text-xs uppercase tracking-[0.16em]">
              Turning {activeDetails.turningAge}
            </span>
          </motion.div>

          {/* Architectural Hairline Countdown Strip */}
          {mounted && countdown ? (
            countdown.isBirthdayToday ? (
              <p className="mt-4 sm:mt-5 text-strawberry font-semibold text-sm sm:text-base font-sans tracking-wide">
                🎉 Today is {countdown.formattedDate} — Happy {countdown.turningAge}th Birthday, Pucchi! 🎂✨
              </p>
            ) : (
              <div className="mt-4 sm:mt-6 w-full max-w-md border-y border-gold/30 py-3 sm:py-3.5 grid grid-cols-4 divide-x divide-gold/25">
                {[
                  { val: String(countdown.days), label: "Days" },
                  { val: pad(countdown.hours), label: "Hrs" },
                  { val: pad(countdown.minutes), label: "Min" },
                  { val: pad(countdown.seconds), label: "Sec" },
                ].map((unit) => (
                  <div
                    key={unit.label}
                    className="flex flex-col items-center justify-center px-2"
                  >
                    <span className="font-serif text-xl sm:text-2xl text-ink leading-tight tabular-nums">
                      {unit.val}
                    </span>
                    <span className="font-sans text-[9px] uppercase tracking-[0.2em] text-mauve font-semibold mt-0.5">
                      {unit.label}
                    </span>
                  </div>
                ))}
              </div>
            )
          ) : (
            <p className="mt-4 sm:mt-5 text-ink/85 text-sm font-sans tracking-wide">
              Counting down to {staticDetails.formattedDate}
            </p>
          )}

          {/* Intimate Quote */}
          <motion.blockquote
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.12, ease: EASE_EDITORIAL }}
            className="mt-4 sm:mt-5 text-ink/90 text-sm sm:text-lg max-w-lg font-sans leading-relaxed italic text-balance"
          >
            &ldquo;{COPY.hero.quote}&rdquo;
          </motion.blockquote>

          {/* Primary Magnetic Cue to Begin */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.18, ease: EASE_EDITORIAL }}
            className="mt-4 sm:mt-6"
          >
            <Magnetic strength={0.25} maxOffset={7}>
              <a
                href="#cake"
                onClick={(e) => {
                  e.preventDefault();
                  document.getElementById("cake")?.scrollIntoView({ behavior: "smooth" });
                }}
                className="editorial-link inline-flex items-center gap-2.5 min-h-[44px] px-3 py-2.5 text-xs font-sans font-semibold uppercase tracking-[0.22em] text-ink hover:text-strawberry transition-colors"
              >
                <span>Begin the celebration</span>
                <ArrowDown className="w-3.5 h-3.5 text-strawberry" />
              </a>
            </Magnetic>
          </motion.div>
        </motion.div>

        {/* Sculpted 3D Museum Portrait Plate Column */}
        <motion.div
          style={
            enableDesktopScroll
              ? { perspective: 1100, y: frameParallaxY, scale: frameScrollScale }
              : { perspective: 1100 }
          }
          className="order-2 lg:col-span-6 w-full flex justify-center lg:justify-end"
        >
          <motion.div
            ref={frameRef}
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.75, ease: EASE_EDITORIAL }}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            onClick={handlePortraitTap}
            style={{
              rotateX,
              rotateY,
              transformStyle: "preserve-3d",
            }}
            role="button"
            tabIndex={0}
            aria-label="Portrait of Harleen. Activate to send love"
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                handlePortraitTap();
              }
            }}
            className="relative w-full max-w-[260px] sm:max-w-[395px] editorial-frame p-3.5 sm:p-5 rounded-[22px] cursor-pointer group transition-shadow hover:shadow-[0_32px_72px_rgba(212,40,90,0.16)]"
            title="Tap portrait to send love"
          >
            {/* Burnished Gold Corner Registration Brackets */}
            <div className="pointer-events-none absolute top-2 left-2 sm:top-2.5 sm:left-2.5 w-4 h-4 sm:w-5 sm:h-5 border-t-2 border-l-2 border-[#9D731F]/80 rounded-tl-[10px]" />
            <div className="pointer-events-none absolute bottom-2 right-2 sm:bottom-2.5 sm:right-2.5 w-4 h-4 sm:w-5 sm:h-5 border-b-2 border-r-2 border-[#9D731F]/80 rounded-br-[10px]" />

            {/* Embossed Turning Age Medallion Seal */}
            <div
              style={{ transform: "translateZ(45px)" }}
              className="absolute top-1.5 right-1.5 sm:-top-4 sm:-right-4 z-20 w-12 h-12 sm:w-16 sm:h-16 rounded-full bg-gradient-to-tr from-[#A97B23] via-[#DFB75B] to-[#FFF2BE] p-[2px] shadow-[0_10px_25px_rgba(43,21,36,0.22)] flex items-center justify-center group-hover:scale-105 transition-transform"
            >
              <div className="w-full h-full rounded-full border border-ink/20 flex flex-col items-center justify-center text-ink">
                <span className="font-serif text-lg sm:text-xl leading-none font-bold">
                  {activeDetails.turningAge}
                </span>
                <span className="font-sans text-[8px] uppercase tracking-widest font-bold opacity-80">
                  Years
                </span>
              </div>
            </div>

            <div
              className="relative aspect-[3/4] w-full rounded-[14px] overflow-hidden bg-mauve/10 shadow-inner"
              style={{ transform: "translateZ(20px)" }}
            >
              <motion.div
                className="relative w-full h-full"
                style={enableDesktopScroll ? { scale: photoInnerScale, y: photoInnerY } : undefined}
              >
                <Image
                  src="/media/harleen-red-feather-dress.jpg"
                  alt="Harleen in red feather dress"
                  fill
                  priority
                  sizes="(max-width: 640px) 90vw, 400px"
                  className="object-cover group-hover:scale-[1.03] transition-transform duration-700"
                />
              </motion.div>
              <motion.div
                className="absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                style={{ background: glareBg }}
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-out bg-gradient-to-r from-transparent via-white/25 to-transparent -skew-x-12"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/30 via-transparent to-transparent pointer-events-none" />
            </div>

            {/* Floating Heart Bursts on Tap */}
            <AnimatePresence>
              {floatingHearts.map((heart) => (
                <motion.span
                  key={heart.id}
                  aria-hidden="true"
                  initial={{ opacity: 0.95, y: 0, x: 0, scale: 0.7 }}
                  animate={{ opacity: 0, y: -95, x: heart.x, scale: 1.45 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.95, ease: "easeOut" }}
                  className="pointer-events-none absolute bottom-14 left-1/2 -translate-x-1/2 z-30 text-lg text-strawberry drop-shadow"
                >
                  🤍
                </motion.span>
              ))}
            </AnimatePresence>

            <div className="mt-3.5 pb-0.5 text-center" style={{ transform: "translateZ(30px)" }}>
              <p className="font-hand text-3xl sm:text-4xl text-foil leading-none">
                {COPY.hero.badge}
              </p>
              <span className="font-sans text-[11px] text-mauve uppercase tracking-[0.2em] block mt-1">
                {tapCount > 0 ? `✦ Adored x${tapCount} • ${COPY.hero.photoLabel}` : COPY.hero.photoLabel}
              </span>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
