"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, Compass } from "lucide-react";
import { MEDIA_CATALOG, MediaItem } from "@/data/mediaCatalog";
import { CAPTIONS } from "@/data/captions";
import { EASE_EDITORIAL, VIEWPORT_EDITORIAL } from "@/lib/motion";
import { useDesktopScrollEffects } from "@/components/ui/ScrollChoreography";

const JOURNEY_IDS = [
  "pogo-baby-fur-smile",
  "harleen-red-feather-dress",
  "ethnic-dragonfly-tiara",
  "harleen-cafe-terracotta",
  "popaaa-duo-smile",
  "nails-almond-rings",
  "harleen-warm-hug",
] as const;

const CATEGORY_LABELS: Record<MediaItem["category"], string> = {
  "harleen 4 life": "Harleen 4 Life",
  "sick in ethnic": "Sick in Ethnic",
  "little pogo": "Little Pogo",
  "popaaa moments": "Popaaa Moments",
  "aesthick nails": "Aesthick Nails",
};

interface JourneyCardProps {
  item: MediaItem;
  idx: number;
  total: number;
  playlist: MediaItem[];
  isDesktopTrack: boolean;
  onSelectFrame: (item: MediaItem, playlist: MediaItem[]) => void;
}

function JourneyFrameCard({
  item,
  idx,
  total,
  playlist,
  isDesktopTrack,
  onSelectFrame,
}: JourneyCardProps) {
  const captionData = CAPTIONS[item.id];
  const captionText =
    captionData?.line && !captionData.line.startsWith("TODO:")
      ? captionData.line
      : item.caption;
  const previewSrc = item.poster || item.src;
  const objectPos = item.objectPosition || "50% 35%";
  const isLandscape = item.aspectRatio === "landscape";

  const widthClass = isDesktopTrack
    ? isLandscape
      ? "w-[340px] lg:w-[400px]"
      : "w-[228px] lg:w-[258px]"
    : "w-[74vw] max-w-[265px] shrink-0 snap-start";

  const aspectClass = isDesktopTrack
    ? isLandscape
      ? "aspect-[16/10]"
      : "aspect-[3/4]"
    : "aspect-[4/5]";

  const staggerOffset =
    isDesktopTrack && idx % 2 === 1 ? "md:translate-y-2.5" : isDesktopTrack ? "md:-translate-y-2" : "";

  return (
    <button
      type="button"
      onClick={() => onSelectFrame(item, playlist)}
      data-cursor="VIEW"
      data-cursor-image={previewSrc}
      data-cursor-aspect={item.aspectRatio || "portrait"}
      data-cursor-pos={objectPos}
      className={`group shrink-0 text-left rounded-[18px] bg-[#FFFDFD]/95 border border-gold-light/35 p-2.5 sm:p-3 shadow-[0_20px_48px_rgba(8,2,10,0.42)] hover:border-gold-light/80 transition-transform duration-300 hover:-translate-y-1.5 cursor-pointer outline-hidden focus-visible:ring-2 focus-visible:ring-gold-light flex flex-col justify-between ${widthClass} ${staggerOffset}`}
    >
      <div className={`relative w-full ${aspectClass} rounded-[12px] overflow-hidden bg-mauve/15 border border-gold/25`}>
        <Image
          src={previewSrc}
          alt={item.title}
          fill
          sizes={
            isDesktopTrack
              ? isLandscape
                ? "420px"
                : "270px"
              : "(max-width: 768px) 76vw, 280px"
          }
          style={{ objectPosition: objectPos }}
          className="object-cover group-hover:scale-[1.045] transition-transform duration-700 ease-out"
          loading="eager"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/35 via-transparent to-transparent opacity-60 group-hover:opacity-25 transition-opacity duration-300" />
        <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-full bg-ink/75 text-gold-light font-mono text-[9px] tracking-[0.18em]">
          {String(idx + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
        </span>
      </div>

      <div className="pt-2.5 px-1 flex flex-col gap-0.5">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-strawberry">
            {CATEGORY_LABELS[item.category]}
          </span>
          <span className="font-mono text-[10px] text-mauve group-hover:text-strawberry transition-colors" aria-hidden="true">
            ↗
          </span>
        </div>
        <h3 className="font-serif text-base sm:text-lg text-ink leading-snug line-clamp-1">
          {item.title}
        </h3>
        <p className="font-hand text-[18px] text-ink/80 leading-[1.15] line-clamp-2">
          {captionText}
        </p>
      </div>
    </button>
  );
}

interface RunwayViewProps {
  journeyItems: MediaItem[];
  onSelectFrame: (item: MediaItem, playlist: MediaItem[]) => void;
}

/**
 * Isolated component so `useScroll({ target: runwayRef })` binds only after desktop hydration mounts `runwayRef`.
 */
function DesktopPinnedRunway({ journeyItems, onSelectFrame }: RunwayViewProps) {
  const runwayRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [maxShift, setMaxShift] = useState(0);

  useEffect(() => {
    const viewportEl = viewportRef.current;
    const trackEl = trackRef.current;
    if (!viewportEl || !trackEl) return;

    const measure = () => {
      const shift = Math.max(0, trackEl.scrollWidth - viewportEl.clientWidth);
      setMaxShift(shift);
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(viewportEl);
    ro.observe(trackEl);
    window.addEventListener("resize", measure, { passive: true });
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  const { scrollYProgress } = useScroll({
    target: runwayRef,
    offset: ["start start", "end end"],
  });

  const trackX = useTransform(scrollYProgress, [0.06, 0.94], [0, -maxShift]);
  const progressScaleX = useTransform(scrollYProgress, [0, 1], [0.08, 1]);

  return (
    <div
      ref={runwayRef}
      aria-label="Horizontal photographic memory journey"
      className="relative w-full h-[225vh] mb-10 sm:mb-14"
    >
      <div
        data-cursor-theme="dark"
        className="sticky top-[72px] h-[calc(100vh-88px)] min-h-[500px] max-h-[680px] w-full rounded-[24px] border border-gold/35 shadow-[0_30px_76px_rgba(32,6,30,0.28)] overflow-hidden flex flex-col justify-between py-5 sm:py-6"
        style={{
          background:
            "radial-gradient(circle at 20% 18%, rgba(212,40,90,0.16) 0%, transparent 48%), linear-gradient(155deg, #2D0928 0%, #20061E 55%, #160314 100%)",
        }}
      >
        <div className="px-6 sm:px-8 flex items-end justify-between gap-4 border-b border-gold-light/18 pb-4">
          <div className="text-left">
            <div className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-[0.24em] text-gold-light/85 mb-1">
              <Compass className="w-3 h-3 text-gold-light" />
              <span>05.0 • Photographic Runway</span>
            </div>
            <h3 className="font-serif text-2xl sm:text-3xl text-paper font-normal leading-tight">
              A Journey Through Time
            </h3>
          </div>

          <div className="flex flex-col items-end gap-2 shrink-0">
            <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-box-pink/85 flex items-center gap-1.5">
              <span>Scroll to glide</span>
              <ArrowRight className="w-3 h-3" />
            </span>
            <div className="w-36 sm:w-48 h-[2px] rounded-full bg-gold-light/18 overflow-hidden">
              <motion.div
                style={{ scaleX: progressScaleX }}
                className="h-full origin-left bg-gradient-to-r from-box-pink via-gold-light to-gold"
              />
            </div>
          </div>
        </div>

        <div ref={viewportRef} className="relative flex-1 w-full overflow-hidden flex items-center py-3">
          <motion.div
            ref={trackRef}
            style={{ x: trackX }}
            className="flex items-center gap-6 lg:gap-8 px-6 sm:px-10"
          >
            {journeyItems.map((item, idx) => (
              <JourneyFrameCard
                key={item.id}
                item={item}
                idx={idx}
                total={journeyItems.length}
                playlist={journeyItems}
                isDesktopTrack
                onSelectFrame={onSelectFrame}
              />
            ))}
          </motion.div>
        </div>

        <div className="px-6 sm:px-8 pt-3 border-t border-gold-light/15 flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.2em] text-gold-light/70">
          <span>{journeyItems.length} Selected Keepsake Stills</span>
          <span>Select any frame to open fullscreen</span>
        </div>
      </div>
    </div>
  );
}

interface HorizontalMemoryJourneyProps {
  onSelectFrame: (item: MediaItem, playlist: MediaItem[]) => void;
}

export default function HorizontalMemoryJourney({
  onSelectFrame,
}: HorizontalMemoryJourneyProps) {
  const enablePinnedDesktop = useDesktopScrollEffects();

  const journeyItems = useMemo(
    () =>
      JOURNEY_IDS.map((id) => MEDIA_CATALOG.find((item) => item.id === id)).filter(
        (item): item is MediaItem => Boolean(item)
      ),
    []
  );

  if (enablePinnedDesktop) {
    return <DesktopPinnedRunway journeyItems={journeyItems} onSelectFrame={onSelectFrame} />;
  }

  return (
    <motion.div
      data-cursor-theme="dark"
      aria-label="Photographic memory journey"
      initial={{ opacity: 0.25, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={VIEWPORT_EDITORIAL}
      transition={{ duration: 0.65, ease: EASE_EDITORIAL }}
      className="w-full max-w-full min-w-0 mb-8 rounded-[22px] border border-gold/35 shadow-[0_24px_60px_rgba(32,6,30,0.24)] overflow-hidden py-5"
      style={{
        background:
          "radial-gradient(circle at 20% 18%, rgba(212,40,90,0.16) 0%, transparent 48%), linear-gradient(155deg, #2D0928 0%, #20061E 55%, #160314 100%)",
      }}
    >
      <div className="px-4 sm:px-6 flex items-end justify-between gap-3 border-b border-gold-light/18 pb-3.5 mb-4">
        <div className="text-left">
          <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-[0.2em] text-gold-light/85 mb-1">
            <Compass className="w-3 h-3 text-gold-light" />
            <span>05.0 • Memory Journey</span>
          </div>
          <h3 className="font-serif text-xl sm:text-2xl text-paper font-normal leading-tight">
            A Journey Through Time
          </h3>
        </div>
        <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-box-pink/85 shrink-0 flex items-center gap-1">
          <span>Swipe</span>
          <ArrowRight className="w-2.5 h-2.5" />
        </span>
      </div>

      <div className="flex overflow-x-auto snap-x snap-mandatory gap-3.5 px-4 pb-2 scroll-px-4 w-full">
        {journeyItems.map((item, idx) => (
          <JourneyFrameCard
            key={item.id}
            item={item}
            idx={idx}
            total={journeyItems.length}
            playlist={journeyItems}
            isDesktopTrack={false}
            onSelectFrame={onSelectFrame}
          />
        ))}
      </div>

      <div className="px-4 sm:px-6 pt-3 mt-2 border-t border-gold-light/15 flex items-center justify-between text-[9px] font-mono uppercase tracking-[0.18em] text-gold-light/70">
        <span>{journeyItems.length} Selected Keepsakes</span>
        <span>Tap any frame</span>
      </div>
    </motion.div>
  );
}
