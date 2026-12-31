"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

import PortfolioIntroCanvas from "./PortfolioIntroCanvas";
import styles from "./portfolio.module.css";

const STORAGE_KEY = "wzrd-portfolio-intro-seen";

function shouldShowIntro() {
  if (typeof window === "undefined") return false;
  const params = new URLSearchParams(window.location.search);
  if (params.get("intro") === "1") return true;
  if (params.get("intro") === "0") return false;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  try {
    return window.sessionStorage.getItem(STORAGE_KEY) !== "true";
  } catch {
    return true;
  }
}

function markSeen() {
  try {
    window.sessionStorage.setItem(STORAGE_KEY, "true");
  } catch {
    /* private mode */
  }
}

export default function PortfolioIntro() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    setShow(shouldShowIntro());
  }, []);

  useEffect(() => {
    if (!show) return;
    document.documentElement.dataset.portfolioIntroActive = "true";
    const timer = window.setTimeout(() => {
      markSeen();
      setShow(false);
    }, 3800);
    return () => {
      window.clearTimeout(timer);
      delete document.documentElement.dataset.portfolioIntroActive;
    };
  }, [show]);

  const skip = () => {
    markSeen();
    setShow(false);
  };

  return (
    <AnimatePresence>
      {show ? (
        <motion.div
          aria-label="Portfolio intro"
          aria-modal="true"
          className={styles.introOverlay}
          exit={{ opacity: 0, filter: "blur(12px)" }}
          initial={{ opacity: 1 }}
          role="dialog"
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        >
          <video
            aria-hidden="true"
            autoPlay
            className={styles.introFalLoop}
            loop
            muted
            playsInline
            poster="/generated-media/portfolio/liquid-ink-poster.jpg"
            preload="auto"
          >
            <source src="/generated-media/portfolio/liquid-ink-loop.mp4" type="video/mp4" />
          </video>
          <PortfolioIntroCanvas />
          <div className={styles.introGrain} aria-hidden="true" />
          <motion.div
            animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
            className={styles.introMark}
            initial={{ opacity: 0, scale: 0.96, filter: "blur(10px)" }}
            transition={{ delay: 0.55, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          >
            <motion.span
              animate={{ opacity: 1, y: 0 }}
              className={styles.introEyebrow}
              initial={{ opacity: 0, y: 10 }}
              transition={{ delay: 0.95, duration: 0.45 }}
            >
              Portfolio / 2026
            </motion.span>
            <motion.strong
              animate={{ opacity: 1, letterSpacing: "-0.045em" }}
              className={styles.introWord}
              initial={{ opacity: 0, letterSpacing: "0.08em" }}
              transition={{ delay: 0.75, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            >
              GRATITUD3
            </motion.strong>
          </motion.div>
          <motion.button
            animate={{ opacity: 1 }}
            className={styles.introSkip}
            initial={{ opacity: 0 }}
            onClick={skip}
            transition={{ delay: 0.7 }}
            type="button"
          >
            Skip intro
          </motion.button>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
