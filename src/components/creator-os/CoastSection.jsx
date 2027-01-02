"use client";

import { useEffect, useRef, useState } from "react";

import ChapterRail from "./ChapterRail";
import styles from "./CreatorOSLanding.module.css";
import RefineFrame from "./RefineFrame";

const STREAM_URL = "https://stream.wzrd.tech";
const COAST_DURATION = 10.125;
const MONO = "'Azeret Mono',ui-monospace,Consolas,monospace";

const coastChapters = [
  { start: 0, thumbnail: "/creator-os/coast/coast-title-card.webp", title: "Opening signal" },
  { start: 2.8, thumbnail: "/creator-os/coast/coast-frame-arrival.webp", title: "Rain arrival" },
  { start: 5.6, thumbnail: "/creator-os/coast/coast-frame-signal.webp", title: "Reading the room" },
  { start: 8.2, thumbnail: "/creator-os/coast/coast-frame-move.webp", title: "Next move" },
];

const controlSteps = [
  {
    copy: "Send a destination, dilemma, or dare from iMessage.",
    index: "01",
    title: "Text the show",
  },
  {
    copy: "Live chat and the control queue surface the strongest next move.",
    index: "02",
    title: "The room decides",
  },
  {
    copy: "The winning direction becomes part of the broadcast in real time.",
    index: "03",
    title: "$COAST moves",
  },
];

export default function CoastSection({ fxMode = "full" }) {
  const videoRef = useRef(null);
  const [frameStatus, setFrameStatus] = useState("generating");
  const [playback, setPlayback] = useState(0);

  useEffect(() => {
    const timer = window.setTimeout(() => setFrameStatus("complete"), 650);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return undefined;

    const syncPlayback = () => setPlayback(video.currentTime);
    video.addEventListener("timeupdate", syncPlayback);
    video.addEventListener("loadedmetadata", syncPlayback);

    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const playback = video.play?.();
      playback?.catch?.(() => {});
    }

    return () => {
      video.removeEventListener("timeupdate", syncPlayback);
      video.removeEventListener("loadedmetadata", syncPlayback);
    };
  }, []);

  const scrub = (seconds) => {
    const video = videoRef.current;
    setPlayback(seconds);
    if (video) video.currentTime = seconds;
  };

  const seek = (seconds) => {
    scrub(seconds);
    const playback = videoRef.current?.play?.();
    playback?.catch?.(() => {});
  };

  return (
    <section aria-labelledby="coast-title" className={styles.coastSection} data-screen-label="02 Coast" id="coast">
      <wz-dither
        amp="0.28"
        color="#79c7ff"
        freq="2.2"
        levels="4"
        mode={fxMode}
        pixel="2.7"
        speed="0.045"
        style={{
          display: "block",
          inset: 0,
          mixBlendMode: "screen",
          opacity: 0.36,
          pointerEvents: "none",
          position: "absolute",
          zIndex: 0,
        }}
      />
      <div aria-hidden="true" className={styles.coastRain} />
      <div className={styles.coastMeta} data-reveal="">
        <span>02 / Coast</span>
        <span>Live character · audience controlled</span>
      </div>

      <div className={styles.coastGrid}>
        <header className={styles.coastCopy} data-reveal="">
          <p className={styles.coastKicker} style={{ fontFamily: MONO }}>
            Live character · San Francisco
          </p>
          <h2 className={styles.coastTitle} id="coast-title">
            $COAST is the unofficial mayor of SF, moved by the audience in real time.
          </h2>
          <p className={styles.coastLede}>
            A remixable live character exploring the city one audience request at a time. Watch anywhere; text the
            next move.
          </p>
          <a className={styles.coastLink} href={STREAM_URL} style={{ fontFamily: MONO }}>
            Open the live signal <span aria-hidden="true">↗</span>
          </a>
        </header>

        <div className={styles.coastVisual} data-reveal="" data-reveal-dir="right">
          <img
            alt=""
            aria-hidden="true"
            className={styles.coastTitleSticker}
            src="/creator-os/coast/coast-title-card.webp"
          />
          <RefineFrame
            aspectRatio="16 / 10"
            background="#07111d"
            className={styles.coastPortraitFrame}
            color="#f1ebdd"
            hideAfter={1800}
            labels={{ complete: "Live signal", generating: "Tuning", refining: "Resolving" }}
            radius={22}
            showStatus
            stageDuration={420}
            status={frameStatus}
            sweep
            width={520}
          >
            <img src="/creator-os/coast/coast-portrait-rain.webp" alt="$COAST in the rain" crossOrigin="anonymous" />
          </RefineFrame>

          <article aria-label="$COAST live transmission preview" className={styles.coastLiveCard}>
            <div className={styles.coastVideoWrap}>
              <video
                aria-label="$COAST live character loop"
                loop
                muted
                playsInline
                poster="/creator-os/coast/coast-frame-arrival.webp"
                preload="metadata"
                ref={videoRef}
                src="/creator-os/coast/coast-live-h3.mp4"
              />
              <span className={styles.coastLiveBadge} style={{ fontFamily: MONO }}>
                <i aria-hidden="true" /> Live
              </span>
            </div>
            <div className={styles.coastRailWrap}>
              <ChapterRail
                accentColor="#8cc8ff"
                ariaLabel="$COAST transmission playback position"
                chapters={coastChapters}
                defaultValue={0}
                duration={COAST_DURATION}
                height={6}
                inkColor="#f1ebdd"
                onChange={setPlayback}
                onCommit={seek}
                previewWidth={148}
                showPreview
                showTime
                snap
                step={0.25}
                surfaceColor="#101820"
                thumbSize={13}
                value={playback}
              />
            </div>
          </article>
        </div>
      </div>

      <div aria-label="How audience control works" className={styles.coastControlStrip} data-reveal="">
        {controlSteps.map((step) => (
          <article className={styles.coastControlCard} key={step.index}>
            <span className={styles.coastControlIndex} style={{ fontFamily: MONO }}>
              {step.index}
            </span>
            <div>
              <h3>{step.title}</h3>
              <p>{step.copy}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
