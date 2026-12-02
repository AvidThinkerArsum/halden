"use client";

import { MotionConfig } from "framer-motion";

/**
 * The CSS reduced-motion rule can't reach animations framer-motion drives from JS (the price bars
 * growing, the rolling title, the callout leaders). "user" makes every motion component skip
 * transform and layout animation when the visitor asks for less motion; opacity fades stay.
 */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
