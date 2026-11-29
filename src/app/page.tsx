"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import { motion, useScroll, useSpring } from "framer-motion";
import { BIRTHDAY_CONFIG } from "@/data/config";
import { COPY } from "@/data/copy";
import StartGate from "@/components/StartGate";
import SparklesBackground from "@/components/SparklesBackground";
import Hero3D from "@/components/Hero3D";
import BirthdayCakeCeremony from "@/components/BirthdayCakeCeremony";
import PhotoScrollReveal from "@/components/PhotoScrollReveal";
import TurntablePlayer from "@/components/TurntablePlayer";
import SixteenReasons from "@/components/SixteenReasons";
import ThemedGalleries from "@/components/ThemedGalleries";
import ArchivalLetter from "@/components/ArchivalLetter";
import MidnightVault from "@/components/MidnightVault";
import GuestbookWall from "@/components/GuestbookWall";
import NavigationOverlay, { NavDestination } from "@/components/NavigationOverlay";
import Magnetic from "@/components/ui/Magnetic";
import { Disc3, ArrowUp, Sparkles, Menu } from "lucide-react";
import confetti from "canvas-confetti";

export default function HomePage() {
  const [hasStarted, setHasStarted] = useState(false);
  const [isNavOpen, setIsNavOpen] = useState(false);
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const [activeSectionId, setActiveSectionId] = useState("hero");
  const navTriggerRef = useRef<HTMLButtonElement>(null);

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 30,
    restDelta: 0.001,
  });

  useEffect(() => {
    const handleMusicStatus = (e: Event) => {
      const customEvt = e as CustomEvent<{ isPlaying: boolean }>;
      if (typeof customEvt.detail?.isPlaying === "boolean") {
        setIsMusicPlaying(customEvt.detail.isPlaying);
      }
    };
    window.addEventListener("harleen:music-status", handleMusicStatus);
    return () => {
      window.removeEventListener("harleen:music-status", handleMusicStatus);
    };
  }, []);

  const navDestinations: NavDestination[] = useMemo(
    () => [
      {
        index: "01",
        id: "cake",
        href: "#cake",
        label: COPY.header.sections.cake,
        note: "Make your 19th birthday wish",
        preview: "/media/harleen-teddy-crown.jpg",
      },
      {
        index: "02",
        id: "reveal",
        href: "#reveal",
        label: COPY.header.sections.reveal,
        note: "Two worlds, one frame",
        preview: "/media/ethnic-dragonfly-tiara.jpg",
      },
      {
        index: "03",
        id: "sound",
        href: "#sound",
        label: COPY.header.sections.music,
        note: COPY.header.audioTitle,
        preview: "/media/harleen-red-feather-dress.jpg",
      },
      {
        index: "04",
        id: "reasons",
        href: "#reasons",
        label: COPY.header.sections.reasons,
        note: "16 truths kept in velvet",
        preview: "/media/harleen-cafe-terracotta.jpg",
      },
      {
        index: "05",
        id: "memories",
        href: "#memories",
        label: COPY.header.sections.memories,
        note: "Photographs & motion frames",
        preview: "/media/harleen-polka-rhinestones.jpg",
      },
      {
        index: "06",
        id: "letter",
        href: "#letter",
        label: COPY.header.sections.letter,
        note: "Break the gold wax seal",
        preview: "/media/vid-red-silk-reveal-poster.jpg",
      },
      {
        index: "07",
        id: "vault",
        href: "#vault",
        label: COPY.header.sections.vault,
        note: "Reserved for Pucchi",
        preview: "/media/vid-videocall-whisper-poster.jpg",
      },
      {
        index: "08",
        id: "notes",
        href: "#notes",
        label: COPY.header.sections.writeBack,
        note: "Reminders for your heart",
        preview: "/media/harleen-bedtime-glasses.jpg",
      },
    ] as NavDestination[],
    []
  );

  // Track currently visible section reliably across both short chapters and tall gallery spans
  useEffect(() => {
    const ids = ["cake", "reveal", "sound", "reasons", "memories", "letter", "vault", "notes"];
    let rafId = 0;

    const computeActiveChapter = () => {
      rafId = 0;
      const focalY = Math.round(window.innerHeight * 0.36);
      const firstEl = document.getElementById(ids[0]);
      if (firstEl && firstEl.getBoundingClientRect().top > Math.max(focalY + 80, window.innerHeight * 0.55)) {
        setActiveSectionId((prev) => (prev === "hero" ? prev : "hero"));
        return;
      }

      let resolvedId = ids[0];
      for (const id of ids) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= focalY) {
          resolvedId = id;
        }
        if (rect.top <= focalY && rect.bottom > focalY) {
          resolvedId = id;
          break;
        }
      }

      setActiveSectionId((prev) => (prev === resolvedId ? prev : resolvedId));
    };

    const scheduleSync = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(computeActiveChapter);
      }
    };

    computeActiveChapter();
    window.addEventListener("scroll", scheduleSync, { passive: true });
    window.addEventListener("resize", scheduleSync, { passive: true });

    let observer: IntersectionObserver | undefined;
    if (typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver(scheduleSync, { threshold: 0 });
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el) observer.observe(el);
      }
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", scheduleSync);
      window.removeEventListener("resize", scheduleSync);
      observer?.disconnect();
    };
  }, []);

  const currentChapter = navDestinations.find((d) => d.id === activeSectionId);

  return (
    <main className="relative min-h-screen text-ink overflow-x-clip font-sans">
      <SparklesBackground />

      {/* Start Gate Portal */}
      <StartGate
        isOpen={!hasStarted}
        onStart={() => setHasStarted(true)}
        recipientName={BIRTHDAY_CONFIG.recipientName}
      />

      {/* Full-Screen Editorial Navigation Overlay */}
      <NavigationOverlay
        isOpen={isNavOpen}
        onClose={() => setIsNavOpen(false)}
        destinations={navDestinations}
        activeSectionId={activeSectionId}
        isMusicPlaying={isMusicPlaying}
        onToggleMusic={() => window.dispatchEvent(new CustomEvent("harleen:toggle-music"))}
        returnFocusRef={navTriggerRef}
      />

      {/* Editorial Frosted Header */}
      <header className="sticky top-0 z-40 px-3 sm:px-8 py-3 bg-paper/82 backdrop-blur-xl border-b border-gold/25">
        {/* Golden Reading Progress Filament */}
        <motion.div
          aria-hidden="true"
          style={{ scaleX: smoothProgress }}
          className="absolute bottom-0 left-0 right-0 h-[2px] origin-left bg-gradient-to-r from-strawberry via-gold to-strawberry"
        />

        <div className="max-w-6xl mx-auto flex items-center justify-between gap-2 sm:gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              className="flex items-center gap-2 group cursor-pointer bg-transparent border-0 px-1 py-1 min-h-[44px] min-w-[44px]"
              aria-label="Scroll to top"
            >
              <span className="font-hand text-3xl sm:text-4xl text-foil leading-none pt-0.5">
                {BIRTHDAY_CONFIG.recipientName}
              </span>
            </button>

            {currentChapter && (
              <span className="hidden md:inline-flex items-center gap-2 pl-3 border-l border-gold/35 text-[11px] font-sans uppercase tracking-[0.2em] text-mauve">
                <span className="font-mono text-strawberry">{currentChapter.index}</span>
                <span>{currentChapter.label}</span>
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            {/* Full-Screen Navigation Overlay Trigger */}
            <Magnetic strength={0.22} maxOffset={6}>
              <button
                ref={navTriggerRef}
                type="button"
                onClick={() => setIsNavOpen(true)}
                aria-expanded={isNavOpen}
                aria-haspopup="dialog"
                className="inline-flex items-center gap-2 px-3.5 py-2 min-h-[44px] rounded-full bg-paper/95 border border-gold/30 text-ink text-xs font-sans font-medium hover:border-strawberry/55 transition-colors cursor-pointer"
              >
                <Menu className="w-3.5 h-3.5 text-strawberry" />
                <span>{COPY.header.jumpToButton}</span>
              </button>
            </Magnetic>

            {/* Interactive Audio Toggle */}
            <Magnetic strength={0.22} maxOffset={6}>
              <button
                type="button"
                onClick={() => {
                  window.dispatchEvent(new CustomEvent("harleen:toggle-music"));
                }}
                data-cursor={isMusicPlaying ? "PAUSE" : "PLAY"}
                className={`flex items-center gap-2 px-3.5 py-2 min-h-[44px] rounded-full border text-xs font-sans transition-all cursor-pointer ${
                  isMusicPlaying
                    ? "bg-strawberry text-paper border-strawberry shadow-[0_4px_16px_rgba(212,40,90,0.28)]"
                    : "bg-paper/95 text-ink border-gold/30 hover:border-strawberry/55"
                }`}
                title={isMusicPlaying ? "Tap to pause music" : "Tap to play music"}
                aria-label={isMusicPlaying ? "Pause soundtrack" : "Play soundtrack"}
              >
                <Disc3
                  className={`w-3.5 h-3.5 shrink-0 ${
                    isMusicPlaying ? "animate-spin text-paper" : "text-strawberry"
                  }`}
                  style={{ animationDuration: "6s" }}
                />
                {isMusicPlaying && (
                  <span className="flex items-end gap-[2px] h-3" aria-hidden="true">
                    {[0, 0.2, 0.4].map((delay, i) => (
                      <span
                        key={i}
                        className="w-[2px] h-full rounded-full bg-paper/90 origin-bottom"
                        style={{
                          animation: `eqPulse 0.85s ease-in-out ${delay}s infinite`,
                        }}
                      />
                    ))}
                  </span>
                )}
                <span className="text-[11px] font-medium hidden sm:inline">
                  {isMusicPlaying ? COPY.header.audioTitle : "Sound off"}
                </span>
              </button>
            </Magnetic>
          </div>
        </div>
      </header>

      {/* Main Experience */}
      <Hero3D />

      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="editorial-rule" />
      </div>

      <BirthdayCakeCeremony recipientName={BIRTHDAY_CONFIG.recipientName} />

      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="editorial-rule" />
      </div>

      <PhotoScrollReveal />

      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="editorial-rule" />
      </div>

      <TurntablePlayer autoPlayTrigger={hasStarted} />

      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="editorial-rule" />
      </div>

      <SixteenReasons />

      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="editorial-rule" />
      </div>

      <ThemedGalleries />

      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="editorial-rule" />
      </div>

      <ArchivalLetter />

      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="editorial-rule" />
      </div>

      <MidnightVault />

      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="editorial-rule" />
      </div>

      <GuestbookWall />

      {/* Velvet Keepsake Footer */}
      <footer className="relative mt-10 py-14 text-center border-t border-gold/25 bg-gradient-to-b from-paper/55 to-paper/90 backdrop-blur-md">
        <div className="max-w-lg mx-auto px-4 flex flex-col items-center">
          <span className="font-hand text-5xl sm:text-6xl text-foil leading-none mb-2">
            {COPY.footer.name}
          </span>
          <p className="font-sans text-xs text-mauve tracking-wide">
            {COPY.footer.tagline}
          </p>
          <p className="font-hand text-2xl sm:text-3xl text-ink/85 mt-3">
            &ldquo;{COPY.footer.quote}&rdquo;
          </p>
          <div className="text-[10px] font-sans text-mauve uppercase tracking-[0.2em] mt-5">
            <span>{COPY.footer.soundtrack}</span>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Magnetic strength={0.22} maxOffset={6}>
              <button
                type="button"
                onClick={() =>
                  confetti({
                    particleCount: 95,
                    spread: 110,
                    origin: { y: 0.85 },
                    colors: ["#D4285A", "#F4B9C9", "#C89B3C", "#F6E5B6", "#FFF9FA"],
                  })
                }
                className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[44px] rounded-full bg-gradient-to-r from-strawberry to-[#B81E4C] text-paper border border-gold-light/35 text-xs font-sans font-semibold hover:brightness-110 transition-all shadow-sm cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-gold-light" />
                <span>Celebrate again</span>
              </button>
            </Magnetic>

            <Magnetic strength={0.22} maxOffset={6}>
              <button
                type="button"
                onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[44px] rounded-full bg-paper border border-gold/30 text-xs font-sans text-ink/80 hover:text-strawberry hover:border-strawberry/40 transition-all cursor-pointer"
              >
                <ArrowUp className="w-3.5 h-3.5 text-strawberry" />
                <span>Back to top</span>
              </button>
            </Magnetic>
          </div>
        </div>
      </footer>
    </main>
  );
}
