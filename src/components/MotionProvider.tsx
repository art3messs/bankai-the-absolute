"use client";

import React from "react";
import { MotionConfig } from "framer-motion";
import CustomCursor from "@/components/CustomCursor";

export default function MotionProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <MotionConfig reducedMotion="user">
      <CustomCursor />
      {children}
    </MotionConfig>
  );
}
