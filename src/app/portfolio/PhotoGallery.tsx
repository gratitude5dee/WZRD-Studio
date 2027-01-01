"use client";

import { motion } from "framer-motion";

import AccordionGallery from "./bits/AccordionGallery";
import styles from "./portfolio.module.css";
import type { PortfolioPhoto } from "./media";

export default function PhotoGallery({ photos }: { photos: PortfolioPhoto[] }) {
  if (photos.length === 0) return null;

  const items = photos.map((photo) => ({
    image: photo.src,
    label: photo.caption,
    alt: photo.alt,
  }));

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

      <AccordionGallery
        accentColor="#a78bfa"
        defaultIndex={0}
        duration={0.55}
        expandRatio={0.52}
        gap={12}
        grayscale
        height={440}
        items={items}
        overlayColor="#060010"
        parallax={0.45}
        radius={20}
        tilt={7}
        trigger="hover"
      />
    </motion.section>
  );
}
