"use client";

import { useCallback, useEffect } from "react";

import styles from "./HomeClosingFooter.module.css";

const STUDIO_URL = "https://studio.wzrd.tech";
const WORDMARK = "/creator-os/wzrd-wordmark-1600.png";
const GL_MATRIX_SRC = "/creator-os/gl-matrix-min.js";
const FX_SRC = "/creator-os/fx.js";

function loadScriptOnce(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(`script[data-creator-os-fx="${src}"]`);
    if (existing) {
      if (existing.dataset.loaded === "true") resolve();
      else {
        existing.addEventListener("load", () => resolve(), { once: true });
        existing.addEventListener("error", () => reject(new Error(`failed to load ${src}`)), { once: true });
      }
      return;
    }

    const script = document.createElement("script");
    script.src = src;
    script.async = false;
    script.dataset.creatorOsFx = src;
    script.addEventListener(
      "load",
      () => {
        script.dataset.loaded = "true";
        resolve();
      },
      { once: true },
    );
    script.addEventListener(
      "error",
      () => {
        script.remove();
        reject(new Error(`failed to load ${src}`));
      },
      { once: true },
    );
    document.head.appendChild(script);
  });
}

export default function HomeClosingFooter({ mode = "full" }: { mode?: string }) {
  useEffect(() => {
    loadScriptOnce(GL_MATRIX_SRC)
      .then(() => loadScriptOnce(FX_SRC))
      .catch(() => {});
  }, []);

  const setBurstRef = useCallback(
    (node: HTMLElement | null) => {
      node?.setAttribute("mode", mode);
    },
    [mode],
  );

  return (
    <section aria-label="Enter WZRD Studio" className={styles.footer} data-screen-label="Closing" id="enter">
      <div aria-hidden="true" className={styles.rays} />
      <wz-burst
        ref={setBurstRef}
        className={styles.burst}
        colors="#6dc8d7,#f1ebdd,#f0a145,#f06a47"
        distort="1.3"
        focal="0.7,0.42"
        intensity="1.2"
        rays="18"
        speed="0.14"
      />
      <div aria-hidden="true" className={styles.shade} />
      <div className={styles.inner}>
        <div className={styles.brand}>
          <img alt="WZRD.tech" className={styles.wordmark} src={WORDMARK} />
          <p className={styles.kicker}>WZRD.tech / Creator OS</p>
        </div>
        <a className={styles.link} href={STUDIO_URL} rel="noopener" target="_top">
          Make the next signal <span aria-hidden="true">↗</span>
        </a>
      </div>
    </section>
  );
}
