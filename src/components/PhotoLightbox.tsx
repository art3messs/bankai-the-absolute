"use client";

import React, { useEffect, useState, useRef, useMemo, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";
import {
  X,
  Heart,
  ChevronLeft,
  ChevronRight,
  Volume2,
  VolumeX,
  Play,
  Pause,
} from "lucide-react";
import { EASE_EDITORIAL, modalOverlayVariants, modalSurfaceVariants } from "@/lib/motion";
import Magnetic from "@/components/ui/Magnetic";
import { MediaItem } from "@/data/mediaCatalog";
import { CAPTIONS } from "@/data/captions";

interface PhotoLightboxProps {
  item?: MediaItem | null;
  photo?: { id?: string; url?: string; caption?: string; category?: string } | null;
  items?: MediaItem[];
  currentIndex?: number;
  onNavigate?: (index: number) => void;
  onClose: () => void;
}

const emptySubscribe = () => () => {};

export default function PhotoLightbox({
  item,
  photo,
  items = [],
  currentIndex = 0,
  onNavigate,
  onClose,
}: PhotoLightboxProps) {
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);
  const currentMedia: MediaItem | null = useMemo(() => {
    return (
      item ||
      (photo
        ? {
            id: photo.id || "legacy",
            src: photo.url || "",
            type: "image",
            category: (photo.category as MediaItem["category"]) || "harleen 4 life",
            title: photo.caption || "Special Moment",
            caption: photo.caption || "",
            aspectRatio: "portrait",
          }
        : null)
    );
  }, [item, photo]);

  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [hearts, setHearts] = useState<{ id: number; x: number; y: number }[]>([]);
  const videoRef = useRef<HTMLVideoElement>(null);
  const touchStartX = useRef<number | null>(null);

  // Body scroll lock & Escape / Arrow navigation
  useEffect(() => {
    if (!currentMedia) return;

    try {
      confetti.reset();
    } catch {}

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const videoEl = videoRef.current;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      } else if (e.key === "ArrowLeft" && onNavigate && items.length > 0) {
        onNavigate((currentIndex - 1 + items.length) % items.length);
      } else if (e.key === "ArrowRight" && onNavigate && items.length > 0) {
        onNavigate((currentIndex + 1) % items.length);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      if (videoEl) {
        videoEl.pause();
      }
    };
  }, [currentMedia, currentIndex, items, onNavigate, onClose]);

  useEffect(() => {
    if (currentMedia?.type === "video") {
      window.dispatchEvent(new CustomEvent("harleen:pause-music"));
      if (videoRef.current) {
        videoRef.current.currentTime = 0;
        videoRef.current.play().catch(() => {
          if (videoRef.current) {
            videoRef.current.muted = true;
            setIsMuted(true);
            videoRef.current.play().catch(() => {});
          }
        });
      }
    }
  }, [currentMedia?.id, currentMedia?.type]);

  const hasMultiple = items.length > 1;

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
      setIsPlaying(false);
    } else {
      videoRef.current.play();
      setIsPlaying(true);
    }
  };

  const toggleMute = () => {
    if (!videoRef.current) return;
    const nextMuted = !isMuted;
    videoRef.current.muted = nextMuted;
    setIsMuted(nextMuted);
  };

  const spawnHearts = () => {
    const newHearts = Array.from({ length: 7 }).map((_, i) => ({
      id: Date.now() + i,
      x: (Math.random() - 0.5) * 70,
      y: -Math.random() * 90 - 20,
    }));
    setHearts((prev) => [...prev, ...newHearts]);
    setTimeout(() => {
      setHearts((prev) => prev.slice(newHearts.length));
    }, 1200);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length > 0) touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || !hasMultiple || !onNavigate) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const diff = touchStartX.current - endX;
    touchStartX.current = null;
    if (Math.abs(diff) > 45) {
      if (diff > 0) {
        onNavigate((currentIndex + 1) % items.length);
      } else {
        onNavigate((currentIndex - 1 + items.length) % items.length);
      }
    }
  };

  const captionData = currentMedia ? CAPTIONS[currentMedia.id] : null;
  const displayCaption =
    captionData?.line && !captionData.line.startsWith("TODO:")
      ? captionData.line
      : currentMedia?.caption;

  const aspectRatio = currentMedia?.aspectRatio || "portrait";
  const isLandscapeMedia = aspectRatio === "landscape";
  const isSquareMedia = aspectRatio === "square";
  const modalMaxWidthClass = isLandscapeMedia ? "max-w-4xl" : "max-w-2xl";
  const frameSizeClass = isLandscapeMedia
    ? "w-full aspect-[16/10] sm:aspect-[16/9] max-h-[54dvh] sm:max-h-[62dvh]"
    : isSquareMedia
    ? "w-full max-w-[300px] sm:max-w-[440px] aspect-square max-h-[54dvh] sm:max-h-[62dvh]"
    : "w-full max-w-[272px] sm:max-w-[385px] aspect-[3/4] max-h-[54dvh] sm:max-h-[64dvh]";

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {currentMedia && (
        <motion.div
          key="photo-lightbox-modal"
          role="dialog"
          aria-modal="true"
          aria-label={currentMedia.title || "Photo lightbox"}
          variants={modalOverlayVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          onClick={onClose}
          className="fixed inset-0 z-[70] flex items-center justify-center p-3 sm:p-6 bg-ink/82 backdrop-blur-md overflow-y-auto"
        >
          <motion.div
            variants={modalSurfaceVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={(e) => e.stopPropagation()}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            className={`relative ${modalMaxWidthClass} w-full m-auto my-auto max-h-[calc(100dvh-1.5rem)] editorial-frame p-4 sm:p-6 rounded-[22px] shadow-2xl flex flex-col items-center overflow-y-auto transition-[max-width] duration-200`}
          >
            {/* Top Bar */}
            <div className="relative z-10 w-full flex items-center justify-between pb-3 border-b border-gold/25 mb-3 text-xs shrink-0">
              <div className="flex items-center gap-2.5">
                <span className="font-sans text-strawberry font-semibold uppercase tracking-[0.2em] text-[10px]">
                  {currentMedia.type === "video" ? "Motion Clip" : "Photographic Still"}
                </span>
                {hasMultiple && (
                  <span className="text-mauve font-mono text-[11px]">
                    {String(currentIndex + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}
                  </span>
                )}
              </div>

              <Magnetic strength={0.2} maxOffset={5}>
                <button
                  type="button"
                  onClick={onClose}
                  data-cursor="CLOSE"
                  className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-full bg-mauve/10 hover:bg-mauve/20 text-ink flex items-center justify-center transition-all active:scale-95 cursor-pointer"
                  title="Close (Esc)"
                  aria-label="Close lightbox"
                >
                  <X className="w-4 h-4" />
                </button>
              </Magnetic>
            </div>

            {/* Aspect-Adapted Exhibition Well + Nav Controls */}
            <div
              className={`relative w-full rounded-[16px] flex items-center justify-center shrink-0 ${
                isLandscapeMedia
                  ? "bg-[#160714] border border-gold/25 overflow-hidden"
                  : "bg-[#F8ECF1]/75 border border-gold/25 py-2 sm:py-3 px-2 sm:px-14"
              }`}
            >
              <div
                data-cursor-theme="dark"
                className={`relative ${frameSizeClass} rounded-[12px] overflow-hidden bg-[#160714] flex items-center justify-center ${
                  isLandscapeMedia ? "" : "border border-gold/25 shadow-[0_14px_34px_rgba(43,21,36,0.18)]"
                }`}
              >
                <AnimatePresence mode="sync" initial={false}>
                  {currentMedia.type === "video" ? (
                    <motion.div
                      key={currentMedia.id}
                      initial={{ opacity: 0, scale: 0.99 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, transition: { duration: 0.14 } }}
                      transition={{ duration: 0.2, ease: EASE_EDITORIAL }}
                      className="relative w-full h-full flex items-center justify-center bg-[#160714]"
                    >
                      <video
                        ref={videoRef}
                        src={currentMedia.src}
                        poster={currentMedia.poster || undefined}
                        playsInline
                        autoPlay
                        loop
                        muted={isMuted}
                        data-cursor={isPlaying ? "PAUSE" : "PLAY"}
                        className="w-full h-full object-contain"
                        onClick={togglePlay}
                        onPlay={() => setIsPlaying(true)}
                        onPause={() => setIsPlaying(false)}
                      />

                      {!isPlaying && (
                        <div
                          onClick={togglePlay}
                          data-cursor="PLAY"
                          className="absolute inset-0 bg-black/40 flex items-center justify-center cursor-pointer"
                        >
                          <div className="w-14 h-14 rounded-full bg-paper/20 backdrop-blur-md border border-paper/40 flex items-center justify-center shadow-lg">
                            <Play className="w-7 h-7 text-paper fill-paper ml-1" />
                          </div>
                        </div>
                      )}

                      <div className="absolute bottom-3 right-3 z-20 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={toggleMute}
                          data-cursor={isMuted ? "UNMUTE" : "MUTE"}
                          className="px-3 py-1.5 min-h-[40px] rounded-full bg-black/75 hover:bg-black/90 backdrop-blur-md text-white text-xs flex items-center gap-1.5 border border-white/20 shadow-md cursor-pointer"
                        >
                          {isMuted ? <VolumeX className="w-3.5 h-3.5 text-rose-300" /> : <Volume2 className="w-3.5 h-3.5 text-green-300" />}
                          <span className="text-[10px] font-sans">{isMuted ? "MUTED" : "SOUND ON"}</span>
                        </button>

                        <button
                          type="button"
                          onClick={togglePlay}
                          data-cursor={isPlaying ? "PAUSE" : "PLAY"}
                          className="w-10 h-10 min-w-[40px] min-h-[40px] rounded-full bg-black/75 hover:bg-black/90 backdrop-blur-md text-white flex items-center justify-center border border-white/20 shadow-md cursor-pointer"
                          aria-label={isPlaying ? "Pause video" : "Play video"}
                        >
                          {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 ml-0.5 fill-white" />}
                        </button>
                      </div>
                    </motion.div>
                  ) : (
                    <motion.div
                      key={currentMedia.id}
                      initial={{ opacity: 0, scale: 0.99 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, transition: { duration: 0.14 } }}
                      transition={{ duration: 0.2, ease: EASE_EDITORIAL }}
                      className="absolute inset-0"
                    >
                      <Image
                        src={currentMedia.src}
                        alt={currentMedia.title}
                        fill
                        sizes={isLandscapeMedia ? "(max-width: 1024px) 100vw, 896px" : "(max-width: 640px) 280px, 400px"}
                        className="object-contain"
                        priority
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {hasMultiple && (
                <>
                  <button
                    type="button"
                    data-cursor="PREV"
                    onClick={() => onNavigate && onNavigate((currentIndex - 1 + items.length) % items.length)}
                    className="absolute left-2 sm:left-3 top-1/2 -translate-y-1/2 z-20 w-11 h-11 min-w-[44px] min-h-[44px] rounded-full bg-paper/95 hover:bg-paper text-ink flex items-center justify-center border border-gold/35 shadow-md cursor-pointer transition-transform hover:scale-105"
                    aria-label="Previous photo"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    data-cursor="NEXT"
                    onClick={() => onNavigate && onNavigate((currentIndex + 1) % items.length)}
                    className="absolute right-2 sm:right-3 top-1/2 -translate-y-1/2 z-20 w-11 h-11 min-w-[44px] min-h-[44px] rounded-full bg-paper/95 hover:bg-paper text-ink flex items-center justify-center border border-gold/35 shadow-md cursor-pointer transition-transform hover:scale-105"
                    aria-label="Next photo"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}
            </div>

            {/* Caption Footer */}
            <div className="relative z-10 w-full mt-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 px-1">
              <div className="space-y-1 max-w-lg text-left">
                <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-sans font-semibold uppercase tracking-wider bg-strawberry/10 text-strawberry border border-gold/25">
                  {currentMedia.category}
                </span>
                <h3 className="font-serif text-lg sm:text-xl text-ink font-normal leading-tight text-balance">
                  {currentMedia.title}
                </h3>
                {displayCaption && (
                  <p className="font-hand text-xl sm:text-2xl text-ink/80 leading-snug text-balance">
                    &ldquo;{displayCaption}&rdquo;
                  </p>
                )}
              </div>

              <Magnetic strength={0.22} maxOffset={6}>
                <button
                  type="button"
                  data-cursor="LOVE"
                  onClick={spawnHearts}
                  className="relative px-5 py-2.5 min-h-[42px] rounded-full bg-gradient-to-r from-strawberry to-[#B81E4C] text-paper text-xs font-sans font-semibold uppercase tracking-wider flex items-center gap-2 border border-gold-light/35 shadow-sm hover:brightness-110 active:scale-95 transition-all cursor-pointer"
                >
                <Heart className="w-3.5 h-3.5 fill-paper animate-pulse" />
                <span>Send Pucchi 🤍</span>

                {hearts.map((h) => (
                  <motion.span
                    key={h.id}
                    initial={{ opacity: 1, x: 0, y: 0, scale: 0.8 }}
                    animate={{ opacity: 0, x: h.x, y: h.y, scale: 1.5 }}
                    transition={{ duration: 1, ease: "easeOut" }}
                    className="absolute text-strawberry pointer-events-none text-base font-bold"
                  >
                  ♥
                  </motion.span>
                ))}
                </button>
              </Magnetic>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
