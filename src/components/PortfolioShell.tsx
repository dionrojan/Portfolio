"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowDownRight,
  ArrowUpRight,
  FolderOpen,
  Mail,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import TextType from "./TextType";
import LatticeLoader from "./LatticeLoader";
import { GitHubIcon } from "./GitHubIcon";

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
  const lockRef = useRef(false);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    setIsDesktop(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const goToSection = useCallback(
    (nextIndex: number, explicitForward?: boolean) => {
      const wrapped = (nextIndex + SECTIONS.length) % SECTIONS.length;
      if (wrapped === section || lockRef.current) return;
      const forward =
        explicitForward !== undefined ? explicitForward : wrapped > section;
      lockRef.current = true;
      setTransitionVec(getTransitionVector(section, wrapped, forward));
      setSection(wrapped);
      window.setTimeout(() => {
        lockRef.current = false;
      }, 1400);
    },
    [section]
  );

  // Always land cleanly at section 0 (Intro) when opening or replaying the folder
  const handleOpenPortfolio = () => {
    if (window.location.hash) {
      window.history.replaceState(null, "", window.location.pathname);
    }
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    setTransitionVec(getTransitionVector(0, 1, true));
    setSection(0);
    setOpened(true);
  };

  const handleReplayFolder = () => {
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    setTransitionVec(getTransitionVector(1, 0, false));
    setSection(0);
    setOpened(false);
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
    <main className="relative h-screen w-full overflow-hidden bg-[#070709] text-[#ececef]">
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
              speed={0.1}
              pulseSpeed={2}
              pulseDensity={0.5}
              cableCount={56}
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
            gridSize={18}
            accentColor="#f4f4f6"
            midColor="#52525b"
            baseColor="#070709"
            maxHeight={1.65}
            interactive={true}
          />
        )}
      </motion.div>

      <div className="pointer-events-none fixed inset-0 z-0 portfolio-bg-vignette" />

      <AnimatePresence>
        {!opened && (
          <FolderIntro key="intro" onOpened={handleOpenPortfolio} />
        )}
      </AnimatePresence>

      {/* Fixed minimal navigation */}
      <motion.div
        className="relative z-10 flex h-screen flex-col"
        initial={false}
        animate={{ opacity: opened ? 1 : 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      >
        <header className="relative z-30 shrink-0 border-b border-white/[0.07] bg-[#070709]/65 backdrop-blur-md">
          <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6 sm:px-10">
            <button
              type="button"
              onClick={() => goToSection(0)}
              className="flex items-center gap-2 text-sm font-medium tracking-tight text-zinc-100 transition hover:text-white cursor-pointer"
            >
              <FolderOpen
                className="h-4 w-4 text-zinc-300"
                suppressHydrationWarning
              />
              <span>Dion</span>
            </button>

            <nav className="hidden items-center gap-7 text-xs font-medium text-zinc-400 sm:flex">
              {SECTIONS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => goToSection(s.id)}
                  className={`transition cursor-pointer ${
                    section === s.id ? "text-white" : "hover:text-white"
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </nav>

            <button
              type="button"
              onClick={handleReplayFolder}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 font-mono text-[11px] text-zinc-300 transition hover:border-white/30 hover:text-white cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" suppressHydrationWarning />
              Replay Folder
            </button>
          </div>
        </header>

        {/* Minimal right-edge section indicator */}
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

        {/* Full-viewport animated stage holding the 3 sections */}
        <div className="relative flex-1 overflow-hidden">
          <AnimatePresence initial={false} custom={transitionVec}>
            {opened && section === 0 && (
              <motion.section
                key="section-intro"
                custom={transitionVec}
                variants={sectionVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                className="absolute inset-0 flex items-center justify-center overflow-y-auto"
                style={{ transformOrigin: "center center", willChange: "transform, opacity" }}
              >
                <div className="relative mx-auto grid w-full max-w-6xl items-center gap-10 px-6 py-8 sm:px-10 lg:min-h-[540px] lg:grid-cols-[1.15fr_0.85fr] lg:gap-12">
                  <div className="space-y-7">
                    <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.05] px-3.5 py-1 font-mono text-[11px] tracking-wide text-zinc-200 backdrop-blur-sm">
                      <Sparkles className="h-3 w-3" suppressHydrationWarning />
                      <span>CS Student · Open to learning &amp; collaborations</span>
                    </div>

                    <div className="space-y-4">
                      <h1 className="min-h-[150px] text-4xl font-semibold tracking-[-0.03em] text-white sm:min-h-[210px] sm:text-6xl sm:leading-[1.06]">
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
                      <p className="max-w-xl text-base leading-relaxed text-zinc-400 sm:text-lg">
                        A computer science student crafting local-first desktop
                        tools, Linux audio utilities, and interactive web
                        experiences—tinkering between Java, Python, and modern
                        React.
                      </p>
                    </div>

                    <div className="relative z-20 flex flex-wrap items-center gap-3.5 pt-1">
                      <button
                        type="button"
                        onClick={() => goToSection(1)}
                        className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-medium text-[#09090b] transition hover:bg-zinc-200 cursor-pointer"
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
                        className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-5 py-2.5 text-sm font-medium text-zinc-200 backdrop-blur-sm transition hover:border-white/30 hover:bg-white/[0.08] hover:text-white"
                      >
                        <GitHubIcon className="h-4 w-4" />
                        GitHub
                      </a>
                    </div>
                  </div>

                  {/* Spacer column for right-side Lanyard */}
                  <div className="relative h-[420px] w-full lg:pointer-events-none lg:h-[500px]">
                    {!isDesktop && (
                      <Lanyard
                        frontImage="/profile.jpg"
                        imageFit="cover"
                        cardColor="#141417"
                        strapColor="#111114"
                        metal="silver"
                        finish="glossy"
                        orientation="portrait"
                        cornerRadius={0.28}
                        size={0.62}
                        anchor="center"
                        strapLength={0.48}
                        strapWidth={0.65}
                        breeze={0.35}
                        interactive={true}
                        intro={true}
                      />
                    )}
                    <p className="pointer-events-none absolute right-0 bottom-2 left-0 text-center font-mono text-[10px] uppercase tracking-[0.22em] text-zinc-500">
                      Drag or click card to flip
                    </p>
                  </div>

                  {/* Full-width desktop Lanyard layer moved to section root so strap anchors to navbar */}
                </div>

                {/* Desktop Lanyard anchored directly to top edge under navbar */}
                {isDesktop && (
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
                className="absolute inset-0 flex items-center justify-center overflow-y-auto"
                style={{ transformOrigin: "center center", willChange: "transform, opacity" }}
              >
                <div className="mx-auto w-full max-w-6xl space-y-10 px-6 py-10 sm:px-10">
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

                  <ProjectsFolderReveal />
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
                className="absolute inset-0 flex items-center justify-center overflow-y-auto"
                style={{ transformOrigin: "center center", willChange: "transform, opacity" }}
              >
                <div className="mx-auto w-full max-w-6xl space-y-10 px-6 py-10 sm:px-10">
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
                className="absolute inset-0 flex items-center justify-center overflow-y-auto"
                style={{ transformOrigin: "center center", willChange: "transform, opacity" }}
              >
                <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-6 py-10 sm:px-10">
                  <div className="grid gap-10 rounded-2xl border border-white/10 bg-[#0b0b0e]/65 p-7 backdrop-blur-md lg:grid-cols-[1.15fr_0.85fr] lg:p-10">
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
                            className="rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 font-mono text-xs text-zinc-200"
                          >
                            {item}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col items-start justify-between gap-6 rounded-2xl border border-white/15 bg-gradient-to-br from-[#141418]/85 to-[#09090c]/90 p-7 backdrop-blur-md sm:flex-row sm:items-center sm:p-10">
                    <div className="space-y-2">
                      <p className="font-mono text-[11px] uppercase tracking-[0.26em] text-zinc-500">
                        04 / Contact
                      </p>
                      <h2 className="text-2xl font-semibold tracking-tight text-white">
                        Want to collaborate or chat?
                      </h2>
                      <p className="max-w-lg text-sm text-zinc-400">
                        Check out my code on GitHub or drop a message. (We can
                        wire up your real email address or a contact form
                        whenever you&apos;re ready.)
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-3">
                      <a
                        href="https://github.com/dionrojan"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-medium text-[#09090b] transition hover:bg-zinc-200"
                      >
                        <GitHubIcon className="h-4 w-4" />
                        github.com/dionrojan
                      </a>
                      <a
                        href="mailto:hello@example.com"
                        className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.05] px-5 py-2.5 text-sm font-medium text-zinc-200 transition hover:border-white/30 hover:text-white"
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
