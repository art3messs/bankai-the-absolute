"use client";

import Link from "next/link";
import { Heart, ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-box-pink text-ink flex flex-col items-center justify-center p-6 text-center select-none">
      <div className="max-w-md w-full editorial-frame p-8 sm:p-12 rounded-[22px] flex flex-col items-center">
        <div className="w-14 h-14 rounded-full bg-strawberry/10 border border-gold/30 flex items-center justify-center text-strawberry mb-4">
          <Heart className="w-6 h-6 fill-strawberry" />
        </div>

        <span className="text-[10px] font-mono uppercase tracking-[0.26em] text-strawberry mb-2">
          Lost in Paradise • 404
        </span>

        <h1 className="font-serif text-3xl sm:text-4xl text-ink font-normal tracking-tight my-1 text-balance">
          Page Not Found
        </h1>

        <p className="font-hand text-2xl text-ink/80 mt-2 mb-6 leading-snug text-balance">
          Even if you wander off, every path in this universe leads back to you, Harleen.
        </p>

        <Link
          href="/"
          className="inline-flex items-center justify-center gap-2 px-7 py-3 min-h-[44px] rounded-full bg-gradient-to-r from-strawberry to-[#B81E4C] text-paper border border-gold-light/35 font-sans font-semibold text-xs uppercase tracking-[0.2em] shadow-sm hover:brightness-110 active:scale-95 transition-all cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Return To Your Celebration</span>
        </Link>
      </div>
    </div>
  );
}
