"use client";

import { useEffect, useRef, useState } from "react";

import ActivityRibbon from "./ActivityRibbon";
import styles from "./CreatorOSLanding.module.css";

const downloadCurve = [
  { label: "Start", value: 0 },
  { label: "Month 01", value: 510 },
  { label: "Month 02", value: 1120 },
  { label: "Month 03", value: 1850 },
];

const formatDownloads = (value) => {
  if (value < 1000) return String(value);
  return `${(value / 1000).toFixed(2).replace(/0+$/, "").replace(/\.$/, "")}k`;
};

export default function ZapDownloadRibbon() {
  const rootRef = useRef(null);
  const interactionRef = useRef(false);
  const [scrollIndex, setScrollIndex] = useState(0);
  const [manualIndex, setManualIndex] = useState(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;

    let frame = 0;
    const measure = () => {
      frame = 0;
      const rect = root.getBoundingClientRect();
      const start = window.innerHeight * 0.88;
      const end = window.innerHeight * 0.34;
      const progress = Math.max(0, Math.min(1, (start - rect.top) / Math.max(1, start - end)));
      const last = downloadCurve.length - 1;
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      setScrollIndex(reduced ? (progress > 0 ? last : 0) : Math.round(progress * last));
    };
    const requestMeasure = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };

    measure();
    window.addEventListener("scroll", requestMeasure, { passive: true });
    window.addEventListener("resize", requestMeasure);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", requestMeasure);
      window.removeEventListener("resize", requestMeasure);
    };
  }, []);

  const markInteraction = () => {
    interactionRef.current = true;
  };

  return (
    <div
      className={styles.zapDownloadRibbon}
      onKeyDownCapture={markInteraction}
      onPointerDownCapture={markInteraction}
      ref={rootRef}
    >
      <ActivityRibbon
        className="zap-activity-theme"
        color="#f06a47"
        data={downloadCurve}
        defaultIndex={0}
        formatValue={formatDownloads}
        height={104}
        index={manualIndex ?? scrollIndex}
        label="1.85k downloads in 3 months"
        onIndexChange={(index) => {
          if (interactionRef.current) setManualIndex(index);
        }}
        showDelta={false}
        unit="downloads"
        width={388}
      />
      <p className={styles.zapRibbonNote}>Scroll-reactive illustrative curve</p>
    </div>
  );
}
