"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties, PointerEvent as ReactPointerEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Compass, MessageCircle, Music, Phone } from "lucide-react";
import dynamic from "next/dynamic";

import HomeClosingFooter from "@/components/creator-os/HomeClosingFooter";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import HeroVideo from "./HeroVideo";
import Iphone3D from "./Iphone3D";
import MusicApp from "./MusicApp";
import ParticleRays from "./ParticleRays";
import ProfileCard from "./bits/ProfileCard";
import PhotoGallery from "./PhotoGallery";
import PortfolioIntro from "./PortfolioIntro";
import { shouldShowIntro } from "./introGate";
import { portfolioAlbums, portfolioHeroVideo, portfolioPhotos } from "./media";
import styles from "./portfolio.module.css";
import type { PortfolioProject } from "./projects";
import useHardwareWebGL from "./useHardwareWebGL";
import usePortfolioMicroInteractions from "./usePortfolioMicroInteractions";

const loadGlassSurface = () => import("./bits/GlassSurface");
const GlassSurface = dynamic(loadGlassSurface, { ssr: false });
const LiquidEther = dynamic(() => import("./bits/LiquidEther"), { ssr: false });
const MagicBento = dynamic(() => import("./bits/MagicBento"), { ssr: false });

const ALL_CATEGORY = "All";

const WORDMARK = "/creator-os/wzrd-wordmark-1600.png";
const PHONE_INTRO_VIDEO = "/portfolio/air-intro.mp4";

const ORDER_STORAGE_KEY = "wzrd-portfolio-order";
const CUSTOM_STORAGE_KEY = "wzrd-portfolio-custom";

const LONG_PRESS_MS = 550;
const DRAG_SLOP_PX = 8;

const chapterBubbles = [
  { bg: "#8cc8ff", delay: "0ms", href: "https://air.wzrd.tech", hoverBg: "#aedaff", label: "air", rot: "-8deg" },
  { bg: "#ffd36d", delay: "60ms", href: "https://stream.wzrd.tech", hoverBg: "#ffe19a", label: "coast", rot: "5deg" },
  { bg: "#f5c184", delay: "120ms", href: "/portfolio", hoverBg: "#ffdca6", label: "portfolio", rot: "-7deg" },
  { bg: "#f06a47", delay: "180ms", href: "https://zap.wzrd.tech", hoverBg: "#f89d80", label: "zap", rot: "8deg" },
  { bg: "#6dc8d7", delay: "240ms", href: "https://wtr.wzrd.tech", hoverBg: "#9adde8", label: "fire+water", rot: "-4deg" },
  { bg: "#d8b765", delay: "300ms", href: "/#abc-volume-8", hoverBg: "#ead48e", label: "abc vol. 8", rot: "-6deg" },
  { bg: "#f1ebdd", delay: "360ms", href: "https://studio.wzrd.tech", hoverBg: "#ffffff", label: "enter studio", rot: "4deg" },
] as const;

const capabilityItems = [
  {
    label: "01 / Systems",
    title: "Users building with Zap, an agent runtime",
    description: "Agentic systems shaped by memory, context, and human intent.",
    visual: "analytics",
  },
  {
    label: "02 / Worlds",
    title: "In Partnerships Across the AI Ecosystem",
    description: "Compute, culture, and craft composed into living products.",
    visual: "dashboard",
  },
  {
    label: "03 / Direction",
    title: "Built across Multi-Modal Enterprise Agents, Voice Interfaces, and Computer Vision Applications",
    description: "Visual worlds across film, interface, identity, and motion.",
    visual: "collaboration",
    colSpan: 2,
    rowSpan: 2,
  },
  {
    label: "04 / Engineering",
    title: "Agentic engineering",
    description: "Production AI software orchestrated end to end.",
    visual: "automation",
    colSpan: 2,
    rowSpan: 2,
  },
  {
    label: "05 / Networks",
    title: "Connected ecosystems",
    description: "Deployed applications across frontier models, local models, and edge compute",
    visual: "integration",
  },
  {
    label: "06 / Security",
    title: "Red-teamed models for OpenAI and Anthropic",
    description: "Personal infrastructure built with ownership and control.",
    visual: "security",
  },
] as const;

function isExternalUrl(url: string): boolean {
  return /^https?:\/\//i.test(url);
}

function normalizeUrl(raw: string): string {
  const url = raw.trim();
  if (!url) return "";
  if (url.startsWith("/")) return url;
  return isExternalUrl(url) ? url : `https://${url}`;
}

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function ProjectImage({
  alt,
  className,
  imageClassName,
  name,
  src,
}: {
  alt: string;
  className?: string;
  imageClassName?: string;
  name: string;
  src: string;
}) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div aria-hidden="true" className={className} data-fallback="true">
        <span className={styles.imageFallback}>{name.trim().charAt(0).toUpperCase() || "·"}</span>
      </div>
    );
  }

  return (
    <div className={className}>
      {/* next/image is unoptimized in this app; a plain img keeps the remote
          asset untouched and lets the lazy/fallback behaviour stay explicit. */}
      <img
        alt={alt}
        className={imageClassName}
        decoding="async"
        draggable={false}
        loading="lazy"
        onError={() => setFailed(true)}
        src={src}
      />
    </div>
  );
}

interface DragState {
  name: string;
  startX: number;
  startY: number;
  x: number;
  y: number;
}

interface PressInfo {
  name: string;
  pointerId: number;
  startX: number;
  startY: number;
  target: HTMLButtonElement;
}

// Names contain spaces/symbols — keep tooltip ids DOM-safe.
function tipId(name: string): string {
  return `tip-${name.replace(/[^a-zA-Z0-9_-]/g, "-")}`;
}

type SystemAppId = "messages" | "phone" | "safari" | "music";

const systemDockApps = [
  { id: "messages", label: "Messages", Icon: MessageCircle, badge: 39 },
  { id: "phone", label: "Phone", Icon: Phone, badge: 117 },
  { id: "safari", label: "Safari", Icon: Compass },
  { id: "music", label: "Music", Icon: Music },
] as const;

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  return reduced;
}

function SystemUtilityApp({
  app,
  onClose,
  projects,
}: {
  app: Exclude<SystemAppId, "music">;
  onClose: () => void;
  projects: PortfolioProject[];
}) {
  if (app === "messages") {
    return (
      <div className={styles.nativeApp} data-native-app="messages">
        <header className={styles.nativeHeader}>
          <button onClick={onClose} type="button">‹ Home</button>
          <strong>Messages</strong>
          <span>Edit</span>
        </header>
        <div className={styles.messageList}>
          {[
            ["Air", "Private beta is ready for review.", "9:41"],
            ["WZRD Studio", "The new portfolio phone is live.", "8:17"],
            ["GMI Cloud", "Demo day film assets are in.", "Tue"],
          ].map(([name, preview, time]) => (
            <button className={styles.messageThread} key={name} type="button">
              <span className={styles.messageAvatar}>{name.charAt(0)}</span>
              <span className={styles.messagePreview}>
                <strong>{name}</strong>
                <small>{preview}</small>
              </span>
              <time>{time}</time>
            </button>
          ))}
        </div>
        <div className={styles.messageComposer}>
          <span>iMessage</span>
          <button type="button">↑</button>
        </div>
      </div>
    );
  }

  if (app === "phone") {
    return (
      <div className={styles.nativeApp} data-native-app="phone">
        <header className={styles.nativeHeader}>
          <button onClick={onClose} type="button">‹ Home</button>
          <strong>Phone</strong>
          <span />
        </header>
        <div className={styles.phoneFavorites}>
          {[
            ["Avi Nav Rao", "creative director"],
            ["WZRD Studio", "studio line"],
            ["Air", "agent relay"],
          ].map(([name, detail]) => (
            <a className={styles.phoneFavorite} href="mailto:gratitude@5-dee.com" key={name}>
              <span>{name.charAt(0)}</span>
              <strong>{name}</strong>
              <small>{detail}</small>
            </a>
          ))}
        </div>
        <div className={styles.keypad} aria-label="Keypad">
          {["1", "2", "3", "4", "5", "6", "7", "8", "9", "*", "0", "#"].map((key) => (
            <button key={key} type="button">{key}</button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className={styles.nativeApp} data-native-app="safari">
      <header className={styles.nativeHeader}>
        <button onClick={onClose} type="button">‹ Home</button>
        <strong>Safari</strong>
        <span>AA</span>
      </header>
      <div className={styles.safariBar}>
        <span>⌕</span>
        <span>wzrd.tech/portfolio</span>
      </div>
      <div className={styles.safariStart}>
        <h3>Favorites</h3>
        <div>
          {projects.slice(0, 8).map((project) => (
            <a href={project.url} key={project.name} rel="noopener noreferrer" target="_blank">
              <img alt="" src={project.image} />
              <span>{project.name}</span>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function PortfolioGallery({ projects }: { projects: PortfolioProject[] }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string>(ALL_CATEGORY);
  const [selected, setSelected] = useState<PortfolioProject | null>(null);
  const [editing, setEditing] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [orderOverride, setOrderOverride] = useState<string[]>([]);
  const [customItems, setCustomItems] = useState<PortfolioProject[]>([]);
  const [drag, setDrag] = useState<DragState | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSystemApp, setActiveSystemApp] = useState<SystemAppId | null>(null);
  const [phoneIntroActive, setPhoneIntroActive] = useState(false);
  const [deferHeavyMedia, setDeferHeavyMedia] = useState(true);
  const hardwareWebGL = useHardwareWebGL();
  const reducedMotion = usePrefersReducedMotion();

  const bubbleMenuRef = useRef<HTMLDivElement | null>(null);
  const menuButtonRef = useRef<HTMLButtonElement | null>(null);
  const heavyMediaTimerRef = useRef(0);
  const gridRef = useRef<HTMLUListElement | null>(null);
  const rootRef = useRef<HTMLDivElement | null>(null);
  usePortfolioMicroInteractions(rootRef);
  const pressTimer = useRef<number | null>(null);
  const pressInfo = useRef<PressInfo | null>(null);
  const movedEnough = useRef(false);

  const closeMenu = useCallback(() => setMenuOpen(false), []);
  const startPhoneIntro = useCallback(() => {
    if (!reducedMotion) setPhoneIntroActive(true);
  }, [reducedMotion]);
  const finishIntro = useCallback(() => {
    window.clearTimeout(heavyMediaTimerRef.current);
    heavyMediaTimerRef.current = window.setTimeout(() => setDeferHeavyMedia(false), 900);
  }, []);

  // Keep the page's WebGL scenes from competing with the intro during the
  // first paint; repeat visitors restore them immediately after hydration.
  useEffect(() => {
    setDeferHeavyMedia(shouldShowIntro());
    return () => window.clearTimeout(heavyMediaTimerRef.current);
  }, []);

  // Restore customization after hydration — localStorage is client-only.
  useEffect(() => {
    setOrderOverride(readJson<string[]>(ORDER_STORAGE_KEY, []));
    setCustomItems(readJson<PortfolioProject[]>(CUSTOM_STORAGE_KEY, []));
  }, []);

  // Match the home page's modal menu behaviour: first link receives focus,
  // Tab cycles inside the overlay, and Escape returns focus to the hamburger.
  useEffect(() => {
    if (!menuOpen) return;

    const overlay = bubbleMenuRef.current;
    let focusFrame = 0;
    let attempts = 0;
    const claimFocus = () => {
      const first = overlay?.querySelector<HTMLAnchorElement>("a[href]");
      if (!first) return;
      first.focus();
      attempts += 1;
      if (document.activeElement !== first && attempts < 40) {
        focusFrame = requestAnimationFrame(claimFocus);
      }
    };
    focusFrame = requestAnimationFrame(claimFocus);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setMenuOpen(false);
        menuButtonRef.current?.focus();
        return;
      }

      if (event.key !== "Tab" || !overlay) return;
      const links = Array.from(overlay.querySelectorAll<HTMLAnchorElement>("a[href]"));
      if (links.length === 0) return;
      const first = links[0];
      const last = links[links.length - 1];
      const active = document.activeElement;
      const outside = !active || !overlay.contains(active);

      if (event.shiftKey && (outside || active === first)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (outside || active === last)) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      cancelAnimationFrame(focusFrame);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  useEffect(() => {
    if (!selected) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelected(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selected]);

  useEffect(() => {
    if (!activeSystemApp) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setActiveSystemApp(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeSystemApp]);

  const categories = useMemo(() => {
    const seen = new Set<string>();
    for (const project of projects) {
      for (const c of project.categories) seen.add(c);
    }
    return [ALL_CATEGORY, ...seen];
  }, [projects]);

  // Curated data order is the default; the stored order array slots matching
  // projects back into place, and anything new (added later or custom) appends
  // at the end so nothing ever disappears.
  const allProjects = useMemo(() => {
    const byName = new Map<string, PortfolioProject>();
    for (const p of projects) byName.set(p.name, p);
    for (const c of customItems) byName.set(c.name, c);
    const ordered: PortfolioProject[] = [];
    const used = new Set<string>();
    for (const name of orderOverride) {
      const p = byName.get(name);
      if (p && !used.has(name)) {
        ordered.push(p);
        used.add(name);
      }
    }
    for (const p of projects) if (!used.has(p.name)) ordered.push(p);
    for (const c of customItems) if (!used.has(c.name)) ordered.push(c);
    return ordered;
  }, [projects, customItems, orderOverride]);

  const normalizedQuery = query.trim().toLowerCase();
  const visible = useMemo(
    () =>
      allProjects.filter((project) => {
        if (category !== ALL_CATEGORY && !project.categories.includes(category)) return false;
        if (!normalizedQuery) return true;
        const haystack = [project.name, project.role, project.description, ...project.categories]
          .join(" ")
          .toLowerCase();
        return haystack.includes(normalizedQuery);
      }),
    [allProjects, category, normalizedQuery],
  );

  const persistOrder = useCallback((items: PortfolioProject[]) => {
    const names = items.map((p) => p.name);
    setOrderOverride(names);
    try {
      window.localStorage.setItem(ORDER_STORAGE_KEY, JSON.stringify(names));
    } catch {
      /* private mode — order just won't persist */
    }
  }, []);

  const persistCustom = useCallback((items: PortfolioProject[]) => {
    setCustomItems(items);
    try {
      window.localStorage.setItem(CUSTOM_STORAGE_KEY, JSON.stringify(items));
    } catch {
      /* private mode */
    }
  }, []);

  const moveTile = useCallback(
    (fromName: string, toName: string) => {
      const items = [...allProjects];
      const from = items.findIndex((p) => p.name === fromName);
      const to = items.findIndex((p) => p.name === toName);
      if (from === -1 || to === -1 || from === to) return;
      const [entry] = items.splice(from, 1);
      items.splice(to, 0, entry);
      persistOrder(items);
    },
    [allProjects, persistOrder],
  );

  const clearPress = () => {
    if (pressTimer.current !== null) {
      window.clearTimeout(pressTimer.current);
      pressTimer.current = null;
    }
    pressInfo.current = null;
  };

  const handlePointerDown = (event: ReactPointerEvent<HTMLButtonElement>, name: string) => {
    movedEnough.current = false;
    pressInfo.current = {
      name,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      target: event.currentTarget,
    };
    if (!editing) {
      // iOS behaviour: long-press enters jiggle mode AND keeps the drag live so
      // the user can keep holding and move the icon without lifting a finger.
      pressTimer.current = window.setTimeout(() => {
        setEditing(true);
        const info = pressInfo.current;
        if (info) {
          setDrag({ name: info.name, startX: info.startX, startY: info.startY, x: 0, y: 0 });
          try {
            info.target.setPointerCapture(info.pointerId);
          } catch {
            /* pointer already released */
          }
        }
      }, LONG_PRESS_MS);
      return;
    }
    setDrag({ name, startX: event.clientX, startY: event.clientY, x: 0, y: 0 });
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (!drag) return;
    const dx = event.clientX - drag.startX;
    const dy = event.clientY - drag.startY;
    if (!movedEnough.current && Math.hypot(dx, dy) > DRAG_SLOP_PX) {
      movedEnough.current = true;
    }
    if (!movedEnough.current) return;
    setDrag({ ...drag, x: dx, y: dy });
    const target = document
      .elementsFromPoint(event.clientX, event.clientY)
      .map((element) => element.closest("[data-tile-name]")?.getAttribute("data-tile-name"))
      .find((name) => name && name !== drag.name);
    if (target) moveTile(drag.name, target);
  };

  const handlePointerEnd = () => {
    clearPress();
    if (drag) setDrag(null);
  };

  const openSheet = (project: PortfolioProject) => {
    // A real drag suppresses the click that follows pointer-up.
    if (movedEnough.current) return;
    setSelected(project);
  };

  const removeCustom = (name: string) => {
    persistCustom(customItems.filter((c) => c.name !== name));
    persistOrder(allProjects.filter((p) => p.name !== name));
  };

  const resetOrder = () => {
    persistCustom([]);
    setOrderOverride([]);
    try {
      window.localStorage.removeItem(ORDER_STORAGE_KEY);
      window.localStorage.removeItem(CUSTOM_STORAGE_KEY);
    } catch {
      /* private mode */
    }
  };

  const addProject = (form: HTMLFormElement) => {
    const data = new FormData(form);
    const name = String(data.get("name") ?? "").trim();
    if (!name) return;
    const next: PortfolioProject = {
      categories: String(data.get("categories") ?? "")
        .split(",")
        .map((c) => c.trim())
        .filter(Boolean),
      description: String(data.get("description") ?? "").trim(),
      image: String(data.get("image") ?? "").trim(),
      imageAlt: null,
      name,
      role: String(data.get("role") ?? "").trim(),
      url: normalizeUrl(String(data.get("url") ?? "")),
    };
    persistCustom([...customItems.filter((c) => c.name !== name), next]);
    setAddOpen(false);
  };

  const selectedIsExternal = selected ? isExternalUrl(selected.url) : false;

  const dockButtons = systemDockApps.map(({ id, label, Icon, badge }) => (
    <button
      aria-label={`Open ${label}`}
      className={styles.dockIconButton}
      data-system-dock={id}
      key={`dock-${id}`}
      onClick={() => {
        setSelected(null);
        setActiveSystemApp(id);
      }}
      type="button"
    >
      <span className={styles.systemDockIcon} data-app={id}>
        <Icon aria-hidden="true" size={30} strokeWidth={2.15} />
      </span>
      {badge ? <span className={styles.dockBadge}>{badge}</span> : null}
    </button>
  ));

  return (
    <div className={styles.root} ref={rootRef}>
      <PortfolioIntro onFinish={finishIntro} />
      {!deferHeavyMedia ? (
        <>
          <div aria-hidden="true" className={styles.liquidEtherBackground}>
            {hardwareWebGL && !reducedMotion ? (
              <LiquidEther
                autoDemo
                autoIntensity={2.2}
                autoSpeed={0.5}
                colors={["#5227FF", "#7A4DFF", "#B497CF"]}
                cursorSize={100}
                maxDevicePixelRatio={1.25}
                mouseForce={20}
                persistence={0.75}
              />
            ) : (
              <div className={styles.liquidEtherFallback} />
            )}
          </div>
          <div aria-hidden="true" className={styles.particleRaysBackground}>
            <ParticleRays
              angle={0}
              color="#9b5cff"
              hoverRadius={0.15}
              intensity={0.82}
              intro
              introDuration={1.8}
              length={1.05}
              originX={0.5}
              particleColor="#d6b8ff"
              particleCount={11000}
              particleSize={0.95}
              rayCount={13}
              rippleSpeed={1.05}
              rippleStrength={0.9}
              sparkle={0.9}
              speed={0.9}
              spread={1.05}
            />
          </div>
        </>
      ) : null}
      <header className={styles.siteHeader}>
        <a aria-label="WZRD.tech home" className={styles.logo} href="/">
          <img alt="WZRD.tech" className={styles.logoImage} src={WORDMARK} />
        </a>
        <button
          aria-expanded={menuOpen}
          aria-label="Toggle navigation"
          aria-pressed={menuOpen}
          className={styles.menuButton}
          data-open={menuOpen}
          onClick={() => setMenuOpen((value) => !value)}
          ref={menuButtonRef}
          type="button"
        >
          <span aria-hidden="true" className={styles.menuButtonLine} />
          <span aria-hidden="true" className={styles.menuButtonLine} />
        </button>
      </header>

      <div
        aria-hidden={!menuOpen}
        aria-label="Portfolio chapters"
        aria-modal={menuOpen || undefined}
        className={styles.menuOverlay}
        data-open={menuOpen}
        ref={bubbleMenuRef}
        role="dialog"
      >
        <nav aria-label="Chapters" className={styles.menuNav}>
          <div className={styles.menuRows}>
            {[chapterBubbles.slice(0, 3), chapterBubbles.slice(3)].map((row, rowIndex) => (
              <ul className={`${styles.menuList} ${rowIndex === 0 ? styles.menuRowTop : ""}`} key={rowIndex}>
                {row.map((item) => (
                  <li className={styles.menuCell} key={item.label}>
                    <a
                      aria-label={item.label}
                      className={styles.bubbleLink}
                      href={item.href}
                      onClick={closeMenu}
                      style={
                        {
                          "--bubble-bg": item.bg,
                          "--bubble-delay": item.delay,
                          "--bubble-hover-bg": item.hoverBg,
                          "--bubble-rot": item.rot,
                          "--bubble-scale": menuOpen ? "1" : "0",
                        } as CSSProperties
                      }
                      {...(item.href.startsWith("https://") ? { rel: "noopener", target: "_top" } : {})}
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </nav>
      </div>

      <main className={styles.main}>
        <section aria-label="Project gallery" className={styles.gallery}>
          <div className={styles.phoneStage}>
            <Iphone3D enabled={!deferHeavyMedia} onRevealStart={startPhoneIntro}>
              <div className={styles.phoneScreen}>
                <div aria-hidden="true" className={styles.phoneStatusBar}>
                  <span>9:41</span>
                  <span className={styles.phoneIsland} />
                  <span className={styles.phoneSignals}>5G ▰</span>
                </div>
                <div className={styles.phoneContentScroll}>
                  {editing ? (
                    <div className={styles.phoneEditBar}>
                      <span>Drag icons to arrange.</span>
                      <div>
                        <button className={styles.editButton} onClick={resetOrder} type="button">
                          Reset
                        </button>
                        <button className={styles.doneButton} onClick={() => setEditing(false)} type="button">
                          Done
                        </button>
                      </div>
                    </div>
                  ) : null}
                  <div className={styles.controls}>
            <label className={styles.searchLabel} htmlFor="portfolio-search">
              Search projects
            </label>
            <input
              autoComplete="off"
              className={styles.search}
              id="portfolio-search"
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Name, role, description, or category"
              type="search"
              value={query}
            />
            <div aria-label="Filter by category" className={styles.filters} role="group">
              {categories.map((c) => (
                <button
                  aria-pressed={category === c}
                  className={styles.filterButton}
                  data-active={category === c}
                  key={c}
                  onClick={() => setCategory(c)}
                  type="button"
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          {visible.length === 0 ? (
            <p className={styles.empty}>No projects match that search.</p>
          ) : (
            <ul
              aria-label="Projects"
              className={styles.homeGrid}
              data-editing={editing}
              ref={gridRef}
            >
              {visible.map((project) => {
                const isCustom = customItems.some((c) => c.name === project.name);
                const isDragging = drag?.name === project.name;
                return (
                  <li className={styles.cell} key={project.name}>
                    <button
                      aria-describedby={tipId(project.name)}
                      aria-haspopup="dialog"
                      aria-label={project.name}
                      className={styles.appTile}
                      data-dragging={isDragging || undefined}
                      data-micro
                      data-tile-name={project.name}
                      onClick={() => openSheet(project)}
                      onContextMenu={(e) => {
                        e.preventDefault();
                        setEditing(true);
                      }}
                      onKeyDown={(e) => {
                        if (editing && (e.key === "ArrowLeft" || e.key === "ArrowRight")) {
                          e.preventDefault();
                          const dir = e.key === "ArrowRight" ? 1 : -1;
                          const idx = allProjects.findIndex((p) => p.name === project.name);
                          const swap = allProjects[idx + dir];
                          if (swap) moveTile(project.name, swap.name);
                        }
                      }}
                      onPointerCancel={handlePointerEnd}
                      onPointerDown={(e) => handlePointerDown(e, project.name)}
                      onPointerLeave={clearPress}
                      onPointerMove={handlePointerMove}
                      onPointerUp={handlePointerEnd}
                      style={
                        isDragging
                          ? { transform: `translate(${drag.x}px, ${drag.y}px) scale(1.1)` }
                          : undefined
                      }
                      type="button"
                    >
                      <span className={styles.iconWrap}>
                        <ProjectImage
                          alt={project.imageAlt ?? project.name}
                          className={styles.appIcon}
                          imageClassName={styles.appIconImage}
                          name={project.name}
                          src={project.image}
                        />
                      </span>
                      <span className={styles.appLabel}>{project.name}</span>
                      <span aria-hidden="true" className={styles.tooltip} id={tipId(project.name)}>
                        <span className={styles.tooltipName}>{project.name}</span>
                        {project.role ? (
                          <span className={styles.tooltipRole}>{project.role}</span>
                        ) : null}
                      </span>
                    </button>
                    {editing && isCustom ? (
                      <span
                        aria-label={`Remove ${project.name}`}
                        className={styles.deleteBadge}
                        onClick={(e) => {
                          e.stopPropagation();
                          removeCustom(project.name);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            removeCustom(project.name);
                          }
                        }}
                        role="button"
                        tabIndex={0}
                      >
                        ×
                      </span>
                    ) : null}
                  </li>
                );
              })}
              <li className={styles.cell}>
                <button
                  aria-haspopup="dialog"
                  aria-label="Add a project"
                  className={styles.addTile}
                  onClick={() => setAddOpen(true)}
                  type="button"
                >
                  <span className={styles.addTilePlus}>+</span>
                  <span aria-hidden="true" className={styles.tooltip}>
                    <span className={styles.tooltipName}>Add app</span>
                  </span>
                </button>
              </li>
            </ul>
          )}
          {editing ? (
            <p className={styles.editNote}>
              Hold an icon to jiggle mode — drag to rearrange, × removes apps you added.
            </p>
          ) : (
            <p className={styles.editNote}>
              Hold any icon to rearrange it like a home screen — it remembers your layout.
            </p>
          )}
                </div>

                <div className={styles.phoneDockShell}>
                  {hardwareWebGL ? (
                    <GlassSurface
                      adaptive={false}
                      borderRadius={27}
                      brightness={1.04}
                      className={styles.phoneDockGlass}
                      depth={18}
                      dispersion={0.1}
                      elasticity={0.72}
                      followPointer
                      frost={12}
                      height="100%"
                      intro={false}
                      refraction={1}
                      saturation={1.08}
                      shadow={0.42}
                      shine={1.18}
                      tint="#ffffff"
                      tintOpacity={0.13}
                      width="100%"
                    >
                      <div aria-label="System app dock" className={styles.phoneDockContent}>
                        {dockButtons}
                      </div>
                    </GlassSurface>
                  ) : (
                    <div aria-label="System app dock" className={styles.phoneDockFallback}>
                      {dockButtons}
                    </div>
                  )}
                </div>

                <AnimatePresence>
                  {phoneIntroActive ? (
                    <motion.video
                      animate={{ opacity: 1 }}
                      aria-hidden="true"
                      autoPlay
                      className={styles.phoneIntroVideo}
                      disablePictureInPicture
                      exit={{ opacity: 0 }}
                      initial={{ opacity: 0 }}
                      muted
                      onEnded={() => setPhoneIntroActive(false)}
                      onError={() => setPhoneIntroActive(false)}
                      playsInline
                      preload="auto"
                      src={PHONE_INTRO_VIDEO}
                      transition={{ duration: 0.85, ease: "easeOut" }}
                    />
                  ) : null}
                </AnimatePresence>

                <AnimatePresence>
                  {activeSystemApp ? (
                    <motion.div
                      animate={{ opacity: 1, scale: 1 }}
                      className={styles.systemAppLayer}
                      data-system-app-layer={activeSystemApp}
                      exit={{ opacity: 0, scale: 0.94 }}
                      initial={{ opacity: 0, scale: 0.94 }}
                      transition={{ type: "spring", stiffness: 360, damping: 32 }}
                    >
                      {activeSystemApp === "music" ? (
                        <MusicApp albums={portfolioAlbums} onClose={() => setActiveSystemApp(null)} />
                      ) : (
                        <SystemUtilityApp
                          app={activeSystemApp}
                          onClose={() => setActiveSystemApp(null)}
                          projects={allProjects}
                        />
                      )}
                      <button
                        aria-label="Return to home screen"
                        className={styles.iphoneHomeBar}
                        onClick={() => setActiveSystemApp(null)}
                        type="button"
                      />
                    </motion.div>
                  ) : null}
                </AnimatePresence>

                <AnimatePresence>
                  {selected ? (
                    <motion.div
                      animate={{ opacity: 1 }}
                      className={styles.phoneSheetBackdrop}
                      exit={{ opacity: 0 }}
                      initial={{ opacity: 0 }}
                      onClick={() => setSelected(null)}
                    >
                      <motion.article
                        aria-label={`${selected.name} project details`}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        className={styles.phoneSheet}
                        exit={{ opacity: 0, y: 34, scale: 0.96 }}
                        initial={{ opacity: 0, y: 46, scale: 0.96 }}
                        onClick={(event) => event.stopPropagation()}
                        aria-modal="true"
                        role="dialog"
                        transition={{ type: "spring", stiffness: 330, damping: 30 }}
                      >
                        <div aria-hidden="true" className={styles.sheetGrabber} />
                        <button
                          aria-label={`Close ${selected.name}`}
                          className={styles.sheetClose}
                          onClick={() => setSelected(null)}
                          type="button"
                        >
                          ×
                        </button>
                        <div className={styles.sheetTop}>
                          <ProjectImage
                            alt={selected.imageAlt ?? selected.name}
                            className={styles.dialogIcon}
                            imageClassName={styles.dialogIconImage}
                            name={selected.name}
                            src={selected.image}
                          />
                          <div className={styles.sheetHeading}>
                            <h3 className={styles.dialogTitle}>{selected.name}</h3>
                            {selected.role ? <p className={styles.dialogRole}>{selected.role}</p> : null}
                            {selected.categories.length > 0 ? (
                              <p className={styles.dialogCategory}>{selected.categories.join(" · ")}</p>
                            ) : null}
                          </div>
                        </div>
                        {selected.description ? (
                          <p className={styles.dialogDescription}>{selected.description}</p>
                        ) : null}
                        {selected.categories.length > 0 ? (
                          <ul aria-label="Categories" className={styles.dialogTags}>
                            {selected.categories.map((c) => (
                              <li className={styles.dialogTag} key={c}>
                                {c}
                              </li>
                            ))}
                          </ul>
                        ) : null}
                        {selected.url ? (
                          <a
                            className={styles.openPill}
                            href={selected.url}
                            {...(selectedIsExternal ? { rel: "noopener noreferrer", target: "_blank" } : {})}
                          >
                            Open project ↗
                          </a>
                        ) : null}
                      </motion.article>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </div>
            </Iphone3D>
          </div>
        </section>

        <section aria-labelledby="portfolio-title" className={styles.hero}>
          <div className={styles.heroCopy}>
            <h1 className={styles.heroTitle} id="portfolio-title">
              <span className={styles.heroTitleLine}>GRATITUD3/</span>
              <span className={styles.heroTitleLine}>
                Avi Nav Rao<span className={styles.heroStar}>*</span>
              </span>
            </h1>
            <div className={styles.identity}>
              <span className={styles.avatarWrap}>
                <img alt="Avi Nav Rao" className={styles.avatar} src="/portfolio/avi-rao.webp" />
              </span>
              <span className={styles.identityName}>Avi Nav Rao</span>
              <span aria-hidden="true" className={styles.identityDot}>
                ●
              </span>
              <span className={styles.identityEns}>GRATITUD3.ETH</span>
            </div>
            <div className={styles.bio}>
              <p className={styles.bioLine}>
                AI engineer and product builder specializing in production agent systems, generative AI applications, and full-stack AI product development.
              </p>
              <p className={styles.bioLine}>
                Experienced building and launching autonomous agent platforms with tool use, computer access, approval workflows, and multi-channel interfaces, reaching thousands of users.
              </p>
              <p className={styles.bioLine}>
                Strong expertise in TypeScript, React, Python, agent orchestration, evaluation, and red-teaming.
              </p>
              <p className={styles.bioLine}>
                Proven ability to take AI products from concept to production while collaborating with leading AI infrastructure companies and contributing to open-source tooling.
              </p>
            </div>
          </div>
          <div className={styles.heroArt}>
            <ProfileCard
              avatarUrl="/portfolio/avi-rao.webp"
              backdropColor="#17141f"
              className={styles.profileCard}
              emailUrl="mailto:gratitude@5-dee.com"
              enableMobileTilt={false}
              enableTilt
              glare={0.45}
              handle="gratitud3"
              holo={0.72}
              intro
              meetingUrl="https://cal.com/5deestudios/wzrd.tech-onboarding-call"
              name="Avi Nav Rao"
              parallax={7}
              phoneUrl="mailto:gratitude@5-dee.com?subject=Phone%20call%20request"
              radius={18}
              showUserInfo
              status="Available"
              theme="dark"
              tiltStrength={10}
              title="Cognitive Architect"
            />
          </div>
        </section>

        <section aria-labelledby="capabilities-title" className={styles.capabilities}>
          <div className={styles.capabilitiesHeader}>
            <div>
              <div className={styles.sectionKicker}>Capabilities / Living Systems</div>
              <h2 className={styles.capabilitiesTitle} id="capabilities-title">
                29x Award-Winning Venture Studio
              </h2>
            </div>
          </div>
          <MagicBento
            clickEffect
            columns={4}
            enableBorderGlow
            enableMagnetism
            enableSpotlight
            enableStars
            enableTilt
            gap={14}
            glowColor="#a78bfa"
            intro
            items={capabilityItems}
            particleCount={18}
            radius={22}
            rowHeight={210}
            spotlightRadius={320}
            textAutoHide={false}
            theme="dark"
          />
        </section>

        <HeroVideo video={portfolioHeroVideo} />
        <PhotoGallery photos={portfolioPhotos} />
      </main>

      <HomeClosingFooter mode={hardwareWebGL && !reducedMotion ? "full" : "off"} />

      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className={styles.dialogContent}>
          <DialogHeader className={styles.dialogHeader}>
            <DialogTitle className={styles.dialogTitle}>Add app</DialogTitle>
          </DialogHeader>
          <form className={styles.addForm} onSubmit={(e) => { e.preventDefault(); addProject(e.currentTarget); }}>
            <label className={styles.fieldLabel}>
              Name
              <input className={styles.fieldInput} name="name" required type="text" />
            </label>
            <label className={styles.fieldLabel}>
              Role
              <input className={styles.fieldInput} name="role" type="text" />
            </label>
            <label className={styles.fieldLabel}>
              Image URL
              <input className={styles.fieldInput} name="image" placeholder="https://…" type="text" />
            </label>
            <label className={styles.fieldLabel}>
              Project URL
              <input className={styles.fieldInput} name="url" placeholder="https://…" type="text" />
            </label>
            <label className={styles.fieldLabel}>
              Description
              <textarea className={styles.fieldArea} name="description" rows={3} />
            </label>
            <label className={styles.fieldLabel}>
              Categories
              <input className={styles.fieldInput} name="categories" placeholder="Comma-separated" type="text" />
            </label>
            <div className={styles.formActions}>
              <button className={styles.cancelButton} onClick={() => setAddOpen(false)} type="button">
                Cancel
              </button>
              <button className={styles.saveButton} type="submit">
                Add app
              </button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

    </div>
  );
}
