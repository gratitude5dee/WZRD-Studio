"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

import styles from "./portfolio.module.css";
import type { PortfolioPhoto } from "./media";

export default function PhotoGallery({ photos }: { photos: PortfolioPhoto[] }) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const active = activeIndex === null ? null : photos[activeIndex];

  const move = useCallback(
    (direction: number) => {
      setActiveIndex((current) => {
        if (current === null || photos.length === 0) return current;
        return (current + direction + photos.length) % photos.length;
      });
    },
    [photos.length],
  );

  useEffect(() => {
    if (activeIndex === null) return;
    closeRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setActiveIndex(null);
      if (event.key === "ArrowRight") move(1);
      if (event.key === "ArrowLeft") move(-1);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeIndex, move]);

  if (photos.length === 0) return null;

  return (
    <motion.section
      aria-labelledby="photo-gallery-title"
      className={styles.photoSection}
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-90px" }}
      transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className={styles.sectionHeader}>
        <div>
          <div className={styles.sectionKicker}>Field notes / image archive</div>
          <h2 className={styles.sectionTitle} id="photo-gallery-title">
            Photo Gallery
          </h2>
        </div>
        <p className={styles.sectionMeta}>{photos.length} frames</p>
      </div>

      <div className={styles.photoGrid}>
        {photos.map((photo, index) => (
          <motion.button
            aria-label={`Open photo: ${photo.alt}`}
            className={styles.photoCard}
            data-ratio={photo.ratio}
            data-tilt
            initial={{ opacity: 0, y: 22, rotate: index % 2 ? 1.2 : -1.2 }}
            key={photo.id}
            onClick={() => setActiveIndex(index)}
            transition={{ delay: index * 0.055, duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            type="button"
            viewport={{ once: true, margin: "-40px" }}
            whileInView={{ opacity: 1, y: 0 }}
          >
            <img alt="" className={styles.photoImage} decoding="async" loading="lazy" src={photo.src} />
            <span className={styles.photoCaption}>{photo.caption}</span>
          </motion.button>
        ))}
      </div>

      <AnimatePresence>
        {active ? (
          <motion.div
            aria-modal="true"
            className={styles.lightbox}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveIndex(null)}
            role="dialog"
          >
            <motion.figure
              className={styles.lightboxFigure}
              initial={{ opacity: 0, scale: 0.94, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ type: "spring", stiffness: 260, damping: 28 }}
              onClick={(event) => event.stopPropagation()}
            >
              <img alt={active.alt} className={styles.lightboxImage} src={active.src} />
              <figcaption className={styles.lightboxCaption}>
                <span>{active.caption}</span>
                <span>
                  {activeIndex! + 1} / {photos.length}
                </span>
              </figcaption>
              <div className={styles.lightboxControls}>
                <button aria-label="Previous photo" className={styles.lightboxButton} onClick={() => move(-1)} type="button">
                  ←
                </button>
                <button aria-label="Close photo viewer" className={styles.lightboxButton} onClick={() => setActiveIndex(null)} ref={closeRef} type="button">
                  Close
                </button>
                <button aria-label="Next photo" className={styles.lightboxButton} onClick={() => move(1)} type="button">
                  →
                </button>
              </div>
            </motion.figure>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </motion.section>
  );
}
