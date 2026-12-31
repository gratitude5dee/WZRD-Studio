"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, Pause, Play, SkipBack, SkipForward } from "lucide-react";

import styles from "./portfolio.module.css";
import type { PortfolioAlbum } from "./media";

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

export default function MusicApp({ albums, onClose }: { albums: PortfolioAlbum[]; onClose: () => void }) {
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

  return (
    <div className={styles.musicApp} data-music-app>
      <header className={styles.musicNav}>
        <button aria-label="Back to home" className={styles.musicBack} onClick={onClose} type="button">
          <ChevronLeft aria-hidden="true" size={22} />
          Home
        </button>
        <span className={styles.musicNavTitle}>Albums</span>
        <span aria-hidden="true" className={styles.musicNavSpacer} />
      </header>

      <div className={styles.musicScroll}>
        <h2 className={styles.musicTitle}>Library</h2>
        <p className={styles.musicSubtitle}>Recently Added</p>

        <div aria-label="Recently added albums" className={styles.musicShelf}>
          {albums.map((album) => (
            <button
              aria-label={`Show ${album.title}`}
              className={styles.musicShelfCard}
              key={`shelf-${album.id}`}
              onClick={() => document.getElementById(`music-album-${album.id}`)?.scrollIntoView({ behavior: "smooth", block: "start" })}
              type="button"
            >
              <img alt={`${album.title} cover`} className={styles.musicShelfCover} loading="lazy" src={album.cover} />
              <span className={styles.musicShelfTitle}>{album.title}</span>
              <span className={styles.musicShelfArtist}>{album.artist}</span>
            </button>
          ))}
        </div>

        {albums.map((album, albumIndex) => (
          <article className={styles.musicAlbum} id={`music-album-${album.id}`} key={album.id}>
            <div className={styles.musicAlbumHero}>
              <img alt="" className={styles.musicAlbumCover} loading="lazy" src={album.cover} />
              <div className={styles.musicAlbumMeta}>
                <h3>{album.title}</h3>
                <p>
                  {album.artist}
                  {album.year ? ` · ${album.year}` : ""}
                </p>
                {album.externalUrl ? (
                  <a href={album.externalUrl} rel="noopener noreferrer" target="_blank">
                    Open in YouTube
                  </a>
                ) : null}
              </div>
            </div>
            <p className={styles.musicAlbumDescription}>{album.description}</p>
            <ol className={styles.musicTrackList}>
              {album.tracks.map((track, trackIndex) => {
                const active = isSameTrack(current, { albumIndex, trackIndex });
                return (
                  <li className={styles.musicTrackRow} data-active={active} data-track-row={track.id} key={track.id}>
                    <button
                      aria-label={`${active && playing ? "Pause" : "Play"} ${track.title}`}
                      className={styles.musicTrackPlay}
                      onClick={() => selectTrack({ albumIndex, trackIndex })}
                      type="button"
                    >
                      {active && playing ? <Pause aria-hidden="true" size={14} fill="currentColor" /> : <Play aria-hidden="true" size={14} fill="currentColor" />}
                    </button>
                    <span className={styles.musicTrackNumber}>{trackIndex + 1}</span>
                    <span className={styles.musicTrackTitle}>{track.title}</span>
                    <span className={styles.musicTrackDuration}>{track.duration ?? (track.youtubeId ? "video" : "audio")}</span>
                  </li>
                );
              })}
            </ol>
          </article>
        ))}
      </div>

      {currentTrack?.youtubeId && playing ? (
        <div className={styles.musicEmbed} aria-label={`${currentTrack.title} embedded player`}>
          <iframe
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            className={styles.musicEmbedFrame}
            referrerPolicy="strict-origin-when-cross-origin"
            src={`https://www.youtube.com/embed/${currentTrack.youtubeId}?autoplay=1&rel=0`}
            title={`${currentTrack.title} player`}
          />
        </div>
      ) : null}

      {currentTrack && currentEntry ? (
        <div className={styles.musicMiniPlayer} data-playing={playing}>
          <img alt="" className={styles.musicMiniCover} src={currentEntry.album.cover} />
          <div className={styles.musicMiniMeta}>
            <span>{currentTrack.title}</span>
            <small>{currentEntry.album.title}</small>
            {isAudioTrack ? (
              <span className={styles.musicMiniTime}>
                {formatTime(elapsed)} / {formatTime(duration)}
              </span>
            ) : (
              <span className={styles.musicMiniTime}>embedded playback</span>
            )}
          </div>
          <button aria-label="Previous track" className={styles.musicMiniControl} onClick={() => moveTrack(-1)} type="button">
            <SkipBack aria-hidden="true" size={17} fill="currentColor" />
          </button>
          <button aria-label={playing ? "Pause" : "Play"} className={styles.musicMiniControlPrimary} onClick={togglePlayback} type="button">
            {playing ? <Pause aria-hidden="true" size={17} fill="currentColor" /> : <Play aria-hidden="true" size={17} fill="currentColor" />}
          </button>
          <button aria-label="Next track" className={styles.musicMiniControl} onClick={() => moveTrack(1)} type="button">
            <SkipForward aria-hidden="true" size={17} fill="currentColor" />
          </button>
          {isAudioTrack ? (
            <input
              aria-label="Seek track"
              className={styles.musicSeek}
              max={duration || 0}
              min={0}
              onChange={(event) => seek(Number(event.target.value))}
              step="0.1"
              type="range"
              value={elapsed}
            />
          ) : null}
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
    </div>
  );
}
