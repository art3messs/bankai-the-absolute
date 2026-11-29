"use client";

import React from "react";
import { motion } from "framer-motion";
import { EASE_EDITORIAL, VIEWPORT_ONCE } from "@/lib/motion";

interface TextRevealProps {
  text: string;
  as?: "h1" | "h2" | "h3" | "p" | "span";
  className?: string;
  tokenClassName?: string;
  mode?: "words" | "chars" | "line";
  delay?: number;
  immediate?: boolean;
}

/**
 * Masked Kinetic Typography Reveal
 * Splits text cleanly by word or character inside an overflow-clipped track,
 * lifting ink cleanly into frame with editorial deceleration.
 */
export default function TextReveal({
  text,
  as = "h2",
  className = "",
  tokenClassName = "",
  mode = "words",
  delay = 0,
  immediate = false,
}: TextRevealProps) {
  const tokens =
    mode === "chars"
      ? Array.from(text)
      : mode === "line"
      ? [text]
      : text.split(/(\s+)/);

  const container = (
    <motion.span
      initial="hidden"
      {...(immediate
        ? { animate: "visible" }
        : { whileInView: "visible", viewport: { once: true, amount: "some" } })}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: mode === "chars" ? 0.025 : 0.045,
            delayChildren: delay,
          },
        },
      }}
      className="inline-block"
      aria-label={text}
    >
      {tokens.map((token, idx) => {
        if (token.trim() === "") {
          return (
            <span key={idx} aria-hidden="true">
              {token === " " ? "\u00A0" : token}
            </span>
          );
        }

        return (
          <span
            key={idx}
            aria-hidden="true"
            className="inline-block overflow-hidden align-bottom pb-[0.12em] -mb-[0.12em]"
          >
            <motion.span
              variants={{
                hidden: { y: "108%" },
                visible: {
                  y: "0%",
                  transition: {
                    duration: mode === "chars" ? 0.52 : 0.62,
                    ease: EASE_EDITORIAL,
                  },
                },
              }}
              className={`inline-block ${tokenClassName}`}
            >
              {token}
            </motion.span>
          </span>
        );
      })}
    </motion.span>
  );

  if (as === "h1") return <h1 className={className}>{container}</h1>;
  if (as === "h3") return <h3 className={className}>{container}</h3>;
  if (as === "p") return <p className={className}>{container}</p>;
  if (as === "span") return <span className={className}>{container}</span>;
  return <h2 className={className}>{container}</h2>;
}

interface SectionHeadingProps {
  index: string;
  eyebrow?: string;
  heading: string;
  subtitle?: string;
  align?: "center" | "left";
  headingAs?: "h1" | "h2";
  className?: string;
}

/**
 * Editorial Section Masthead
 * Establishes crisp MONOGRID-inspired index numbering paired with romantic display typography.
 */
export function SectionMasthead({
  index,
  eyebrow,
  heading,
  subtitle,
  align = "center",
  headingAs = "h2",
  className = "",
}: SectionHeadingProps) {
  const isLeft = align === "left";

  return (
    <div
      className={`flex flex-col ${
        isLeft ? "items-start text-left" : "items-center text-center"
      } ${className}`}
    >
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: "some" }}
        transition={{ duration: 0.5, ease: EASE_EDITORIAL }}
        className={`flex items-center gap-3 text-[11px] font-sans uppercase tracking-[0.26em] text-mauve font-semibold mb-3 ${
          isLeft ? "" : "justify-center"
        }`}
      >
        <span className="font-mono text-strawberry">{index}</span>
        {eyebrow && (
          <>
            <motion.span
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true, amount: "some" }}
              transition={{ duration: 0.6, delay: 0.08, ease: EASE_EDITORIAL }}
              className="w-6 h-[1px] bg-gold/55 origin-left"
              aria-hidden="true"
            />
            <span>{eyebrow}</span>
          </>
        )}
      </motion.div>

      <TextReveal
        text={heading}
        as={headingAs}
        mode="words"
        className="font-serif text-3xl sm:text-5xl text-ink font-normal tracking-tight leading-[1.08] text-balance"
      />

      {subtitle && (
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={VIEWPORT_ONCE}
          transition={{ duration: 0.6, delay: 0.14, ease: EASE_EDITORIAL }}
          className={`font-hand text-2xl sm:text-3xl text-ink/80 mt-2 leading-snug text-balance ${
            isLeft ? "max-w-xl" : "max-w-xl mx-auto"
          }`}
        >
          {subtitle}
        </motion.p>
      )}
    </div>
  );
}
