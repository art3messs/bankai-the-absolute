"use client";

import React, { useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { MEDIA_CATALOG, MediaItem } from "@/data/mediaCatalog";
import { CAPTIONS } from "@/data/captions";
import { COPY } from "@/data/copy";
import { EASE_EDITORIAL } from "@/lib/motion";
import PhotoLightbox from "./PhotoLightbox";
import HorizontalMemoryJourney from "./HorizontalMemoryJourney";
import { Play, RotateCcw } from "lucide-react";
import { SectionMasthead } from "@/components/ui/TextReveal";
import Magnetic from "@/components/ui/Magnetic";

const getCategoryGridClass = (items: MediaItem[]): string => {
  const count = items.length;
  const hasLandscape = items.some((m) => m.aspectRatio === "landscape");
  if (count === 1) return "grid-cols-1 max-w-md mx-auto";
  if ((count === 3 || count === 6) && !hasLandscape) {
    return "grid-cols-2 md:grid-cols-3 lg:grid-cols-3";
  }
  if (count === 6 && hasLandscape) {
    return "grid-cols-2 md:grid-cols-12";
  }
  return "grid-cols-2 md:grid-cols-4";
};

const isMobileFeatureCard = (item: MediaItem, idx: number, items: MediaItem[]): boolean => {
  const count = items.length;
  const hasLandscape = items.some((m) => m.aspectRatio === "landscape");
  const isLandscape = item.aspectRatio === "landscape";
  if (isLandscape || idx !== count - 1) return false;
  return (count === 6 && hasLandscape) || (count === 3 && !hasLandscape);
};

const getCardSpanClass = (item: MediaItem, idx: number, items: MediaItem[]): string => {
  const count = items.length;
  const hasLandscape = items.some((m) => m.aspectRatio === "landscape");
  const isLandscape = item.aspectRatio === "landscape";

  if (count === 6 && hasLandscape) {
    if (isLandscape) return "col-span-2 md:col-span-6";
    const landscapeIdx = items.findIndex((m) => m.aspectRatio === "landscape");
    const rowGroupStart = Math.floor(landscapeIdx / 3) * 3;
    const isPairedWithLandscape =
      idx >= rowGroupStart && idx < rowGroupStart + 3 && idx !== landscapeIdx;
    if (isPairedWithLandscape) return "md:col-span-3";
    return idx === count - 1 ? "col-span-2 md:col-span-4" : "md:col-span-4";
  }

  if (count === 3 && !hasLandscape && idx === count - 1) {
    return "col-span-2 md:col-span-1";
  }

  return isLandscape ? "col-span-2" : "";
};

export default function ThemedGalleries() {
  const [selectedItem, setSelectedItem] = useState<MediaItem | null>(null);
  const [activePlaylist, setActivePlaylist] = useState<MediaItem[]>(MEDIA_CATALOG);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  const openLightbox = (item: MediaItem, list: MediaItem[]) => {
    setActivePlaylist(list);
    setSelectedItem(item);
  };

  const activeItemIndex = selectedItem
    ? activePlaylist.findIndex((i) => i.id === selectedItem.id)
    : -1;

  const handleLightboxNavigate = (newIndex: number) => {
    if (activePlaylist[newIndex]) {
      setSelectedItem(activePlaylist[newIndex]);
    }
  };

  const categories = [
    {
      key: "harleen 4 life" as const,
      index: "05.1",
      title: COPY.galleries.categories.harleen.title,
      quote: COPY.galleries.categories.harleen.quote,
      items: MEDIA_CATALOG.filter((m) => m.category === "harleen 4 life"),
    },
    {
      key: "sick in ethnic" as const,
      index: "05.2",
      title: COPY.galleries.categories.ethnic.title,
      quote: COPY.galleries.categories.ethnic.quote,
      items: MEDIA_CATALOG.filter((m) => m.category === "sick in ethnic"),
    },
    {
      key: "little pogo" as const,
      index: "05.3",
      title: COPY.galleries.categories.pogo.title,
      quote: COPY.galleries.categories.pogo.quote,
      items: MEDIA_CATALOG.filter((m) => m.category === "little pogo"),
    },
    {
      key: "popaaa moments" as const,
      index: "05.4",
      title: COPY.galleries.categories.popaaa.title,
      quote: COPY.galleries.categories.popaaa.quote,
      items: MEDIA_CATALOG.filter((m) => m.category === "popaaa moments"),
    },
    {
      key: "aesthick nails" as const,
      index: "05.5",
      title: COPY.galleries.categories.nails.title,
      quote: COPY.galleries.categories.nails.quote,
      items: MEDIA_CATALOG.filter((m) => m.category === "aesthick nails"),
    },
  ];

  const filterTabs = [
    { key: "all", label: "All Moments", count: MEDIA_CATALOG.length },
    ...categories.map((c) => ({
      key: c.key,
      label: c.title,
      count: c.items.length,
    })),
  ];

  const displayedCategories =
    selectedCategory === "all"
      ? categories
      : categories.filter((c) => c.key === selectedCategory);

  return (
    <section
      id="memories"
      className="relative max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-16 flex flex-col items-center"
    >
      <PhotoLightbox
        item={selectedItem}
        items={activePlaylist}
        currentIndex={activeItemIndex}
        onNavigate={handleLightboxNavigate}
        onClose={() => setSelectedItem(null)}
      />

      <SectionMasthead
        index="05"
        eyebrow="Visual Anthology"
        heading={COPY.galleries.heading}
        subtitle={COPY.galleries.subtitle}
        className="mb-6 sm:mb-8"
      />

      {/* Horizontal Memory Journey Runway (pinned on desktop, snap-scroll on mobile) */}
      <HorizontalMemoryJourney onSelectFrame={openLightbox} />

      {/* Category Filter Rail */}
      <div className="flex flex-wrap items-center justify-center gap-2 mb-7 sm:mb-10 max-w-5xl w-full">
        {filterTabs.map((tab) => {
          const isActive = selectedCategory === tab.key;
          return (
            <Magnetic key={tab.key} strength={0.18} maxOffset={4}>
              <button
                type="button"
                onClick={() => setSelectedCategory(tab.key)}
                className={`relative px-3.5 py-2 min-h-[40px] rounded-full text-xs font-sans whitespace-nowrap transition-colors cursor-pointer flex items-center gap-1.5 border ${
                  isActive
                    ? "text-paper font-semibold border-gold-light/40 shadow-sm"
                    : "bg-paper/92 text-ink/80 border-gold/30 hover:border-strawberry/50"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="galleryActivePill"
                    transition={{ type: "spring", stiffness: 360, damping: 28 }}
                    className="absolute inset-0 rounded-full bg-gradient-to-r from-strawberry to-[#B81E4C] -z-10"
                  />
                )}
                <span>{tab.label}</span>
                <span
                  className={`font-mono text-[10px] px-1.5 py-0.5 rounded-full ${
                    isActive ? "bg-paper/20 text-paper" : "bg-mauve/12 text-mauve"
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            </Magnetic>
          );
        })}

        {selectedCategory !== "all" && (
          <button
            type="button"
            onClick={() => setSelectedCategory("all")}
            className="px-3.5 py-2 min-h-[40px] rounded-full text-xs font-sans text-strawberry bg-paper/95 border border-strawberry/35 hover:bg-strawberry/5 flex items-center gap-1 cursor-pointer transition-colors"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Reset</span>
          </button>
        )}
      </div>

      {/* Editorial Asymmetric Galleries */}
      <div className="w-full space-y-8 sm:space-y-14">
        {displayedCategories.map((cat) => (
          <div key={cat.key} className="w-full">
            <div className="mb-4 sm:mb-5 text-left flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2 border-b border-gold/30 pb-3">
              <div>
                <div className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-[0.22em] text-strawberry mb-1">
                  <span>{cat.index}</span>
                  <span className="w-4 h-[1px] bg-gold/60" aria-hidden="true" />
                  <span className="text-mauve">{cat.items.length} Keepsakes</span>
                </div>
                <h3 className="font-serif text-2xl sm:text-3xl text-ink font-normal text-balance">
                  {cat.title}
                </h3>
                <p className="font-hand text-[22px] sm:text-2xl text-ink/85 leading-[1.2] mt-1 text-balance">
                  {cat.quote}
                </p>
              </div>
              <span className="font-mono text-[10px] text-mauve uppercase tracking-[0.2em]">
                <span className="sm:hidden">Tap any frame to view</span>
                <span className="hidden sm:inline">Select any frame to expand</span>
              </span>
            </div>

            <div className={`grid gap-3 sm:gap-5 items-stretch ${getCategoryGridClass(cat.items)}`}>
              {cat.items.map((item, idx) => {
                const captionData = CAPTIONS[item.id];
                const isLandscape = item.aspectRatio === "landscape";
                const aspectClass = isLandscape
                  ? "aspect-[16/10]"
                  : item.aspectRatio === "square"
                  ? "aspect-square"
                  : "aspect-[3/4]";
                const featureMobile = isMobileFeatureCard(item, idx, cat.items);
                const spanClass = getCardSpanClass(item, idx, cat.items);
                const previewSrc = item.poster || item.src;
                const objectPos = item.objectPosition || "50% 35%";
                const captionText =
                  captionData?.line && !captionData.line.startsWith("TODO:")
                    ? captionData.line
                    : item.caption;

                return (
                  <motion.button
                    type="button"
                    key={item.id}
                    initial={{ y: 12, scale: 0.985 }}
                    whileInView={{ y: 0, scale: 1 }}
                    viewport={{ once: true, amount: "some" }}
                    transition={{
                      duration: 0.52,
                      delay: (idx % 4) * 0.04,
                      ease: EASE_EDITORIAL,
                    }}
                    onClick={() => openLightbox(item, cat.items)}
                    data-cursor="VIEW"
                    data-cursor-image={previewSrc}
                    data-cursor-aspect={item.aspectRatio || "portrait"}
                    data-cursor-pos={objectPos}
                    className={`group editorial-frame h-full p-2 sm:p-2.5 rounded-[16px] transition-all duration-300 hover:border-strawberry/45 hover:-translate-y-1 cursor-pointer flex text-left ${
                      featureMobile
                        ? "flex-row items-center gap-3.5 md:flex-col md:items-stretch md:justify-between md:gap-0"
                        : "flex-col justify-between"
                    } ${spanClass}`}
                  >
                    <div
                      className={`relative ${aspectClass} shrink-0 rounded-[10px] overflow-hidden bg-mauve/10 border border-gold/20 ${
                        featureMobile ? "w-[42%] max-w-[156px] md:w-full md:max-w-none" : "w-full"
                      }`}
                    >
                      <Image
                        src={previewSrc}
                        alt={item.title}
                        fill
                        sizes={
                          isLandscape
                            ? "(max-width: 768px) 100vw, 50vw"
                            : "(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
                        }
                        style={{ objectPosition: objectPos }}
                        className="object-cover group-hover:scale-[1.045] transition-transform duration-700 ease-out"
                        loading="lazy"
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out bg-gradient-to-r from-transparent via-white/22 to-transparent -skew-x-12"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-ink/35 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />

                      <span className="absolute top-2 left-2 px-1.5 py-0.5 rounded bg-ink/75 text-paper font-mono text-[9px] tracking-widest opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                        {String(idx + 1).padStart(2, "0")}
                      </span>

                      {item.type === "video" && (
                        <div className="absolute bottom-2 right-2 px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full bg-paper/95 border border-gold/40 text-strawberry shadow-sm flex items-center gap-1">
                          <Play className="w-2.5 h-2.5 sm:w-3 sm:h-3 fill-strawberry" />
                          <span className="text-[9px] sm:text-[10px] font-sans font-semibold uppercase tracking-wider">
                            Play
                          </span>
                        </div>
                      )}
                    </div>

                    <div
                      className={
                        featureMobile
                          ? "flex-1 min-w-0 pr-1 md:pr-0 md:mt-2.5 md:px-1 md:w-full flex flex-col justify-center gap-1"
                          : "mt-2 sm:mt-2.5 px-1 w-full flex items-baseline justify-between gap-2"
                      }
                    >
                      {featureMobile && (
                        <>
                          <span className="md:hidden font-mono text-[9px] uppercase tracking-[0.2em] text-strawberry">
                            Frame {String(idx + 1).padStart(2, "0")} • {item.type === "video" ? "Reel" : "Still"}
                          </span>
                          <span className="md:hidden font-serif text-base text-ink leading-snug">
                            {item.title}
                          </span>
                        </>
                      )}
                      <p className="font-hand text-[19px] sm:text-[21px] text-ink/85 leading-[1.18] sm:leading-snug sm:line-clamp-2 group-hover:text-ink transition-colors">
                        {captionText}
                      </p>
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
