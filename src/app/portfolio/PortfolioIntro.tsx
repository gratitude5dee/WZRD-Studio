"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

import ActivityRibbon from "./intro-bits/ActivityRibbon";
import AgentRelay from "./intro-bits/AgentRelay";
import ChapterRail from "./intro-bits/ChapterRail";
import ContextMeter from "./intro-bits/ContextMeter";
import Topography from "./intro-bits/Topography";
import { markIntroSeen, shouldShowIntro } from "./introGate";
import styles from "./portfolio.module.css";

const PHASE_DWELL_MS = [1700, 1700, 2300];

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
  { start: 1.8, title: "Signal" },
  { start: 3.6, title: "Relay" },
  { start: 5.4, title: "Portfolio" },
];

function useIsCompactIntro() {
  const [compact, setCompact] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(max-width: 560px)");
    const update = () => setCompact(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  return compact;
}

const sceneMotion = {
  animate: { opacity: 1, scale: 1, y: 0 },
  exit: { opacity: 0, scale: 0.985, y: -18 },
  initial: { opacity: 0, scale: 0.985, y: 18 },
  transition: { duration: 0.52, ease: [0.22, 1, 0.36, 1] as const },
};

export default function PortfolioIntro({ onFinish }: { onFinish?: () => void }) {
  const [show, setShow] = useState(false);
  const [phase, setPhase] = useState(0);
  const compactIntro = useIsCompactIntro();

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
          if (phase < 2) {
            setPhase((current) => Math.min(2, current + 1));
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

  const skip = finishIntro;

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
          <AnimatePresence>
            {phase < 2 ? (
              <motion.div
                animate={{ opacity: 0.88 }}
                aria-hidden="true"
                className={styles.introTopography}
                exit={{ opacity: 0 }}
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
                  elevation={1}
                  fog={0.34}
                  foreground={0.18}
                  glow={0.7}
                  intro
                  lineCount={20}
                  lineWidth={1.15}
                  markers="none"
                  dpr={0.75}
                  morph={0}
                  mouseInteraction={false}
                  opacity={0.96}
                  scale={1.05}
                  speed={0}
                  tilt={34}
                />
              </motion.div>
            ) : null}
          </AnimatePresence>
          <div className={styles.introVignette} aria-hidden="true" />
          <div className={styles.introGrain} aria-hidden="true" />

          <div className={styles.introStage} inert>
            <AnimatePresence>
              {phase === 0 ? (
                <motion.div className={styles.introScene} key="cognitive-architect" {...sceneMotion}>
                  <motion.span
                    animate={{ opacity: 1, y: 0 }}
                    className={styles.introEyebrow}
                    initial={{ opacity: 0, y: 12 }}
                    transition={{ delay: 0.45, duration: 0.5 }}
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
                    transition={{ delay: 0.72, duration: 0.55 }}
                  >
                    mapping intelligence into terrain
                  </motion.p>
                </motion.div>
              ) : null}

              {phase === 1 ? (
                <motion.div className={styles.introScene} key="agentic-engineer" {...sceneMotion}>
                  <motion.div
                    animate={{ opacity: 1, scale: 1 }}
                    className={styles.introOrb}
                    initial={{ opacity: 0, scale: 0.82 }}
                    transition={{ delay: 0.12, duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <div aria-hidden="true" className={styles.introSignalOrb} />
                  </motion.div>
                  <span className={styles.introEyebrow}>systems in motion</span>
                  <h1 className={styles.introTitle}>
                    <span>Agentic</span>
                    <span>Engineer</span>
                  </h1>
                  <p className={styles.introSubtitle}>agents that design, build, and ship</p>
                </motion.div>
              ) : null}

              {phase === 2 ? (
                <motion.div className={styles.introScene} key="portfolio-system" {...sceneMotion}>
                  <div className={styles.introSystemComposition}>
                    <div className={styles.introSystemHeader}>
                      <span>GRATITUD3</span>
                      <small>cognitive architecture × agentic engineering</small>
                    </div>
                    <div className={styles.introConsole}>
                    <motion.div
                      animate={{ opacity: 1, x: 0 }}
                      className={styles.introRelayCard}
                      initial={{ opacity: 0, x: -28 }}
                      transition={{ delay: 0.22, duration: 0.55 }}
                    >
                      <AgentRelay
                        agents={relayAgents}
                        defaultValue="forge"
                        duration={620}
                        label="Intent"
                        showTasks={!compactIntro}
                        spacing={compactIntro ? 6 : 12}
                        width={compactIntro ? "100%" : 318}
                      />
                    </motion.div>
                    <motion.div
                      animate={{ opacity: 1, scale: 1 }}
                      className={styles.introConsoleOrb}
                      initial={{ opacity: 0, scale: 0.72 }}
                      transition={{ delay: 0.34, duration: 0.58 }}
                    >
                      <div aria-hidden="true" className={styles.introStaticOrb} />
                    </motion.div>
                    <motion.div
                      animate={{ opacity: 1, y: 0 }}
                      className={styles.introMetricCard}
                      initial={{ opacity: 0, y: 24 }}
                      transition={{ delay: 0.44, duration: 0.55 }}
                    >
                      <ActivityRibbon
                        color="#9b7cff"
                        data={activityData}
                        height={compactIntro ? 62 : 82}
                        label="Agent throughput"
                        unit="actions"
                        width={compactIntro ? "100%" : 322}
                      />
                    </motion.div>
                    <motion.div
                      animate={{ opacity: 1, y: 0 }}
                      className={styles.introMeterCard}
                      initial={{ opacity: 0, y: 24 }}
                      transition={{ delay: 0.54, duration: 0.55 }}
                    >
                      <ContextMeter
                        color="#f1ebdd"
                        defaultOpen
                        duration={320}
                        items={contextItems}
                        limit={128000}
                        segments={40}
                        surfaceColor="#14121e"
                        title="Creative context"
                        width={compactIntro ? "100%" : 322}
                      />
                    </motion.div>
                    <motion.div
                      animate={{ opacity: 1, y: 0 }}
                      className={styles.introRail}
                      initial={{ opacity: 0, y: 18 }}
                      transition={{ delay: 0.68, duration: 0.5 }}
                    >
                      <ChapterRail
                        accentColor="#b69cff"
                        chapters={chapters}
                        defaultValue={5.7}
                        duration={6.6}
                        inkColor="#f1ebdd"
                        showPreview={false}
                        surfaceColor="#14121e"
                      />
                    </motion.div>
                    </div>
                  </div>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>

          <motion.button
            animate={{ opacity: 1 }}
            className={styles.introSkip}
            initial={{ opacity: 0 }}
            onClick={skip}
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
