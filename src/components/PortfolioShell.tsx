"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  FolderOpen,
  Mail,
} from "lucide-react";
import TextType from "./TextType";
import LatticeLoader from "./LatticeLoader";
import { GitHubIcon } from "./GitHubIcon";
import { StackIcon } from "./StackIcons";

const LightTunnel = dynamic(() => import("./LightTunnel"), {
  ssr: false,
});

const GridRiseBackground = dynamic(() => import("./GridRiseBackground"), {
  ssr: false,
});

const ProjectsFolderReveal = dynamic(() => import("./ProjectsFolderReveal"), {
  ssr: false,
});

const CareerTimeline = dynamic(() => import("./CareerTimeline"), {
  ssr: false,
});

const Lanyard = dynamic(() => import("./Lanyard"), {
  ssr: false,
});

const DevPerfMonitor = dynamic(() => import("./DevPerfMonitor"), {
  ssr: false,
});

const FolderIntro = dynamic(() => import("./FolderIntro"), {
  ssr: false,
  loading: () => (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#070709]">
      <LatticeLoader
        label="Loading"
        pattern="orbit"
        grid={3}
        shape="round"
        color="#e4e4e7"
        cellSize={6}
        gap={3}
        fontSize={13}
        showTimer={false}
      />
    </div>
  ),
});

const STACK = [
  "Python",
  "Java",
  "Spring Boot",
  "TypeScript",
  "React / Next.js",
  "Three.js",
  "Linux / Fedora KDE",
  "Git & GitHub",
];

const SECTIONS = [
  { id: 0, label: "Intro" },
  { id: 1, label: "Projects" },
  { id: 2, label: "Career" },
  { id: 3, label: "About & Contact" },
];

interface TransitionVector {
  enterX: string;
  enterY: string;
  exitX: string;
  exitY: string;
}

/**
 * Zigzag choreographed transitions across all 4 looping sections:
 * - Intro → Projects (0→1): exits up-right, enters bottom-left.
 * - Projects → Career (1→2): exits up-left, enters bottom-right.
 * - Career → About & Contact (2→3): exits up-right, enters bottom-left.
 * - About & Contact → Intro (3→0): exits up-left, enters bottom-right.
 */
const getTransitionVector = (
  from: number,
  to: number,
  forward: boolean
): TransitionVector => {
  // Forward leg alternates cleanly even when looping 2 → 0:
  // 0 → 1 (leg 0): exits up-right, enters bottom-left
  // 1 → 2 (leg 1): exits up-left, enters bottom-right
  // 2 → 0 (leg 2): exits up-right, enters bottom-left
  const leg = forward ? from : to;
  const enterFromLeft = leg % 2 === 0;

  if (forward) {
    return {
      enterX: enterFromLeft ? "-72%" : "72%",
      enterY: "58%",
      exitX: enterFromLeft ? "72%" : "-72%",
      exitY: "-58%",
    };
  }
  return {
    enterX: enterFromLeft ? "72%" : "-72%",
    enterY: "-58%",
    exitX: enterFromLeft ? "-72%" : "72%",
    exitY: "58%",
  };
};

const sectionVariants = {
  initial: (v: TransitionVector) => ({
    scale: 0.8,
    x: v.enterX,
    y: v.enterY,
    opacity: 0,
  }),
  animate: (v: TransitionVector) => ({
    scale: [0.8, 0.8, 1],
    x: [v.enterX, "0%", "0%"],
    y: [v.enterY, "0%", "0%"],
    opacity: [0, 1, 1],
    transition: {
      delay: 0.38,
      duration: 0.98,
      times: [0, 0.64, 1],
      ease: [0.32, 0, 0.18, 1] as const,
    },
  }),
  exit: (v: TransitionVector) => ({
    scale: [1, 0.8, 0.8],
    x: ["0%", "0%", v.exitX],
    y: ["0%", "0%", v.exitY],
    opacity: [1, 0.95, 0],
    transition: {
      duration: 0.95,
      times: [0, 0.38, 1],
      ease: [0.32, 0, 0.18, 1] as const,
    },
  }),
};

export default function PortfolioShell() {
  const [opened, setOpened] = useState(false);
  const [section, setSection] = useState(0);
  const [transitionVec, setTransitionVec] = useState<TransitionVector>(() =>
    getTransitionVector(0, 1, true)
  );
  const [isDesktop, setIsDesktop] = useState(true);
  const [showLanyard, setShowLanyard] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [isProjectsBusy, setIsProjectsBusy] = useState(false);
  const [hasSwiped, setHasSwiped] = useState(false);
  const lockRef = useRef(false);
  const swipeRef = useRef<{
    x: number;
    y: number;
    ignored: boolean;
    atTop: boolean;
    atBottom: boolean;
  } | null>(null);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    setIsDesktop(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  // Stagger Lanyard mount after folder opens AND after returning to Intro so
  // page transition + PBR/physics setup never compete on the same frames.
  useEffect(() => {
    if (!opened || section !== 0 || isTransitioning) {
      setShowLanyard(false);
      return;
    }
    const timer = window.setTimeout(() => setShowLanyard(true), 180);
    return () => window.clearTimeout(timer);
  }, [opened, section, isTransitioning]);

  const goToSection = useCallback(
    (nextIndex: number, explicitForward?: boolean) => {
      const wrapped = (nextIndex + SECTIONS.length) % SECTIONS.length;
      if (wrapped === section || lockRef.current) return;
      const forward =
        explicitForward !== undefined ? explicitForward : wrapped > section;
      lockRef.current = true;
      setHasSwiped(true);
      setIsTransitioning(true);
      setTransitionVec(getTransitionVector(section, wrapped, forward));
      setSection(wrapped);
      window.setTimeout(() => {
        lockRef.current = false;
        setIsTransitioning(false);
      }, 1400);
    },
    [section]
  );

  // Always land cleanly at section 0 (Intro) when opening the folder, pausing GridRise briefly
  // so the FolderIntro exit + GridRise fade-in + Lanyard mount never compete on frames.
  const handleOpenPortfolio = () => {
    if (window.location.hash) {
      window.history.replaceState(null, "", window.location.pathname);
    }
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    setTransitionVec(getTransitionVector(0, 1, true));
    setSection(0);
    setIsTransitioning(true);
    setOpened(true);
    window.setTimeout(() => {
      setIsTransitioning(false);
    }, 680);
  };

  // Smooth looping wheel & arrow-key navigation across the 3 full-viewport sections
  useEffect(() => {
    if (!opened) return;

    const onWheel = (e: WheelEvent) => {
      // Allow CircularGallery carousel to consume horizontal/wheel scrolling when hovered
      const target = e.target as HTMLElement | null;
      if (target?.closest(".circular-gallery")) return;

      if (Math.abs(e.deltaY) < 28) return;
      if (lockRef.current) return;

      if (e.deltaY > 0) {
        goToSection(section + 1, true);
      } else if (e.deltaY < 0) {
        goToSection(section - 1, false);
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest(".circular-gallery")) return;
      if (e.key === "ArrowDown" || e.key === "PageDown") {
        e.preventDefault();
        goToSection(section + 1, true);
      } else if (e.key === "ArrowUp" || e.key === "PageUp") {
        e.preventDefault();
        goToSection(section - 1, false);
      }
    };

    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [opened, section, goToSection]);

  return (
    <main className="relative h-dvh w-full overflow-hidden bg-[#070709] text-[#ececef]">
      {/* Intro background: LightTunnel behind the 3D folder */}
      <AnimatePresence>
        {!opened && (
          <motion.div
            key="intro-bg"
            className="pointer-events-none fixed inset-0 z-0"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          >
            <LightTunnel
              cableColor="#c8cdd9"
              pulseColor="#ffffff"
              speed={isDesktop ? 0.1 : 0.08}
              pulseSpeed={2}
              pulseDensity={0.5}
              cableCount={isDesktop ? 56 : 28}
              dpr={isDesktop ? 1.25 : 0.85}
              grain={isDesktop}
              glow={isDesktop ? 1 : 0.7}
              brightness={0.95}
              opacity={0.85}
              mouseInteraction={true}
              mouseStrength={0.1}
              clickSurge={true}
              intro={true}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Homepage background: monochrome white/silver Grid Rise matching the 3D folder intro */}
      <motion.div
        className="pointer-events-none fixed inset-0 z-0"
        initial={false}
        animate={{ opacity: opened ? 0.62 : 0 }}
        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
      >
        {opened && (
          <GridRiseBackground
            gridSize={isDesktop ? 18 : 12}
            dpr={isDesktop ? [1, 1.25] : 1}
            accentColor="#f4f4f6"
            midColor="#52525b"
            baseColor="#070709"
            maxHeight={1.65}
            interactive={true}
            paused={isTransitioning || isProjectsBusy}
          />
        )}
      </motion.div>

      <div className="pointer-events-none fixed inset-0 z-0 portfolio-bg-vignette" />

      <AnimatePresence>
        {!opened && (
          <FolderIntro key="intro" onOpened={handleOpenPortfolio} />
        )}
      </AnimatePresence>

      {/* Local dev-only desktop performance bar (never shown on phones or Vercel production) */}
      {process.env.NODE_ENV === "development" && isDesktop && (
        <DevPerfMonitor
          areaLabel={!opened ? "Folder Intro" : (SECTIONS[section]?.label ?? "Intro")}
          gridState={
            !opened
              ? "off"
              : isTransitioning || isProjectsBusy
                ? "paused"
                : "active"
          }
          foregroundWebGL={
            !opened
              ? "Folder + Tunnel"
              : section === 0 && showLanyard
                ? "Lanyard"
                : section === 1
                  ? "CircularGallery"
                  : "None"
          }
        />
      )}

      {/* Fixed minimal navigation */}
      <motion.div
        className="relative z-10 flex h-dvh flex-col"
        initial={false}
        animate={{ opacity: opened ? 1 : 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      >
        <header className="relative z-30 shrink-0 border-b border-white/[0.07] bg-[#070709]/65 backdrop-blur-md">
          <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:h-16 sm:px-10">
            <button
              type="button"
              onClick={() => goToSection(0)}
              className="flex shrink-0 items-center gap-2 text-sm font-medium tracking-tight text-zinc-100 transition hover:text-white cursor-pointer"
            >
              <FolderOpen
                className="h-4 w-4 text-zinc-300"
                suppressHydrationWarning
              />
              <span>Dion</span>
            </button>

            <nav className="flex items-center gap-3 text-[11px] font-medium whitespace-nowrap text-zinc-400 sm:gap-7 sm:text-xs">
              {SECTIONS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => goToSection(s.id)}
                  className={`transition cursor-pointer ${
                    section === s.id ? "text-white" : "hover:text-white"
                  }`}
                >
                  {s.id === 3 ? (
                    <>
                      <span className="sm:hidden">Contact</span>
                      <span className="hidden sm:inline">{s.label}</span>
                    </>
                  ) : (
                    s.label
                  )}
                </button>
              ))}
            </nav>
          </div>
        </header>

        {/* Minimal right-edge section indicator (desktop/tablet) */}
        {opened && (
          <div
            className="fixed top-1/2 right-4 z-40 hidden -translate-y-1/2 flex-col items-center gap-3 sm:right-6 md:flex"
            aria-label="Section navigation"
          >
            {SECTIONS.map((s) => (
              <button
                key={s.id}
                type="button"
                aria-label={`Go to ${s.label}`}
                onClick={() => goToSection(s.id)}
                className={`rounded-full transition-all cursor-pointer ${
                  section === s.id
                    ? "h-6 w-1.5 bg-white"
                    : "h-1.5 w-1.5 bg-white/30 hover:bg-white/65"
                }`}
              />
            ))}
          </div>
        )}

        {/* Mobile bottom thumb-swipe indicator (md:hidden) matching portfolio's matte squircle & glass aesthetic */}
        {opened && (
          <div
            className="fixed bottom-4 left-1/2 z-40 flex w-max max-w-[calc(100vw-2rem)] -translate-x-1/2 flex-col items-center gap-2 md:hidden"
            aria-label="Section navigation"
          >
            <AnimatePresence>
              {!hasSwiped && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 4 }}
                  transition={{ duration: 0.35 }}
                  className="pointer-events-none flex items-center justify-center gap-2 whitespace-nowrap rounded-[13px] bg-[#16161a]/92 px-3 py-1.5 font-mono text-[10px] tracking-wide text-zinc-300 backdrop-blur-md"
                >
                  <span className="relative h-[2px] w-6 shrink-0 overflow-hidden rounded-full bg-white/15">
                    <motion.span
                      className="absolute top-0 left-0 h-full w-2.5 rounded-full bg-white"
                      animate={{ x: [14, -4], opacity: [0.2, 1, 1, 0.2] }}
                      transition={{
                        duration: 1.45,
                        repeat: Infinity,
                        ease: "easeInOut",
                      }}
                    />
                  </span>
                  <span>
                    Swipe or scroll{" "}
                    <span className="text-zinc-500">·</span>{" "}
                    <span className="text-zinc-100">
                      {SECTIONS[(section + 1) % SECTIONS.length].id === 3
                        ? "Contact"
                        : SECTIONS[(section + 1) % SECTIONS.length].label}
                    </span>
                  </span>
                </motion.div>
              )}
            </AnimatePresence>

            <div
              className="flex items-center gap-2 rounded-[15px] border border-white/[0.08] bg-[#16161a]/92 p-1.5 pl-3 backdrop-blur-md"
              onTouchStart={(e) => {
                if (e.touches.length !== 1) return;
                swipeRef.current = {
                  x: e.touches[0].clientX,
                  y: e.touches[0].clientY,
                  ignored: false,
                  atTop: false,
                  atBottom: false,
                };
              }}
              onTouchEnd={(e) => {
                const start = swipeRef.current;
                swipeRef.current = null;
                if (!start || e.changedTouches.length !== 1) return;
                const dx = e.changedTouches[0].clientX - start.x;
                if (Math.abs(dx) < 36) return;
                if (dx < 0) goToSection(section + 1, true);
                else goToSection(section - 1, false);
              }}
            >
              <div className="flex items-center gap-1.5 pr-1">
                {SECTIONS.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    aria-label={`Go to ${s.label}`}
                    onClick={() => goToSection(s.id)}
                    className={`rounded-[1px] transition-all cursor-pointer ${
                      section === s.id
                        ? "h-1 w-4 bg-white"
                        : "h-1 w-1.5 bg-white/25"
                    }`}
                  />
                ))}
              </div>

              <button
                type="button"
                onClick={() => goToSection(section + 1, true)}
                className="inline-flex h-[28px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-[11px] bg-[#242426] px-2.5 font-mono text-[10px] font-medium leading-none tracking-[-0.01em] text-[#fafafa] transition-[background-color,transform] duration-150 hover:bg-[#2e2e32] active:scale-[0.965] cursor-pointer"
              >
                <span>
                  {SECTIONS[(section + 1) % SECTIONS.length].id === 3
                    ? "Contact"
                    : SECTIONS[(section + 1) % SECTIONS.length].label}
                </span>
                <ArrowRight className="h-3 w-3 text-zinc-400" suppressHydrationWarning />
              </button>
            </div>
          </div>
        )}

        {/* Full-viewport animated stage holding the 4 sections (horizontal swipe + vertical pull-at-edge on mobile) */}
        <div
          className="relative flex-1 overflow-hidden"
          onTouchStart={(e) => {
            if (!opened || e.touches.length !== 1) {
              swipeRef.current = null;
              return;
            }
            const target = e.target as HTMLElement | null;
            const ignored = Boolean(
              target?.closest(".circular-gallery") ||
                target?.closest('[data-tree-scroll="1"]') ||
                document.querySelector('[data-lanyard-grabbing="1"]')
            );
            const scroller = e.currentTarget.querySelector("section");
            const atTop = scroller ? scroller.scrollTop <= 6 : true;
            const atBottom = scroller
              ? scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 10
              : true;
            swipeRef.current = {
              x: e.touches[0].clientX,
              y: e.touches[0].clientY,
              ignored,
              atTop,
              atBottom,
            };
          }}
          onTouchMove={() => {
            if (
              swipeRef.current &&
              !swipeRef.current.ignored &&
              document.querySelector('[data-lanyard-grabbing="1"]')
            ) {
              swipeRef.current.ignored = true;
            }
          }}
          onTouchEnd={(e) => {
            const start = swipeRef.current;
            swipeRef.current = null;
            if (!opened || !start || start.ignored || e.changedTouches.length !== 1) {
              return;
            }
            if (document.querySelector('[data-lanyard-grabbing="1"]')) return;
            const dx = e.changedTouches[0].clientX - start.x;
            const dy = e.changedTouches[0].clientY - start.y;

            // Horizontal swipe anywhere on stage
            if (Math.abs(dx) >= 54 && Math.abs(dx) > Math.abs(dy) * 1.25) {
              if (dx < 0) goToSection(section + 1, true);
              else goToSection(section - 1, false);
              return;
            }

            // Natural mobile vertical scroll-to-next when pulling at top/bottom edge
            if (Math.abs(dy) >= 68 && Math.abs(dy) > Math.abs(dx) * 1.35) {
              if (dy < 0 && start.atBottom) {
                goToSection(section + 1, true);
              } else if (dy > 0 && start.atTop) {
                goToSection(section - 1, false);
              }
            }
          }}
        >
          <AnimatePresence initial={false} custom={transitionVec}>
            {opened && section === 0 && (
              <motion.section
                key="section-intro"
                custom={transitionVec}
                variants={sectionVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                className={`${isTransitioning ? "no-scrollbar " : ""}absolute inset-0 flex items-start justify-center overflow-y-auto pt-0 pb-20 lg:items-center lg:pb-0`}
                style={{ transformOrigin: "center center", willChange: "transform, opacity" }}
              >
                <div className="relative mx-auto w-full max-w-6xl">
                  <div className="relative z-20 mx-auto grid w-full items-center gap-6 px-5 pt-7 pb-6 pointer-events-none sm:px-10 lg:pointer-events-auto lg:min-h-[540px] lg:grid-cols-[1.15fr_0.85fr] lg:gap-12 lg:py-8">
                    <div className="space-y-5 sm:space-y-6 lg:-mt-10">
                      <div className="space-y-3 sm:space-y-4">
                        <h1 className="min-h-[118px] text-[34px] leading-[1.08] font-semibold tracking-[-0.03em] text-white sm:min-h-[210px] sm:text-6xl sm:leading-[1.06]">
                          Hey, I&apos;m Dion.
                          <br />
                          <span className="inline-block text-zinc-400">
                            <TextType
                              key="hero-slogan"
                              as="span"
                              text={[
                                "I turn ideas into\nworking software.",
                                "Less bloat.\nMore craft.",
                                "Local-first tools\n& web experiences.",
                              ]}
                              typingSpeed={46}
                              deletingSpeed={26}
                              pauseDuration={2200}
                              initialDelay={620}
                              cursorStyle="bar"
                              cursorColor="#ececef"
                              typeEffect="fade"
                              loop={true}
                              mistakes={0.18}
                            />
                          </span>
                        </h1>
                        <p className="max-w-xl text-[15px] leading-relaxed text-zinc-400 sm:text-lg">
                          A computer science student crafting local-first desktop
                          tools, Linux audio utilities, and interactive web
                          experiences—tinkering between Java, Python, and modern
                          React.
                        </p>
                      </div>

                      <div className="pointer-events-auto relative z-20 flex flex-wrap items-center gap-3.5 pt-1">
                        <button
                          type="button"
                          onClick={() => goToSection(1)}
                          className="inline-flex h-[46px] cursor-pointer items-center justify-center gap-2 rounded-full bg-white px-5 text-[14px] font-medium text-[#09090b] transition hover:bg-zinc-200 active:scale-[0.965]"
                        >
                          View Projects
                          <ArrowDownRight
                            className="h-4 w-4"
                            suppressHydrationWarning
                          />
                        </button>
                        <a
                          href="https://github.com/dionrojan"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex h-[46px] items-center justify-center gap-2 rounded-[15px] bg-[#242426] px-5 text-[14px] font-medium leading-none tracking-[-0.02em] text-[#fafafa] transition-[background-color,transform] duration-150 hover:bg-[#2e2e32] active:scale-[0.965]"
                        >
                          <GitHubIcon className="h-4 w-4" />
                          GitHub
                        </a>
                      </div>
                    </div>

                    {/* Spacer below buttons on mobile & on right column on desktop */}
                    <div className="pointer-events-none h-[300px] w-full sm:h-[360px] lg:h-[500px]" />
                  </div>

                  {/* Mobile Lanyard anchored at top under navbar; strap runs behind hero text & buttons */}
                  {!isDesktop && showLanyard && (
                    <div className="pointer-events-auto absolute inset-x-0 top-0 z-10 h-[690px] sm:h-[780px]">
                      <Lanyard
                        frontImage="/profile.jpg"
                        imageFit="cover"
                        cardColor="#141417"
                        strapColor="#111114"
                        metal="silver"
                        finish="glossy"
                        orientation="portrait"
                        cornerRadius={0.28}
                        size={0.34}
                        anchor="center"
                        strapLength={1.22}
                        strapWidth={0.62}
                        breeze={0.35}
                        interactive={true}
                        intro={true}
                      />
                    </div>
                  )}
                </div>

                {/* Desktop Lanyard anchored directly to top edge under navbar */}
                {isDesktop && showLanyard && (
                  <div className="pointer-events-auto absolute inset-x-0 top-0 z-10 mx-auto h-[84vh] max-w-6xl">
                    <Lanyard
                      frontImage="/profile.jpg"
                      imageFit="cover"
                      cardColor="#141417"
                      strapColor="#111114"
                      metal="silver"
                      finish="glossy"
                      orientation="portrait"
                      cornerRadius={0.28}
                      size={0.44}
                      anchor="right"
                      strapLength={0.62}
                      strapWidth={0.65}
                      breeze={0.35}
                      interactive={true}
                      intro={true}
                    />
                  </div>
                )}
              </motion.section>
            )}

            {opened && section === 1 && (
              <motion.section
                key="section-projects"
                custom={transitionVec}
                variants={sectionVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                className={`${isTransitioning ? "no-scrollbar " : ""}absolute inset-0 flex items-start justify-center overflow-y-auto pt-2 pb-20 lg:items-center lg:pt-0 lg:pb-0`}
                style={{ transformOrigin: "center center", willChange: "transform, opacity" }}
              >
                <div className="mx-auto w-full max-w-6xl space-y-6 px-5 py-5 sm:space-y-10 sm:px-10 sm:py-10">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                    <div className="space-y-2">
                      <p className="font-mono text-[11px] uppercase tracking-[0.26em] text-zinc-500">
                        01 / Selected Work
                      </p>
                      <h2 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                        Projects
                      </h2>
                    </div>
                    <a
                      href="https://github.com/dionrojan?tab=repositories"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-mono text-xs text-zinc-400 transition hover:text-white"
                    >
                      All repositories
                      <ArrowUpRight
                        className="h-3.5 w-3.5"
                        suppressHydrationWarning
                      />
                    </a>
                  </div>

                  <ProjectsFolderReveal onBusyChange={setIsProjectsBusy} />
                </div>
              </motion.section>
            )}

            {opened && section === 2 && (
              <motion.section
                key="section-career"
                custom={transitionVec}
                variants={sectionVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                className={`${isTransitioning ? "no-scrollbar " : ""}absolute inset-0 flex items-start justify-center overflow-y-auto pt-2 pb-20 lg:items-center lg:pt-0 lg:pb-0`}
                style={{ transformOrigin: "center center", willChange: "transform, opacity" }}
              >
                <div className="mx-auto w-full max-w-6xl space-y-6 px-5 py-5 sm:space-y-10 sm:px-10 sm:py-10">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                    <div className="space-y-2">
                      <p className="font-mono text-[11px] uppercase tracking-[0.26em] text-zinc-500">
                        02 / Journey · Sem 1 — Sem 4
                      </p>
                      <h2 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                        Career
                      </h2>
                    </div>
                    <p className="font-mono text-xs text-zinc-500">
                      Currently in Semester 4 · synced with GitHub dates
                    </p>
                  </div>

                  <CareerTimeline />
                </div>
              </motion.section>
            )}

            {opened && section === 3 && (
              <motion.section
                key="section-about"
                custom={transitionVec}
                variants={sectionVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                className={`${isTransitioning ? "no-scrollbar " : ""}absolute inset-0 flex items-start justify-center overflow-y-auto pt-2 pb-20 lg:items-center lg:pt-0 lg:pb-0`}
                style={{ transformOrigin: "center center", willChange: "transform, opacity" }}
              >
                <div className="mx-auto flex w-full max-w-6xl flex-col gap-5 px-5 py-5 sm:gap-6 sm:px-10 sm:py-10">
                  <div className="grid gap-6 rounded-2xl border border-white/10 bg-[#0b0b0e]/65 p-5 backdrop-blur-md sm:gap-10 sm:p-7 lg:grid-cols-[1.15fr_0.85fr] lg:p-10">
                    <div className="space-y-4">
                      <p className="font-mono text-[11px] uppercase tracking-[0.26em] text-zinc-500">
                        03 / About
                      </p>
                      <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                        Curious student, Linux tinkerer &amp; builder.
                      </h2>
                      <p className="text-sm leading-relaxed text-zinc-400 sm:text-base">
                        I enjoy figuring out how things work underneath—from
                        building privacy-first webcam and audio tools on Fedora
                        KDE to learning backend fundamentals with Java &amp;
                        Spring Boot and crafting interactive frontends with
                        Next.js and Three.js.
                      </p>
                    </div>

                    <div className="space-y-4">
                      <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-zinc-500">
                        Tools &amp; Stack
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {STACK.map((item) => (
                          <span
                            key={item}
                            className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 font-mono text-xs text-zinc-200"
                          >
                            <StackIcon name={item} />
                            <span>{item}</span>
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col items-start justify-between gap-6 rounded-2xl border border-white/15 bg-gradient-to-br from-[#141418]/85 to-[#09090c]/90 p-5 backdrop-blur-md sm:flex-row sm:items-center sm:p-10">
                    <div className="space-y-2">
                      <p className="font-mono text-[11px] uppercase tracking-[0.26em] text-zinc-500">
                        04 / Contact
                      </p>
                      <h2 className="text-2xl font-semibold tracking-tight text-white">
                        Want to collaborate or chat?
                      </h2>
                      <p className="max-w-lg text-sm text-zinc-400">
                        Check out my code on GitHub or send me an email at{" "}
                        <a
                          href="mailto:dionrojan79@gmail.com"
                          className="text-zinc-200 underline decoration-white/25 underline-offset-4 transition hover:text-white"
                        >
                          dionrojan79@gmail.com
                        </a>
                        .
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-3">
                      <a
                        href="https://github.com/dionrojan"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-[46px] items-center justify-center gap-2 rounded-full bg-white px-5 text-[14px] font-medium text-[#09090b] transition hover:bg-zinc-200 active:scale-[0.965]"
                      >
                        <GitHubIcon className="h-4 w-4" />
                        github.com/dionrojan
                      </a>
                      <a
                        href="mailto:dionrojan79@gmail.com"
                        className="inline-flex h-[46px] items-center justify-center gap-2 rounded-[15px] bg-[#242426] px-5 text-[14px] font-medium leading-none tracking-[-0.02em] text-[#fafafa] transition-[background-color,transform] duration-150 hover:bg-[#2e2e32] active:scale-[0.965]"
                      >
                        <Mail className="h-4 w-4" suppressHydrationWarning />
                        Email
                      </a>
                    </div>
                  </div>

                  <footer className="flex flex-wrap items-center justify-between gap-3 pt-2 font-mono text-[11px] text-zinc-500">
                    <span>Dion · 2026</span>
                    <span>Built with Next.js, Three.js &amp; Tailwind CSS</span>
                  </footer>
                </div>
              </motion.section>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </main>
  );
}
