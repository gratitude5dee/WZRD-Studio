"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

import ActivityRibbon from "./intro-bits/ActivityRibbon";
import AgentRelay from "./intro-bits/AgentRelay";
import ChapterRail from "./intro-bits/ChapterRail";
import ContextMeter from "./intro-bits/ContextMeter";
import SignalOrb from "./intro-bits/SignalOrb";
import Topography from "./intro-bits/Topography";
import { markIntroSeen, shouldShowIntro } from "./introGate";
import styles from "./portfolio.module.css";

const PHASE_DWELL_MS = [1550, 1650, 1700, 1750, 1750, 2300];
const FINAL_PHASE = PHASE_DWELL_MS.length - 1;

const activityData = [1840, 2420, 2180, 3860, 4620, 4180, 5360, 6280, 5840, 7120, 8240, 9660].map(
  (value, index) => ({ label: `${String(index + 1).padStart(2, "0")}`, value }),
);

const relayAgents = [
  { id: "scout", name: "Scout", task: "Research", color: "#46bfa6" },
  { id: "studio", name: "Studio", task: "Design", color: "#a689ff" },
  { id: "forge", name: "Forge", task: "Engineering", color: "#fc995c" },
];

const contextItems = [
  { color: "#8cc8ff", label: "Research", tokens: 43200 },
  { color: "#a689ff", label: "Design", tokens: 24800 },
  { color: "#fc995c", label: "Code", tokens: 19800 },
  { color: "#f0a145", label: "Film", tokens: 9200 },
];

const chapters = [
  { start: 0, title: "Topography" },
  { start: 1.4, title: "Signal" },
  { start: 2.9, title: "Relay" },
  { start: 4.2, title: "Momentum" },
  { start: 5.6, title: "Context" },
  { start: 7, title: "Portfolio" },
];

const featureScenes = [
  {
    className: styles.introFeatureRelay,
    content: (
      <AgentRelay agents={relayAgents} defaultValue="forge" duration={620} label="Intent" width="100%" />
    ),
    eyebrow: "agent relay",
    key: "agent-relay",
    text: "Scout, Studio, and Forge route intent into finished work.",
    title: "Intent becomes labor",
  },
  {
    className: styles.introFeatureActivity,
    content: (
      <ActivityRibbon
        color="#9b7cff"
        data={activityData}
        height={82}
        label="Agent throughput"
        unit="actions"
        width="100%"
      />
    ),
    eyebrow: "activity ribbon",
    key: "activity-ribbon",
    text: "Momentum is measured while the system is moving.",
    title: "Momentum made visible",
  },
  {
    className: styles.introFeatureContext,
    content: (
      <ContextMeter
        color="#f1ebdd"
        defaultOpen
        duration={320}
        items={contextItems}
        limit={128000}
        segments={40}
        surfaceColor="#14121e"
        title="Creative context"
        width="100%"
      />
    ),
    eyebrow: "context meter",
    key: "context-meter",
    text: "Research, design, code, and film compressed into working memory.",
    title: "Memory with a budget",
  },
  {
    className: styles.introFeatureRail,
    content: (
      <ChapterRail
        accentColor="#b69cff"
        chapters={chapters}
        defaultValue={7.6}
        duration={8.8}
        inkColor="#f1ebdd"
        showPreview={false}
        surfaceColor="#14121e"
      />
    ),
    eyebrow: "portfolio / 2026",
    key: "chapter-rail",
    text: "cognitive architecture × agentic engineering",
    title: "GRATITUD3",
  },
];


function useHardwareSignalOrb() {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    try {
      const canvas = document.createElement("canvas");
      const gl = canvas.getContext("webgl2");
      const debug = gl?.getExtension("WEBGL_debug_renderer_info");
      const renderer = debug && gl ? String(gl.getParameter(debug.UNMASKED_RENDERER_WEBGL)) : "";
      setEnabled(Boolean(gl) && !/swiftshader|llvmpipe|software/i.test(renderer));
    } catch {
      setEnabled(false);
    }
  }, []);

  return enabled;
}

const sceneMotion = {
  animate: { opacity: 1, scale: 1, y: 0 },
  exit: { opacity: 0, scale: 0.985, y: -18 },
  initial: { opacity: 0, scale: 0.985, y: 18 },
  transition: { duration: 0.28, ease: [0.22, 1, 0.36, 1] as const },
};

export default function PortfolioIntro({ onFinish }: { onFinish?: () => void }) {
  const [show, setShow] = useState(false);
  const [phase, setPhase] = useState(0);
  const hardwareSignalOrb = useHardwareSignalOrb();

  useEffect(() => {
    setShow(shouldShowIntro());
  }, []);

  const finishIntro = useCallback(() => {
    markIntroSeen();
    onFinish?.();
    setShow(false);
  }, [onFinish]);

  useEffect(() => {
    if (!show) return;
    document.documentElement.dataset.portfolioIntroActive = "true";
    let timer = 0;
    let firstFrame = 0;
    let secondFrame = 0;

    firstFrame = window.requestAnimationFrame(() => {
      secondFrame = window.requestAnimationFrame(() => {
        timer = window.setTimeout(() => {
          if (phase < FINAL_PHASE) {
            setPhase((current) => Math.min(FINAL_PHASE, current + 1));
          } else {
            finishIntro();
          }
        }, PHASE_DWELL_MS[phase]);
      });
    });

    return () => {
      window.cancelAnimationFrame(firstFrame);
      window.cancelAnimationFrame(secondFrame);
      window.clearTimeout(timer);
      delete document.documentElement.dataset.portfolioIntroActive;
    };
  }, [finishIntro, phase, show]);

  const feature = phase >= 2 ? featureScenes[phase - 2] : null;

  return (
    <AnimatePresence>
      {show ? (
        <motion.div
          aria-label="Portfolio intro: cognitive architect and agentic engineer"
          aria-modal="true"
          className={styles.introOverlay}
          initial={{ opacity: 1 }}
          role="dialog"
        >
          <motion.div
            animate={{ opacity: phase >= 2 ? 0.42 : 0.88 }}
            aria-hidden="true"
            className={styles.introTopography}
            initial={{ opacity: 0 }}
            transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
          >
            <Topography
              brightness={1.12}
              clickEffect="none"
              color="#7157ff"
              depthOfField={0.42}
              detail={0.3}
              direction="forward"
              dpr={0.75}
              elevation={1}
              fog={0.34}
              foreground={0.18}
              glow={0.7}
              intro
              lineCount={20}
              lineWidth={1.15}
              markers="none"
              morph={0}
              mouseInteraction={false}
              opacity={0.96}
              scale={1.05}
              speed={0}
              tilt={34}
            />
          </motion.div>
          <div className={styles.introVignette} aria-hidden="true" />
          <div className={styles.introGrain} aria-hidden="true" />
          <div
            aria-hidden={phase !== 1}
            className={`${styles.introOrbLayer} ${phase === 1 ? styles.introOrbLayerActive : ""}`}
          >
            {hardwareSignalOrb ? (
              <SignalOrb
                color="#4b21a8"
                followPointer={false}
                highlight="#c9a9ff"
                intensity={1.08}
                paused={phase !== 1}
                size={210}
                speed={0.85}
                state="thinking"
              />
            ) : (
              <div aria-hidden="true" className={styles.introCssOrb} />
            )}
          </div>

          <div className={styles.introStage} inert>
            <AnimatePresence mode="wait">
              {phase === 0 ? (
                <motion.div className={styles.introScene} key="cognitive-architect" {...sceneMotion}>
                  <motion.span
                    animate={{ opacity: 1, y: 0 }}
                    className={styles.introEyebrow}
                    initial={{ opacity: 0, y: 12 }}
                    transition={{ delay: 0.32, duration: 0.45 }}
                  >
                    Portfolio / 2026
                  </motion.span>
                  <h1 className={styles.introTitle}>
                    <span>Cognitive</span>
                    <span>Architect</span>
                  </h1>
                  <motion.p
                    animate={{ opacity: 1, y: 0 }}
                    className={styles.introSubtitle}
                    initial={{ opacity: 0, y: 12 }}
                    transition={{ delay: 0.52, duration: 0.5 }}
                  >
                    mapping intelligence into terrain
                  </motion.p>
                </motion.div>
              ) : null}

              {phase === 1 ? (
                <motion.div className={styles.introScene} key="agentic-engineer" {...sceneMotion}>
                  <div className={styles.introAgenticCopy}>
                    <span className={styles.introEyebrow}>systems in motion</span>
                    <h1 className={styles.introTitle}>
                      <span>Agentic</span>
                      <span>Engineer</span>
                    </h1>
                    <p className={styles.introSubtitle}>agents that design, build, and ship</p>
                  </div>
                </motion.div>
              ) : null}

              {feature ? (
                <motion.div className={styles.introScene} key={feature.key} {...sceneMotion}>
                  <span className={styles.introEyebrow}>{feature.eyebrow}</span>
                  <h2 className={styles.introFeatureTitle}>{feature.title}</h2>
                  <p className={styles.introFeatureText}>{feature.text}</p>
                  <motion.div
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    className={`${styles.introFeatureMount} ${feature.className}`}
                    initial={{ opacity: 0, y: 22, scale: 0.97 }}
                    transition={{ delay: 0.14, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                  >
                    {feature.content}
                  </motion.div>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>

          <motion.button
            animate={{ opacity: 1 }}
            className={styles.introSkip}
            initial={{ opacity: 0 }}
            onClick={finishIntro}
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
