"use client";

import Spline from "@splinetool/react-spline";
import type { Application } from "@splinetool/runtime";
import { Component, useCallback, useEffect, useRef, type ReactNode } from "react";

import styles from "./CreatorOSLanding.module.css";

class SplineErrorBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { hasError: boolean }> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

export default function SplineHeroScene({ scene }: { scene: string }) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const appRef = useRef<Application | null>(null);

  const syncSize = useCallback(() => {
    const host = hostRef.current;
    const app = appRef.current;
    if (!host || !app) return;

    const width = Math.max(320, Math.round(host.clientWidth));
    const height = Math.max(420, Math.round(host.clientHeight));
    app.setSize(width, height);
    app.setZoom(1);
  }, []);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return undefined;

    const observer = new ResizeObserver(syncSize);
    observer.observe(host);
    syncSize();
    return () => observer.disconnect();
  }, [syncSize]);

  const handleLoad = useCallback(
    (app: Application) => {
      appRef.current = app;
      syncSize();
    },
    [syncSize],
  );

  return (
    <SplineErrorBoundary fallback={<div className={styles.splineFallback} />}>
      <Spline onLoad={handleLoad} ref={hostRef} renderOnDemand={false} scene={scene}>
        <div className={styles.splineFallback} />
      </Spline>
    </SplineErrorBoundary>
  );
}
