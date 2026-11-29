"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";
import {
  EASE_EDITORIAL,
  SPRING_CURSOR,
  SPRING_CURSOR_PREVIEW,
} from "@/lib/motion";

type PreviewAspect = "portrait" | "landscape" | "square";
type CursorMode = "default" | "drag";

interface CursorContextState {
  label: string | null;
  image: string | null;
  imageAspect: PreviewAspect;
  imagePosition: string;
  mode: CursorMode;
  darkSurface: boolean;
  interactive: boolean;
  suppress: boolean;
}

const DEFAULT_CURSOR_STATE: CursorContextState = {
  label: null,
  image: null,
  imageAspect: "portrait",
  imagePosition: "50% 40%",
  mode: "default",
  darkSurface: false,
  interactive: false,
  suppress: false,
};

const PREVIEW_DIMS: Record<PreviewAspect, { width: number; height: number }> = {
  landscape: { width: 152, height: 98 },
  square: { width: 120, height: 120 },
  portrait: { width: 114, height: 148 },
};

function parsePreviewAspect(raw?: string): PreviewAspect {
  if (raw === "landscape" || raw === "square") return raw;
  return "portrait";
}

function isDisabledElement(el: Element): boolean {
  return Boolean(el.closest(":disabled, [aria-disabled='true']"));
}

function resolveCursorContext(target: EventTarget | null): CursorContextState {
  if (!(target instanceof Element)) return DEFAULT_CURSOR_STATE;

  const darkSurface = Boolean(target.closest("[data-cursor-theme='dark']"));

  // Preserve native controls cleanly on text fields & native <video controls> bars
  if (
    target.closest(
      "input:not([type='range']), textarea, select, [contenteditable='true'], video[controls]"
    )
  ) {
    return { ...DEFAULT_CURSOR_STATE, darkSurface, suppress: true };
  }

  if (isDisabledElement(target)) {
    return { ...DEFAULT_CURSOR_STATE, darkSurface };
  }

  const cursorEl = target.closest<HTMLElement>(
    "[data-cursor], [data-cursor-image], [data-cursor-mode]"
  );
  const explicitLabel = cursorEl?.dataset.cursor?.trim() || null;
  const explicitImage = cursorEl?.dataset.cursorImage?.trim() || null;
  const explicitMode: CursorMode =
    cursorEl?.dataset.cursorMode === "drag" ? "drag" : "default";
  const imageAspect = parsePreviewAspect(cursorEl?.dataset.cursorAspect);
  const imagePosition = cursorEl?.dataset.cursorPos?.trim() || "50% 40%";

  if (explicitLabel || explicitImage || explicitMode === "drag") {
    return {
      label: explicitLabel,
      image: explicitImage,
      imageAspect,
      imagePosition,
      mode: explicitMode,
      darkSurface,
      interactive: true,
      suppress: false,
    };
  }

  if (target.closest("input[type='range']")) {
    return {
      ...DEFAULT_CURSOR_STATE,
      mode: "drag",
      darkSurface,
      interactive: true,
    };
  }

  if (target.closest("a[href], button:not([disabled]), [role='button']")) {
    return {
      ...DEFAULT_CURSOR_STATE,
      darkSurface,
      interactive: true,
    };
  }

  const mediaEl = target.closest("video, audio");
  if (mediaEl) {
    return {
      ...DEFAULT_CURSOR_STATE,
      label: "PLAY",
      darkSurface,
      interactive: true,
    };
  }

  return { ...DEFAULT_CURSOR_STATE, darkSurface };
}

export default function CustomCursor() {
  const [enabled, setEnabled] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [isPressed, setIsPressed] = useState(false);
  const [context, setContext] = useState<CursorContextState>(DEFAULT_CURSOR_STATE);
  const [lastPreviewSrc, setLastPreviewSrc] = useState<string>("");

  const visibleRef = useRef(false);
  const contextRef = useRef<CursorContextState>(DEFAULT_CURSOR_STATE);

  // Continuous pointer coordinates live strictly in MotionValues (0 React renders per move)
  const coreX = useMotionValue(-120);
  const coreY = useMotionValue(-120);

  const ringX = useSpring(coreX, SPRING_CURSOR);
  const ringY = useSpring(coreY, SPRING_CURSOR);

  const rawPreviewX = useMotionValue(-120);
  const rawPreviewY = useMotionValue(-120);
  const previewX = useSpring(rawPreviewX, SPRING_CURSOR_PREVIEW);
  const previewY = useSpring(rawPreviewY, SPRING_CURSOR_PREVIEW);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const fineMq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reduceMq = window.matchMedia("(prefers-reduced-motion: reduce)");

    const syncCapability = () => {
      const canEnable = fineMq.matches && !reduceMq.matches;
      setEnabled(canEnable);
      if (!canEnable) {
        document.documentElement.classList.remove("custom-cursor-active");
        visibleRef.current = false;
        setIsVisible(false);
      }
    };

    const initTimer = setTimeout(syncCapability, 0);
    fineMq.addEventListener("change", syncCapability);
    reduceMq.addEventListener("change", syncCapability);

    return () => {
      clearTimeout(initTimer);
      fineMq.removeEventListener("change", syncCapability);
      reduceMq.removeEventListener("change", syncCapability);
      document.documentElement.classList.remove("custom-cursor-active");
    };
  }, []);

  useEffect(() => {
    if (!enabled) return;

    document.documentElement.classList.add("custom-cursor-active");

    const setPreviewTarget = (clientX: number, clientY: number) => {
      const dims = PREVIEW_DIMS[contextRef.current.imageAspect];
      const margin = 16;
      const horizontalClearance = 66; // Clears centered capsule pill half-width cleanly

      const fitsRight = clientX + horizontalClearance + dims.width + margin <= window.innerWidth;
      const preferredX = fitsRight
        ? clientX + horizontalClearance
        : clientX - dims.width - horizontalClearance;

      const maxX = Math.max(margin, window.innerWidth - dims.width - margin);
      const maxY = Math.max(margin, window.innerHeight - dims.height - margin);
      const clampedX = Math.max(margin, Math.min(maxX, preferredX));
      const clampedY = Math.max(margin, Math.min(maxY, clientY - Math.round(dims.height * 0.45)));

      rawPreviewX.set(clampedX);
      rawPreviewY.set(clampedY);
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType && e.pointerType !== "mouse" && e.pointerType !== "pen") {
        return;
      }

      coreX.set(e.clientX);
      coreY.set(e.clientY);
      setPreviewTarget(e.clientX, e.clientY);

      if (!visibleRef.current) {
        visibleRef.current = true;
        setIsVisible(true);
      }
    };

    const handlePointerOver = (e: PointerEvent) => {
      if (e.pointerType && e.pointerType !== "mouse" && e.pointerType !== "pen") {
        return;
      }
      const next = resolveCursorContext(e.target);
      const prev = contextRef.current;
      if (
        prev.label !== next.label ||
        prev.image !== next.image ||
        prev.imageAspect !== next.imageAspect ||
        prev.imagePosition !== next.imagePosition ||
        prev.mode !== next.mode ||
        prev.darkSurface !== next.darkSurface ||
        prev.interactive !== next.interactive ||
        prev.suppress !== next.suppress
      ) {
        contextRef.current = next;
        if (next.image) {
          setLastPreviewSrc(next.image);
        }
        setContext(next);
        setPreviewTarget(e.clientX, e.clientY);
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (e.pointerType && e.pointerType !== "mouse" && e.pointerType !== "pen") {
        return;
      }
      setIsPressed(true);
    };

    const handlePointerUp = () => {
      setIsPressed(false);
    };

    const handlePointerLeaveWindow = () => {
      visibleRef.current = false;
      setIsVisible(false);
      setIsPressed(false);
      contextRef.current = DEFAULT_CURSOR_STATE;
      setContext(DEFAULT_CURSOR_STATE);
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    document.addEventListener("pointerover", handlePointerOver, { passive: true });
    window.addEventListener("pointerdown", handlePointerDown, { passive: true });
    window.addEventListener("pointerup", handlePointerUp, { passive: true });
    document.documentElement.addEventListener("mouseleave", handlePointerLeaveWindow);
    window.addEventListener("blur", handlePointerLeaveWindow);

    return () => {
      document.documentElement.classList.remove("custom-cursor-active");
      window.removeEventListener("pointermove", handlePointerMove);
      document.removeEventListener("pointerover", handlePointerOver);
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("pointerup", handlePointerUp);
      document.documentElement.removeEventListener("mouseleave", handlePointerLeaveWindow);
      window.removeEventListener("blur", handlePointerLeaveWindow);
    };
  }, [enabled, coreX, coreY, rawPreviewX, rawPreviewY]);

  if (!enabled) return null;

  const activeVisible = isVisible && !context.suppress;
  const hasLabel = Boolean(context.label);
  const isDragMode = context.mode === "drag" && !hasLabel;
  const showPreview = activeVisible && Boolean(context.image);
  const activePreviewDims = PREVIEW_DIMS[context.imageAspect];
  const previewSrc = context.image || lastPreviewSrc;

  const pillThemeClass = context.darkSurface
    ? "bg-paper/95 text-ink border border-gold/60 shadow-[0_10px_28px_rgba(0,0,0,0.45)]"
    : "bg-ink/92 text-paper border border-gold-light/50 shadow-[0_8px_24px_rgba(43,21,36,0.28)]";

  const ringThemeClass = context.darkSurface
    ? context.interactive
      ? "border-[1.5px] border-gold-light/95 bg-gold-light/18 shadow-[0_0_16px_rgba(246,229,182,0.26)]"
      : "border border-gold-light/65 bg-white/5"
    : context.interactive
    ? "border-[1.5px] border-strawberry/80 bg-strawberry/12 shadow-[0_0_14px_rgba(212,40,90,0.16)]"
    : "border border-ink/40 bg-transparent";

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-[9999] overflow-hidden select-none"
    >
      {/* Persistent Floating Image Preview (smooth spring motion, no DOM remounts) */}
      <motion.div
        initial={false}
        animate={{
          opacity: showPreview ? 1 : 0,
          scale: showPreview ? (isPressed ? 0.96 : 1) : 0.9,
        }}
        transition={{ duration: 0.2, ease: EASE_EDITORIAL }}
        style={{
          x: previewX,
          y: previewY,
          width: activePreviewDims.width,
          height: activePreviewDims.height,
        }}
        className={`fixed top-0 left-0 rounded-xl overflow-hidden border border-gold/65 bg-paper shadow-[0_24px_48px_rgba(43,21,36,0.34)] p-1 transition-[width,height] duration-200 ease-out ${
          showPreview ? "will-change-transform" : ""
        }`}
      >
        <div className="relative w-full h-full rounded-[9px] overflow-hidden bg-ink/10">
          {previewSrc && (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={previewSrc}
              alt=""
              style={{ objectPosition: context.imagePosition }}
              className="w-full h-full object-cover"
            />
          )}
        </div>
      </motion.div>

      {/* Transform-Only Trailing Ring / Drag Halo */}
      <motion.div
        style={{
          x: ringX,
          y: ringY,
          translateX: "-50%",
          translateY: "-50%",
        }}
        animate={{
          opacity: activeVisible && !hasLabel ? 1 : 0,
          scale: isPressed ? 0.85 : isDragMode ? 1.25 : context.interactive ? 1.48 : 1,
        }}
        transition={{
          scale: { duration: 0.18, ease: EASE_EDITORIAL },
          opacity: { duration: 0.14 },
        }}
        className={`fixed top-0 left-0 rounded-full flex items-center justify-between px-1.5 transition-[width,colors] duration-200 ${
          isDragMode ? "w-11 h-7" : "w-7 h-7"
        } ${activeVisible ? "will-change-transform" : ""} ${ringThemeClass}`}
      >
        {isDragMode && (
          <>
            <span className="text-[9px] font-mono leading-none text-strawberry font-bold">
              ‹
            </span>
            <span className="text-[9px] font-mono leading-none text-strawberry font-bold">
              ›
            </span>
          </>
        )}
      </motion.div>

      {/* Composited Contextual Action Capsule Pill */}
      <motion.div
        style={{
          x: ringX,
          y: ringY,
          translateX: "-50%",
          translateY: "-50%",
        }}
        animate={{
          opacity: activeVisible && hasLabel ? 1 : 0,
          scale: activeVisible && hasLabel ? (isPressed ? 0.92 : 1) : 0.82,
        }}
        transition={{
          scale: { duration: 0.16, ease: EASE_EDITORIAL },
          opacity: { duration: 0.14 },
        }}
        className={`fixed top-0 left-0 h-7 px-3.5 flex items-center justify-center rounded-full transition-colors duration-200 ${
          activeVisible && hasLabel ? "will-change-transform" : ""
        } ${pillThemeClass}`}
      >
        <span className="font-sans text-[10px] font-semibold uppercase tracking-[0.2em] whitespace-nowrap leading-none">
          {context.label || ""}
        </span>
      </motion.div>

      {/* Precise Central Dot Core */}
      <motion.div
        style={{
          x: coreX,
          y: coreY,
          translateX: "-50%",
          translateY: "-50%",
        }}
        animate={{
          opacity: activeVisible && !hasLabel ? 1 : 0,
          scale: isPressed ? 1.5 : isDragMode ? 0.85 : context.interactive ? 0.72 : 1,
        }}
        transition={{ duration: 0.15, ease: EASE_EDITORIAL }}
        className={`fixed top-0 left-0 w-1.5 h-1.5 rounded-full transition-colors duration-200 ${
          activeVisible ? "will-change-transform" : ""
        } ${
          context.darkSurface
            ? "bg-gold-light shadow-[0_0_8px_rgba(246,229,182,0.75)]"
            : "bg-strawberry shadow-[0_0_8px_rgba(212,40,90,0.45)]"
        }`}
      />
    </div>
  );
}
