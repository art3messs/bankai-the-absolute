"use client";

import { useEffect, useRef } from "react";
import type React from "react";
import confetti from "canvas-confetti";

const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled]):not([type='hidden'])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  "[tabindex]:not([tabindex='-1'])",
].join(",");

interface UseDialogAccessibilityOptions {
  isOpen: boolean;
  onClose?: () => void;
  dialogRef: React.RefObject<HTMLElement | null>;
  initialFocusRef?: React.RefObject<HTMLElement | null>;
  returnFocusRef?: React.RefObject<HTMLElement | null>;
  restoreFocus?: boolean | (() => boolean);
  lockScroll?: boolean;
  resetConfetti?: boolean;
  onKeyDownExtra?: (e: KeyboardEvent) => void;
}

function getFocusableElements(container: HTMLElement): HTMLElement[] {
  const nodes = Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR));
  return nodes.filter(
    (el) =>
      !el.hasAttribute("disabled") &&
      el.getAttribute("aria-disabled") !== "true" &&
      el.getClientRects().length > 0
  );
}

let activeScrollLockCount = 0;
let savedBodyOverflow = "";
let savedHtmlOverflow = "";

function acquireScrollLock() {
  if (typeof document === "undefined") return;
  if (activeScrollLockCount === 0) {
    savedBodyOverflow = document.body.style.overflow;
    savedHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
  }
  activeScrollLockCount += 1;
}

function releaseScrollLock() {
  if (typeof document === "undefined" || activeScrollLockCount === 0) return;
  activeScrollLockCount -= 1;
  if (activeScrollLockCount === 0) {
    document.body.style.overflow = savedBodyOverflow;
    document.documentElement.style.overflow = savedHtmlOverflow;
    savedBodyOverflow = "";
    savedHtmlOverflow = "";
  }
}

/**
 * Unified accessibility lifecycle for fullscreen dialogs and modals:
 * - Captures invoking opener element (or explicit returnFocusRef)
 * - Ref-counts and restores both body and documentElement overflow cleanly
 * - Moves focus cleanly inside the dialog on open
 * - Traps Tab / Shift+Tab within visible focusable dialog elements
 * - Closes via Escape & restores focus to opener on close
 */
export function useDialogAccessibility({
  isOpen,
  onClose,
  dialogRef,
  initialFocusRef,
  returnFocusRef,
  restoreFocus = true,
  lockScroll = true,
  resetConfetti = true,
  onKeyDownExtra,
}: UseDialogAccessibilityOptions) {
  const onCloseRef = useRef(onClose);
  const restoreFocusRef = useRef(restoreFocus);
  const onKeyDownExtraRef = useRef(onKeyDownExtra);
  const initialFocusRefHolder = useRef(initialFocusRef);
  const returnFocusRefHolder = useRef(returnFocusRef);

  useEffect(() => {
    onCloseRef.current = onClose;
    restoreFocusRef.current = restoreFocus;
    onKeyDownExtraRef.current = onKeyDownExtra;
    initialFocusRefHolder.current = initialFocusRef;
    returnFocusRefHolder.current = returnFocusRef;
  });

  useEffect(() => {
    if (!isOpen) return;

    const explicitReturn = returnFocusRefHolder.current?.current;
    const activeBeforeOpen =
      document.activeElement instanceof HTMLElement &&
      document.activeElement !== document.body
        ? document.activeElement
        : null;
    const openerEl = explicitReturn || activeBeforeOpen;

    if (resetConfetti) {
      try {
        confetti.reset();
      } catch {}
    }

    if (lockScroll) {
      acquireScrollLock();
    }

    const focusTimer = window.setTimeout(() => {
      const dialogEl = dialogRef.current;
      const targetEl =
        initialFocusRefHolder.current?.current ||
        (dialogEl ? getFocusableElements(dialogEl)[0] : null) ||
        dialogEl;
      targetEl?.focus({ preventScroll: true });
    }, 30);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && onCloseRef.current) {
        e.preventDefault();
        onCloseRef.current();
        return;
      }

      if (e.key === "Tab" && dialogRef.current) {
        const focusables = getFocusableElements(dialogRef.current);
        if (focusables.length === 0) {
          e.preventDefault();
          dialogRef.current.focus({ preventScroll: true });
          return;
        }
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement;
        const isInside = active instanceof HTMLElement && dialogRef.current.contains(active);

        if (e.shiftKey) {
          if (!isInside || active === first || active === dialogRef.current) {
            e.preventDefault();
            last.focus({ preventScroll: true });
          }
        } else if (!isInside || active === last) {
          e.preventDefault();
          first.focus({ preventScroll: true });
        }
        return;
      }

      onKeyDownExtraRef.current?.(e);
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.clearTimeout(focusTimer);
      if (lockScroll) {
        releaseScrollLock();
      }
      window.removeEventListener("keydown", handleKeyDown);

      const shouldRestore =
        typeof restoreFocusRef.current === "function"
          ? restoreFocusRef.current()
          : restoreFocusRef.current;

      if (shouldRestore && openerEl && openerEl.isConnected) {
        openerEl.focus({ preventScroll: true });
      }
    };
  }, [isOpen, dialogRef, lockScroll, resetConfetti]);
}
