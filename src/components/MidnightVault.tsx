"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Lock, Unlock, Key, HelpCircle, Video } from "lucide-react";
import confetti from "canvas-confetti";
import { COPY } from "@/data/copy";
import { EASE_EDITORIAL, VIEWPORT_EDITORIAL } from "@/lib/motion";
import { SectionMasthead } from "@/components/ui/TextReveal";
import Magnetic from "@/components/ui/Magnetic";

export default function MidnightVault() {
  const [inputAnswer, setInputAnswer] = useState("");
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [shakeCount, setShakeCount] = useState(0);

  useEffect(() => {
    fetch("/api/auth/recipient")
      .then((res) => (res.ok ? res.json() : { authenticated: false }))
      .then((data) => {
        if (data.authenticated) {
          setIsUnlocked(true);
          window.dispatchEvent(new CustomEvent("harleen:vault-unlocked"));
        }
      })
      .catch(() => {});
  }, []);

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanInput = inputAnswer.trim();
    if (!cleanInput || isSubmitting) return;

    setIsSubmitting(true);
    setErrorMsg("");

    try {
      const res = await fetch("/api/auth/recipient", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: cleanInput }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        if (res.status === 429) {
          throw new Error("Too many attempts. Please wait a few moments.");
        }
        throw new Error(
          data.error || "That's not the special word... Tap the hint below if you need a reminder!"
        );
      }

      setIsUnlocked(true);
      setErrorMsg("");
      window.dispatchEvent(new CustomEvent("harleen:vault-unlocked"));

      confetti({
        particleCount: 95,
        spread: 95,
        origin: { y: 0.6 },
        colors: ["#D4285A", "#C89B3C", "#F6E5B6", "#FFF9FA", "#F4B9C9"],
      });
    } catch (err) {
      setShakeCount((c) => c + 1);
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Verification could not be completed. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="vault" className="relative max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-16 flex flex-col items-center text-center">
      <SectionMasthead
        index="07"
        eyebrow="Restricted Keep"
        heading={COPY.vault.heading}
        subtitle={COPY.vault.subtitle}
      />

      {/* Velvet Locket Keepsake Vault */}
      <motion.div
        initial={{ opacity: 0.2, y: 24, scale: 0.975 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={VIEWPORT_EDITORIAL}
        transition={{ duration: 0.74, ease: EASE_EDITORIAL }}
        className="relative w-full max-w-2xl mt-7 p-5 sm:p-10 rounded-[22px] editorial-frame overflow-hidden"
      >
        {/* Corner Filigree Framing */}
        <div className="pointer-events-none absolute top-2.5 left-2.5 w-4 h-4 sm:w-5 sm:h-5 border-t-2 border-l-2 border-[#9D731F]/70 rounded-tl-[10px]" />
        <div className="pointer-events-none absolute bottom-2.5 right-2.5 w-4 h-4 sm:w-5 sm:h-5 border-b-2 border-r-2 border-[#9D731F]/70 rounded-br-[10px]" />

        <div className="flex flex-col items-center mb-6">
          <motion.div
            initial={{ scale: 0.86, opacity: 0.5 }}
            whileInView={{ scale: 1, opacity: 1 }}
            viewport={VIEWPORT_EDITORIAL}
            transition={{ duration: 0.6, delay: 0.1, ease: EASE_EDITORIAL }}
            className="relative w-16 h-16 rounded-full bg-gradient-to-tr from-strawberry/15 via-gold-light/40 to-strawberry/10 border border-gold/45 text-strawberry flex items-center justify-center mb-4 shadow-sm"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -inset-1.5 rounded-full border border-dashed border-gold/45"
            />
            {isUnlocked ? <Unlock className="w-6 h-6" /> : <Lock className="w-6 h-6" />}
          </motion.div>

          <p className="font-serif text-xl sm:text-2xl text-ink font-normal max-w-md">
            {COPY.vault.question}
          </p>
        </div>

        <AnimatePresence mode="wait">
          {!isUnlocked ? (
            <motion.form
              key="locked-form"
              onSubmit={handleUnlock}
              initial={{ opacity: 0 }}
              animate={{
                opacity: 1,
                x: shakeCount > 0 ? [0, -7, 7, -5, 5, 0] : 0,
              }}
              transition={{ duration: 0.35 }}
              exit={{ opacity: 0 }}
              className="w-full max-w-md mx-auto"
            >
              <div className="relative mb-4">
                <input
                  type="text"
                  value={inputAnswer}
                  onChange={(e) => {
                    setInputAnswer(e.target.value);
                    if (errorMsg) setErrorMsg("");
                  }}
                  placeholder="Enter our secret word..."
                  aria-label="Secret keepsake passcode"
                  disabled={isSubmitting}
                  className="w-full px-5 py-3 rounded-full bg-paper border border-gold/40 focus:border-strawberry focus:ring-2 focus:ring-strawberry/20 outline-none text-ink text-sm font-sans transition-all shadow-inner text-center"
                />
              </div>

              {errorMsg && (
                <p role="alert" className="text-xs text-strawberry mb-4 font-sans font-medium">
                  {errorMsg}
                </p>
              )}

              <Magnetic strength={0.22} maxOffset={6} className="w-full">
                <button
                  type="submit"
                  disabled={!inputAnswer.trim() || isSubmitting}
                  className="w-full py-3 min-h-[44px] rounded-full bg-gradient-to-r from-strawberry to-[#B81E4C] text-paper border border-gold-light/30 font-sans font-semibold text-xs uppercase tracking-widest shadow-md hover:brightness-110 disabled:opacity-50 transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Key className="w-4 h-4" />
                  <span>{isSubmitting ? "Verifying..." : COPY.vault.submitButton}</span>
                </button>
              </Magnetic>

              <div className="mt-3 text-center">
                <button
                  type="button"
                  onClick={() => setShowHint(!showHint)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] text-xs text-mauve hover:text-ink font-sans transition-colors cursor-pointer"
                >
                  <HelpCircle className="w-3.5 h-3.5 text-strawberry" />
                  <span>{showHint ? COPY.vault.hideHintButton : COPY.vault.hintButton}</span>
                </button>

                {showHint && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    className="mt-3 p-3.5 rounded-xl bg-paper border border-gold/30 text-xs text-ink/80 font-sans max-w-sm mx-auto shadow-xs"
                  >
                    💡 {COPY.vault.hint}
                  </motion.div>
                )}
              </div>
            </motion.form>
          ) : (
            <motion.div
              key="unlocked-content"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.45 }}
              className="flex flex-col items-center text-center max-w-lg mx-auto"
            >
              <span className="px-3 py-1 rounded-full bg-gold-light/35 border border-gold/40 text-xs font-sans font-semibold text-strawberry uppercase tracking-wider mb-3">
                {COPY.vault.revealedTag}
              </span>

              <p className="font-serif text-lg sm:text-xl text-ink leading-relaxed font-normal">
                {COPY.vault.secretMessage}
              </p>

              {/* Cinema Matte Special Video Keepsake */}
              <div className="mt-6 p-4 rounded-2xl bg-gradient-to-b from-paper to-[#FFF1F5] border border-gold/35 w-full shadow-inner">
                <div className="flex items-center justify-center gap-2 text-xs font-sans font-semibold uppercase tracking-wider text-strawberry mb-3">
                  <Video className="w-4 h-4" />
                  <span>{COPY.vault.videoTitle}</span>
                </div>

                <div
                  data-cursor-theme="dark"
                  className="relative aspect-video max-w-md mx-auto rounded-xl overflow-hidden shadow-md border border-gold/30 bg-stone-950"
                >
                  <video
                    controls
                    autoPlay
                    loop
                    playsInline
                    onPlay={() => {
                      if (typeof window !== "undefined") {
                        window.dispatchEvent(new CustomEvent("harleen:pause-music"));
                      }
                    }}
                    poster="/media/vid-videocall-whisper-poster.jpg"
                    src="/media/vid-videocall-whisper.mp4"
                    className="w-full h-full object-cover"
                  />
                </div>

                <p className="font-hand text-2xl text-mauve mt-3">
                  &ldquo;{COPY.vault.videoQuote}&rdquo;
                </p>
              </div>

              <div className="w-24 editorial-rule my-6 mx-auto" />

              <span className="font-hand text-3xl sm:text-4xl text-foil block">
                {COPY.vault.signoff}
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </section>
  );
}
