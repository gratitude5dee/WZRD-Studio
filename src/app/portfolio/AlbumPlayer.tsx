"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";

import styles from "./portfolio.module.css";
import type { PortfolioAlbum, PortfolioAlbumTrack } from "./media";

interface TrackLocation {
  albumIndex: number;
  trackIndex: number;
}

function isSameTrack(a: TrackLocation | null, b: TrackLocation) {
  return a?.albumIndex === b.albumIndex && a?.trackIndex === b.trackIndex;
}

function formatTime(seconds: number) {
  if (!Number.isFinite(seconds)) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60).toString().padStart(2, "0");
  return `${mins}:${secs}`;
}

export default function AlbumPlayer({ albums }: { albums: PortfolioAlbum[] }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [current, setCurrent] = useState<TrackLocation | null>(null);
  const [playing, setPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [duration, setDuration] = useState(0);

  const flatTracks = useMemo(
    () =>
      albums.flatMap((album, albumIndex) =>
        album.tracks.map((track, trackIndex) => ({ album, albumIndex, track, trackIndex })),
      ),
    [albums],
  );

  const currentEntry = current
    ? flatTracks.find(
        (entry) => entry.albumIndex === current.albumIndex && entry.trackIndex === current.trackIndex,
      )
    : null;
  const currentTrack = currentEntry?.track ?? null;
  const isAudioTrack = Boolean(currentTrack?.audioUrl);

  useEffect(() => {
    if (!currentTrack?.audioUrl || !audioRef.current) return;
    audioRef.current.currentTime = 0;
    setElapsed(0);
    setDuration(0);
    void audioRef.current
      .play()
      .then(() => setPlaying(true))
      .catch(() => setPlaying(false));
  }, [currentTrack?.id, currentTrack?.audioUrl]);

  const selectTrack = (location: TrackLocation) => {
    if (isSameTrack(current, location)) {
      togglePlayback();
      return;
    }
    setCurrent(location);
    setPlaying(true);
  };

  const moveTrack = (direction: number) => {
    if (flatTracks.length === 0) return;
    const index = current
      ? flatTracks.findIndex(
          (entry) => entry.albumIndex === current.albumIndex && entry.trackIndex === current.trackIndex,
        )
      : -1;
    const next = flatTracks[(Math.max(index, 0) + direction + flatTracks.length) % flatTracks.length];
    setCurrent({ albumIndex: next.albumIndex, trackIndex: next.trackIndex });
    setPlaying(true);
  };

  const togglePlayback = () => {
    if (!currentTrack) {
      moveTrack(1);
      return;
    }
    if (isAudioTrack && audioRef.current) {
      if (playing) {
        audioRef.current.pause();
        setPlaying(false);
      } else {
        void audioRef.current.play().then(() => setPlaying(true));
      }
      return;
    }
    setPlaying((value) => !value);
  };

  const seek = (value: number) => {
    if (!audioRef.current || !isAudioTrack) return;
    audioRef.current.currentTime = value;
    setElapsed(value);
  };

  if (albums.length === 0) return null;

  return (
    <motion.section
      aria-labelledby="albums-title"
      className={styles.albumSection}
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-90px" }}
      transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className={styles.sectionHeader}>
        <div>
          <div className={styles.sectionKicker}>Sound / visual records</div>
          <h2 className={styles.sectionTitle} id="albums-title">
            Albums
          </h2>
        </div>
        <p className={styles.sectionMeta}>{albums.length} releases</p>
      </div>

      <div className={styles.albumGrid}>
        {albums.map((album, albumIndex) => (
          <article className={styles.albumCard} data-tilt key={album.id}>
            <div className={styles.albumCoverWrap}>
              <img alt={`${album.title} cover`} className={styles.albumCover} loading="lazy" src={album.cover} />
            </div>
            <div className={styles.albumBody}>
              <div className={styles.albumHeadingRow}>
                <div>
                  <h3 className={styles.albumTitle}>{album.title}</h3>
                  <p className={styles.albumArtist}>
                    {album.artist}
                    {album.year ? ` · ${album.year}` : ""}
                  </p>
                </div>
                {album.externalUrl ? (
                  <a className={styles.albumOpen} href={album.externalUrl} rel="noopener noreferrer" target="_blank">
                    Open ↗
                  </a>
                ) : null}
              </div>
              <p className={styles.albumDescription}>{album.description}</p>
              <ol className={styles.trackList}>
                {album.tracks.map((track, trackIndex) => {
                  const active = isSameTrack(current, { albumIndex, trackIndex });
                  return (
                    <li className={styles.trackRow} data-active={active} key={track.id}>
                      <button
                        aria-label={`${active && playing ? "Pause" : "Play"} ${track.title}`}
                        className={styles.trackPlay}
                        onClick={() => selectTrack({ albumIndex, trackIndex })}
                        type="button"
                      >
                        {active && playing ? "Ⅱ" : "▶"}
                      </button>
                      <span className={styles.trackTitle}>{track.title}</span>
                      <span className={styles.trackDuration}>{track.duration ?? (track.youtubeId ? "video" : "audio")}</span>
                    </li>
                  );
                })}
              </ol>
            </div>
          </article>
        ))}
      </div>

      {currentTrack && currentEntry ? (
        <div className={styles.playerBar} data-playing={playing}>
          <img alt="" className={styles.playerCover} src={currentEntry.album.cover} />
          <div className={styles.playerMeta}>
            <span className={styles.playerTitle}>{currentTrack.title}</span>
            <span className={styles.playerAlbum}>{currentEntry.album.title}</span>
          </div>
          <button aria-label="Previous track" className={styles.playerControl} onClick={() => moveTrack(-1)} type="button">
            ←
          </button>
          <button aria-label={playing ? "Pause" : "Play"} className={styles.playerControlPrimary} onClick={togglePlayback} type="button">
            {playing ? "Ⅱ" : "▶"}
          </button>
          <button aria-label="Next track" className={styles.playerControl} onClick={() => moveTrack(1)} type="button">
            →
          </button>
          {isAudioTrack ? (
            <div className={styles.playerProgress}>
              <span>{formatTime(elapsed)}</span>
              <input
                aria-label="Seek track"
                max={duration || 0}
                min={0}
                onChange={(event) => seek(Number(event.target.value))}
                step="0.1"
                type="range"
                value={elapsed}
              />
              <span>{formatTime(duration)}</span>
            </div>
          ) : (
            <span className={styles.playerNote}>embedded playback</span>
          )}
        </div>
      ) : null}

      {currentTrack?.youtubeId && playing ? (
        <div className={styles.embedPlayer} aria-label={`${currentTrack.title} embedded player`}>
          <iframe
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            className={styles.embedFrame}
            referrerPolicy="strict-origin-when-cross-origin"
            src={`https://www.youtube.com/embed/${currentTrack.youtubeId}?autoplay=1&rel=0`}
            title={`${currentTrack.title} player`}
          />
        </div>
      ) : null}

      <audio
        onEnded={() => moveTrack(1)}
        onLoadedMetadata={(event) => setDuration(event.currentTarget.duration)}
        onPause={() => setPlaying(false)}
        onPlay={() => setPlaying(true)}
        onTimeUpdate={(event) => setElapsed(event.currentTarget.currentTime)}
        ref={audioRef}
        src={currentTrack?.audioUrl}
      />
    </motion.section>
  );
}
