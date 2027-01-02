"use client";

import { useEffect, useRef, type ReactNode } from "react";

import styles from "./CreatorOSLanding.module.css";

export default function SplineHeroWheelGuard({ children }: { children: ReactNode }) {
  const heroRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return;

    // Spline scenes can claim wheel/touch input for camera controls; page scroll must win here.
    const keepPageScroll = (event: WheelEvent | TouchEvent) => {
      event.stopPropagation();
    };

    hero.addEventListener("wheel", keepPageScroll, { capture: true, passive: true });
    hero.addEventListener("touchmove", keepPageScroll, { capture: true, passive: true });
    return () => {
      hero.removeEventListener("wheel", keepPageScroll, { capture: true });
      hero.removeEventListener("touchmove", keepPageScroll, { capture: true });
    };
  }, []);

  return (
    <section aria-label="WZRD.tech" className={styles.splineHero} id="top" ref={heroRef}>
      {children}
    </section>
  );
}
