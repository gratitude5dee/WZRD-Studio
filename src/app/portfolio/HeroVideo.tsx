"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";

import styles from "./portfolio.module.css";
import type { PortfolioHeroVideo } from "./media";

export default function HeroVideo({ video }: { video: PortfolioHeroVideo }) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [sound, setSound] = useState(false);
  const [embedActive, setEmbedActive] = useState(false);

  useEffect(() => {
    const node = videoRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting && !node.paused) {
          node.pause();
          setPlaying(false);
        }
      },
      { threshold: 0.2 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const playNative = async (withSound: boolean) => {
    const node = videoRef.current;
    if (!node) return;
    node.muted = !withSound;
    setSound(withSound);
    try {
      await node.play();
      setPlaying(true);
    } catch {
      setPlaying(false);
    }
  };

  const toggleNative = () => {
    const node = videoRef.current;
    if (!node) return;
    if (playing) {
      node.pause();
      setPlaying(false);
      return;
    }
    void playNative(sound);
  };

  return (
    <motion.section
      aria-labelledby="gmi-video-title"
      className={styles.videoFeature}
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className={styles.sectionKicker}>{video.eyebrow}</div>
      <div className={styles.videoShell} data-tilt>
        {video.youtubeId ? (
          embedActive ? (
            <iframe
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              className={styles.heroVideoEmbed}
              referrerPolicy="strict-origin-when-cross-origin"
              src={`https://www.youtube.com/embed/${video.youtubeId}?autoplay=1&rel=0`}
              title={`${video.title} video player`}
            />
          ) : (
            <button
              aria-label={`Play ${video.title}`}
              className={styles.videoPosterButton}
              onClick={() => setEmbedActive(true)}
              type="button"
            >
              <img alt="" className={styles.heroVideoPoster} src={video.poster} />
              <span className={styles.videoScrim} aria-hidden="true" />
              <span className={styles.videoPlayOrb} aria-hidden="true">
                ▶
              </span>
            </button>
          )
        ) : (
          <video
            aria-label={`${video.title} portfolio film`}
            className={styles.heroVideo}
            loop
            muted={!sound}
            playsInline
            poster={video.poster}
            preload="metadata"
            ref={videoRef}
          >
            {video.webmSrc ? <source src={video.webmSrc} type="video/webm" /> : null}
            {video.src ? <source src={video.src} type="video/mp4" /> : null}
          </video>
        )}
        <div className={styles.videoCaption}>
          <div>
            <h2 className={styles.videoTitle} id="gmi-video-title">
              {video.title}
            </h2>
            <p className={styles.videoDescription}>{video.description}</p>
            <p className={styles.videoCredit}>{video.credit}</p>
          </div>
          <div className={styles.videoActions}>
            {video.youtubeId ? (
              embedActive ? (
                <a
                  className={styles.videoButtonPrimary}
                  href={`https://youtu.be/${video.youtubeId}`}
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  Open on YouTube ↗
                </a>
              ) : (
                <button className={styles.videoButtonPrimary} onClick={() => setEmbedActive(true)} type="button">
                  Play with sound
                </button>
              )
            ) : (
              <>
                <button className={styles.videoButton} onClick={toggleNative} type="button">
                  {playing ? "Pause" : "Play"}
                </button>
                {!sound ? (
                  <button className={styles.videoButtonPrimary} onClick={() => void playNative(true)} type="button">
                    Play with sound
                  </button>
                ) : null}
              </>
            )}
          </div>
        </div>
      </div>
    </motion.section>
  );
}
