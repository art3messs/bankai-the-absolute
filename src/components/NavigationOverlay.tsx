"use client";

import React, { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";
import { X, Disc3, ArrowUpRight } from "lucide-react";
import { EASE_EDITORIAL } from "@/lib/motion";
import { BIRTHDAY_CONFIG } from "@/data/config";
import { COPY } from "@/data/copy";
import Magnetic from "@/components/ui/Magnetic";

export interface NavDestination {
  index: string;
  id: string;
  href: string;
  label: string;
  note: string;
  preview: string;
}

interface NavigationOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  destinations: NavDestination[];
  activeSectionId: string;
  isMusicPlaying: boolean;
  onToggleMusic: () => void;
  returnFocusRef?: React.RefObject<HTMLButtonElement | null>;
}

const emptySubscribe = () => () => {};

export default function NavigationOverlay({
  isOpen,
  onClose,
  destinations,
  activeSectionId,
  isMusicPlaying,
  onToggleMusic,
  returnFocusRef,
}: NavigationOverlayProps) {
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    try {
      confetti.reset();
    } catch {}

    const returnEl = returnFocusRef?.current;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusTimer = setTimeout(() => {
      closeBtnRef.current?.focus();
    }, 60);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    };

    window.addEventListener("keydown", onKeyDown);

    return () => {
      clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
      returnEl?.focus();
    };
  }, [isOpen, onClose, returnFocusRef]);

  const activeItem =
    destinations.find((d) => d.id === hoveredId) ||
    destinations.find((d) => d.id === activeSectionId) || {
      index: "00",
      id: "hero",
      href: "#top",
      label: BIRTHDAY_CONFIG.recipientName,
      note: `${COPY.hero.date} • Edition 19`,
      preview: "/media/harleen-red-feather-dress.jpg",
    };

  const handleNavigate = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    onClose();
    setTimeout(() => {
      if (href === "#top") {
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }
      const target = document.querySelector(href);
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }, 180);
  };

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Site chapter navigation"
          data-cursor-theme="dark"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.25, ease: "easeInOut" } }}
          transition={{ duration: 0.35, ease: EASE_EDITORIAL }}
          className="fixed inset-0 z-[75] h-dvh bg-[#1E071B]/97 text-paper flex flex-col justify-between overflow-y-auto px-5 sm:px-10 py-4 sm:py-8"
        >
          {/* Ambient Plum-Gold Lighting (radial gradients — zero GPU blur pass) */}
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 overflow-hidden"
          >
            <div
              className="absolute -top-32 right-0 w-[34rem] h-[34rem] rounded-full"
              style={{
                background:
                  "radial-gradient(circle, rgba(212,40,90,0.2) 0%, rgba(212,40,90,0.05) 48%, transparent 72%)",
              }}
            />
            <div
              className="absolute bottom-0 left-0 w-[28rem] h-[28rem] rounded-full"
              style={{
                background:
                  "radial-gradient(circle, rgba(200,155,60,0.12) 0%, rgba(200,155,60,0.03) 48%, transparent 72%)",
              }}
            />
          </div>

          {/* Top Bar */}
          <div className="relative z-10 max-w-6xl w-full mx-auto shrink-0 flex items-center justify-between border-b border-gold-light/20 pb-3 sm:pb-4">
            <div className="flex items-center gap-3">
              <span className="font-hand text-3xl sm:text-4xl text-gold-light leading-none">
                {BIRTHDAY_CONFIG.recipientName}
              </span>
              <span className="hidden sm:inline-block text-[10px] font-sans uppercase tracking-[0.26em] text-paper/55">
                {COPY.hero.date} • Index
              </span>
            </div>

            <Magnetic strength={0.25} maxOffset={8}>
              <button
                ref={closeBtnRef}
                type="button"
                onClick={onClose}
                aria-label="Close navigation menu"
                className="inline-flex items-center gap-2 px-4 py-2 min-h-[44px] rounded-full border border-gold-light/35 bg-white/8 hover:bg-white/15 text-paper text-xs font-sans uppercase tracking-[0.2em] transition-colors cursor-pointer"
              >
                <span>Close</span>
                <X className="w-3.5 h-3.5 text-gold-light" />
              </button>
            </Magnetic>
          </div>

          {/* Center Editorial Directory + Hover Preview Plate */}
          <div className="relative z-10 max-w-6xl w-full mx-auto my-auto py-3 sm:py-8 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-center">
            <nav aria-label="Primary chapters" className="lg:col-span-7 flex flex-col">
              {destinations.map((dest, i) => {
                const isCurrent = activeSectionId === dest.id;
                return (
                  <motion.div
                    key={dest.id}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.36,
                      delay: 0.03 + i * 0.025,
                      ease: EASE_EDITORIAL,
                    }}
                    className={`border-b border-white/10 last:border-b-0 ${
                      isCurrent ? "border-l-2 border-l-gold-light pl-3 bg-white/[0.04] rounded-r-lg" : ""
                    }`}
                  >
                    <a
                      href={dest.href}
                      onClick={(e) => handleNavigate(e, dest.href)}
                      onMouseEnter={() => setHoveredId(dest.id)}
                      onFocus={() => setHoveredId(dest.id)}
                      onMouseLeave={() => setHoveredId(null)}
                      data-cursor="OPEN"
                      className="group py-2 sm:py-3.5 min-h-[44px] flex items-center justify-between gap-3 sm:gap-4 outline-hidden"
                    >
                      <div className="flex items-baseline gap-3.5 sm:gap-6">
                        <span
                          className={`font-mono text-xs tracking-widest transition-colors ${
                            isCurrent
                              ? "text-gold-light font-semibold"
                              : "text-paper/45 group-hover:text-gold-light"
                          }`}
                        >
                          {dest.index}
                        </span>
                        <span
                          className={`font-serif text-[22px] sm:text-4xl font-normal tracking-tight transition-all duration-300 group-hover:translate-x-2 ${
                            isCurrent
                              ? "text-gold-light"
                              : "text-paper/90 group-hover:text-paper"
                          }`}
                        >
                          {dest.label}
                        </span>
                      </div>

                      <div className="flex items-center gap-2.5 shrink-0">
                        {isCurrent && (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-gold-light/15 border border-gold-light/40 text-[9px] sm:text-[10px] font-sans uppercase tracking-[0.18em] text-gold-light">
                            <span className="w-1.5 h-1.5 rounded-full bg-gold-light" aria-hidden="true" />
                            <span>Current</span>
                          </span>
                        )}
                        <ArrowUpRight className="w-4 h-4 text-paper/40 group-hover:text-gold-light group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                      </div>
                    </a>
                  </motion.div>
                );
              })}
            </nav>

            {/* Live Archival Preview Frame on Desktop */}
            <div className="hidden lg:flex lg:col-span-5 flex-col items-end">
              {activeItem && (
                <div className="w-full max-w-[330px] border border-gold-light/30 bg-white/5 p-3 rounded-2xl">
                  <div className="relative w-full aspect-[3/4] rounded-xl overflow-hidden bg-black/50">
                    <AnimatePresence mode="sync" initial={false}>
                      <motion.div
                        key={activeItem.id}
                        initial={{ opacity: 0, scale: 1.03 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, transition: { duration: 0.16 } }}
                        transition={{ duration: 0.24, ease: EASE_EDITORIAL }}
                        className="absolute inset-0"
                      >
                        <Image
                          src={activeItem.preview}
                          alt={activeItem.label}
                          fill
                          sizes="330px"
                          className="object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#1E071B]/80 via-transparent to-transparent" />
                      </motion.div>
                    </AnimatePresence>
                    <div className="absolute bottom-3.5 left-4 right-4 z-10">
                      <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-gold-light block">
                        Chapter {activeItem.index}
                      </span>
                      <p className="font-serif text-xl text-paper leading-tight mt-0.5">
                        {activeItem.label}
                      </p>
                    </div>
                  </div>
                  <p className="font-hand text-2xl text-box-pink/90 text-center mt-2.5">
                    {activeItem.note}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="relative z-10 max-w-6xl w-full mx-auto shrink-0 flex flex-wrap items-center justify-between gap-3 border-t border-gold-light/20 pt-3 sm:pt-4 text-xs font-sans text-paper/65">
            <span>{COPY.footer.soundtrack}</span>

            <Magnetic strength={0.22} maxOffset={6}>
              <button
                type="button"
                onClick={onToggleMusic}
                data-cursor={isMusicPlaying ? "PAUSE" : "PLAY"}
                className="inline-flex items-center gap-2 px-4 py-2 min-h-[44px] rounded-full border border-gold-light/30 bg-white/8 hover:bg-white/15 text-paper transition-colors cursor-pointer"
              >
                <Disc3
                  className={`w-3.5 h-3.5 ${
                    isMusicPlaying ? "animate-spin text-gold-light" : "text-box-pink"
                  }`}
                  style={{ animationDuration: "5s" }}
                />
                <span>
                  {isMusicPlaying ? `Playing ${COPY.header.audioTitle}` : "Play soundtrack"}
                </span>
              </button>
            </Magnetic>
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
