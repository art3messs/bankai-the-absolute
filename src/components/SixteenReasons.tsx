"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Heart, Sparkles, Crown, Sun, Moon, Music, Star, Flower2, Shuffle } from "lucide-react";
import { COPY } from "@/data/copy";
import { EASE_EDITORIAL } from "@/lib/motion";
import { SectionMasthead } from "@/components/ui/TextReveal";
import Magnetic from "@/components/ui/Magnetic";

const CARD_MOTIFS = [Sparkles, Flower2, Sun, Heart, Crown, Moon, Star, Music];

export default function SixteenReasons() {
  const [flippedCards, setFlippedCards] = useState<number[]>([]);
  const [favorites, setFavorites] = useState<number[]>([]);
  const [filterFavorites, setFilterFavorites] = useState(false);
  const [cardOrder, setCardOrder] = useState<number[]>(() =>
    COPY.reasons.items.map((item) => item.id)
  );

  const reasonsList = COPY.reasons.items;
  const count = reasonsList.length;
  const headingText = `${count} reasons why you are my world`;
  const allRevealed = flippedCards.length === count;
  const unveilText = allRevealed ? `Turn all ${count} cards back` : `Unveil all ${count} cards`;

  useEffect(() => {
    try {
      if (typeof window !== "undefined") {
        const stored = localStorage.getItem("harleen_favorite_reasons");
        if (stored) {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed)) {
            setTimeout(() => setFavorites(parsed), 0);
          }
        }
      }
    } catch {}
  }, []);

  const toggleFavorite = (e: React.MouseEvent, id: number) => {
    e.stopPropagation();
    setFavorites((prev) => {
      const next = prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id];
      try {
        if (typeof window !== "undefined") {
          localStorage.setItem("harleen_favorite_reasons", JSON.stringify(next));
        }
      } catch {}
      return next;
    });
  };

  const toggleCard = (num: number) => {
    setFlippedCards((prev) =>
      prev.includes(num) ? prev.filter((n) => n !== num) : [...prev, num]
    );
  };

  const revealAll = () => {
    if (allRevealed) {
      setFlippedCards([]);
    } else {
      setFlippedCards(reasonsList.map((i) => i.id));
    }
  };

  const shuffleDeck = () => {
    setCardOrder((prev) => {
      const next = [...prev];
      for (let i = next.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [next[i], next[j]] = [next[j], next[i]];
      }
      return next;
    });
  };

  const orderedItems = cardOrder
    .map((id) => reasonsList.find((item) => item.id === id))
    .filter((item): item is (typeof reasonsList)[number] => Boolean(item));

  const visibleItems = filterFavorites
    ? orderedItems.filter((item) => favorites.includes(item.id))
    : orderedItems;

  return (
    <section id="reasons" className="relative max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-16 flex flex-col items-center text-center">
      <SectionMasthead
        index="04"
        eyebrow="Sixteen Truths"
        heading={headingText}
        subtitle={COPY.reasons.subtitle}
      />

      {/* Action & Filter Bar */}
      <div className="mt-5 sm:mt-6 mb-5 sm:mb-8 flex flex-wrap items-center justify-center gap-2.5">
        <Magnetic strength={0.22} maxOffset={6}>
          <button
            type="button"
            onClick={revealAll}
            className="px-5 py-2.5 min-h-[44px] rounded-full bg-gradient-to-r from-strawberry to-[#B81E4C] text-paper border border-gold-light/30 hover:brightness-110 text-xs font-sans font-semibold transition-all cursor-pointer shadow-sm"
          >
            {unveilText}
          </button>
        </Magnetic>

        <Magnetic strength={0.2} maxOffset={5}>
          <button
            type="button"
            onClick={shuffleDeck}
            className="px-4 py-2.5 min-h-[44px] rounded-full bg-paper text-ink border border-gold/30 hover:border-strawberry/50 text-xs font-sans font-medium flex items-center gap-1.5 transition-all cursor-pointer shadow-xs"
            title="Shuffle the cards"
          >
            <Shuffle className="w-3.5 h-3.5 text-strawberry" />
            <span>Shuffle</span>
          </button>
        </Magnetic>

        {favorites.length > 0 && (
          <button
            type="button"
            onClick={() => setFilterFavorites((f) => !f)}
            className={`px-4 py-2.5 min-h-[44px] rounded-full text-xs font-sans font-medium flex items-center gap-1.5 border transition-all cursor-pointer ${
              filterFavorites
                ? "bg-plum text-gold-light border-gold/50 shadow-sm"
                : "bg-paper text-ink border-gold/30 hover:border-strawberry/50"
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${filterFavorites ? "fill-gold-light text-gold-light" : "fill-strawberry text-strawberry"}`} />
            <span>{filterFavorites ? `Showing Favorites (${favorites.length})` : `Favorites (${favorites.length})`}</span>
          </button>
        )}

        <span className="text-xs font-sans text-mauve px-2">
          {allRevealed ? `✦ All ${count} reasons revealed 🤍` : `${flippedCards.length} of ${count} revealed`}
        </span>
      </div>

      {/* 2-col Mobile / 4-col Desktop Keepsake Deck */}
      <div className="w-full grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {visibleItems.map((item, idx) => {
          const isFlipped = flippedCards.includes(item.id);
          const isFavorited = favorites.includes(item.id);
          const MotifIcon = CARD_MOTIFS[idx % CARD_MOTIFS.length];

          return (
            <motion.div
              key={item.id}
              layout
              initial={{ y: 12, scale: 0.985 }}
              whileInView={{ y: 0, scale: 1 }}
              viewport={{ once: true, amount: "some" }}
              transition={{
                layout: { type: "spring", stiffness: 280, damping: 26 },
                y: { duration: 0.45, delay: (idx % 4) * 0.04, ease: EASE_EDITORIAL },
                scale: { duration: 0.45, delay: (idx % 4) * 0.04, ease: EASE_EDITORIAL },
              }}
              whileHover={{ y: -3 }}
              className="group relative h-44 sm:h-64 w-full text-left perspective-1000 select-none"
            >
              <motion.div
                data-reason-card={item.id}
                data-cursor-theme={isFlipped ? "dark" : undefined}
                animate={{ rotateY: isFlipped ? 180 : 0 }}
                transition={{ duration: 0.55, ease: EASE_EDITORIAL }}
                className="w-full h-full relative transform-3d rounded-[18px]"
              >
                {/* FRONT FACE: Cream Parchment & Gold Filigree */}
                <button
                  type="button"
                  onClick={() => toggleCard(item.id)}
                  aria-pressed={isFlipped}
                  aria-hidden={isFlipped}
                  tabIndex={isFlipped ? -1 : 0}
                  aria-label={`Reveal reason ${item.id}: ${item.title}`}
                  className={`absolute inset-0 w-full h-full text-left rounded-2xl bg-gradient-to-br from-[#FFFDFD] via-[#FFF6F8] to-[#FCEAF0] p-3.5 sm:p-5 flex flex-col justify-between border border-gold/35 shadow-[0_12px_30px_rgba(43,21,36,0.07)] backface-hidden overflow-hidden cursor-pointer outline-hidden focus-visible:ring-2 focus-visible:ring-strawberry ${
                    isFlipped ? "pointer-events-none" : ""
                  }`}
                  style={{ backfaceVisibility: "hidden" }}
                >
                  {/* Delicate Inner Double Frame */}
                  <div className="pointer-events-none absolute inset-1.5 sm:inset-2 rounded-xl border border-gold/20" />
                  {/* Foil Shimmer Sweep on Hover */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out bg-gradient-to-r from-transparent via-gold-light/30 to-transparent -skew-x-12"
                  />

                  <div className="relative z-10 flex items-center justify-between w-full">
                    <span className="font-serif text-xs sm:text-base font-bold text-foil">
                      N° {item.id < 10 ? `0${item.id}` : item.id}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {isFavorited && <Heart className="w-3.5 h-3.5 text-strawberry fill-strawberry" />}
                      <MotifIcon className="w-3.5 h-3.5 text-gold/80" />
                    </div>
                  </div>

                  <h3 className="relative z-10 font-serif text-sm sm:text-lg text-ink font-normal leading-snug">
                    {item.title}
                  </h3>

                  <span className="relative z-10 text-[10px] sm:text-[11px] font-sans text-mauve tracking-wide flex items-center gap-1">
                    <span className="text-gold">✦</span>
                    <span>{COPY.reasons.flipPrompt}</span>
                  </span>
                </button>

                {/* BACK FACE: Deep Velvet Plum & Gold Prose */}
                <div
                  data-cursor-theme="dark"
                  aria-hidden={!isFlipped}
                  className={`absolute inset-0 rounded-2xl bg-gradient-to-br from-[#3A0E34] via-[#2B0A28] to-[#1D051B] p-3.5 sm:p-5 flex flex-col justify-between border border-gold/55 shadow-[0_18px_40px_rgba(43,21,36,0.28)] backface-hidden overflow-hidden text-paper ${
                    !isFlipped ? "pointer-events-none" : ""
                  }`}
                  style={{
                    backfaceVisibility: "hidden",
                    transform: "rotateY(180deg)",
                  }}
                >
                  <button
                    type="button"
                    onClick={() => toggleCard(item.id)}
                    aria-pressed={isFlipped}
                    tabIndex={isFlipped ? 0 : -1}
                    aria-label={`Flip back reason ${item.id}: ${item.title}`}
                    className="absolute inset-0 w-full h-full rounded-2xl cursor-pointer outline-hidden focus-visible:ring-2 focus-visible:ring-gold-light z-10"
                  />
                  <div className="pointer-events-none absolute inset-2 rounded-xl border border-gold-light/20 z-10" />

                  <div className="pointer-events-none relative z-20 flex items-center justify-between">
                    <span className="text-[10px] font-sans text-gold-light font-semibold uppercase tracking-widest">
                      {item.id < 10 ? `0${item.id}` : item.id} • Truth
                    </span>
                    <button
                      type="button"
                      tabIndex={isFlipped ? 0 : -1}
                      onClick={(e) => toggleFavorite(e, item.id)}
                      className="pointer-events-auto w-11 h-11 min-w-[44px] min-h-[44px] -mr-2.5 -my-2.5 rounded-full hover:bg-white/10 text-paper/80 transition-colors cursor-pointer flex items-center justify-center outline-hidden focus-visible:ring-2 focus-visible:ring-gold-light"
                      title={isFavorited ? "Remove from favorites" : "Favorite this reason"}
                      aria-label={isFavorited ? "Remove favorite" : "Add to favorites"}
                    >
                      <Heart
                        className={`w-3.5 h-3.5 transition-colors ${
                          isFavorited
                            ? "text-box-pink fill-box-pink"
                            : "text-gold-light/70 hover:text-box-pink"
                        }`}
                      />
                    </button>
                  </div>

                  <p className="pointer-events-none relative z-20 font-sans text-xs sm:text-sm text-paper/95 leading-relaxed my-auto">
                    {item.body}
                  </p>

                  <span className="pointer-events-none relative z-20 text-[10px] font-sans text-gold-light/70 text-right">
                    {COPY.reasons.unflipPrompt}
                  </span>
                </div>
              </motion.div>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
