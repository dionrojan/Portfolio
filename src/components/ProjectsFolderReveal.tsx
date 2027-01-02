"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Clock, CornerDownRight, Sparkles } from "lucide-react";
import type { GalleryItem } from "./CircularGallery";
import { GitHubIcon } from "./GitHubIcon";

const CircularGallery = dynamic(() => import("./CircularGallery"), {
  ssr: false,
});

export interface ProjectEntry extends GalleryItem {
  id: string;
  lead: string;
  rest: string;
  status: string;
  statusTone: "featured" | "progress" | "wip";
  tags: string[];
  repoUrl?: string;
}

const PROJECT_ENTRIES: ProjectEntry[] = [
  {
    id: "lookaway-pause",
    image: "/cards/lookaway-card.png",
    text: "LookAway Pause",
    lead: "Attention-aware media controller",
    rest: "that pauses and rewinds videos when you look away—running 100% locally via MediaPipe FaceLandmarker.",
    status: "Featured",
    statusTone: "featured",
    tags: ["Python", "PySide6", "MediaPipe", "MV3", "MPRIS"],
    repoUrl: "https://github.com/dionrojan/lookaway-pause",
  },
  {
    id: "adaptive-eq",
    image: "/cards/adaptiveeq-card.png",
    text: "AdaptiveEQ",
    lead: "Linux audio utility",
    rest: "that detects the currently playing song and automatically adapts equalizer settings via EasyEffects & PipeWire.",
    status: "In Progress",
    statusTone: "progress",
    tags: ["Python", "PySide6", "PipeWire", "EasyEffects", "SQLite"],
    repoUrl: "https://github.com/dionrojan/AdaptiveEQ",
  },
  {
    id: "study-lock",
    image: "/cards/studylock-card.png",
    text: "StudyLock",
    lead: "Attention-aware study guard browser extension",
    rest: "built on top of LookAway Pause using local webcam head-pose tracking and MediaPipe WASM FaceLandmarker.",
    status: "Extension",
    statusTone: "featured",
    tags: ["JavaScript", "MV3", "MediaPipe WASM", "WebExtensions"],
    repoUrl: "https://github.com/dionrojan/study-lock",
  },
  {
    id: "open-cluster",
    image: "/cards/opencluster-card.png",
    text: "OpenCluster",
    lead: "Open-source AMOLED Android driving HUD",
    rest: "built in Kotlin and Jetpack Compose for split-screen navigation with an 8-sector G-force meter, compass, and trip telemetry.",
    status: "Android HUD",
    statusTone: "featured",
    tags: ["Kotlin", "Jetpack Compose", "Material 3", "Canvas"],
    repoUrl: "https://github.com/dionrojan/OpenCluster",
  },
  {
    id: "upcoming",
    image: "/cards/wip-card.png",
    text: "Coming Soon",
    lead: "Reserved build slot",
    rest: "for upcoming hackathon prototypes, coursework projects, and future experiments.",
    status: "Queued",
    statusTone: "wip",
    tags: ["TBD"],
  },
];

/**
 * Sideways Projects folder: spine on the left, rounded tabs & opening facing RIGHT
 * with FolderFloat-inspired resting depth lean, dual tilted sheets, and crisp open/close curve.
 */
function ProjectsFolderButton({
  isOpen,
  onClick,
}: {
  isOpen: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-expanded={isOpen}
      aria-label={isOpen ? "Close Projects folder" : "Open Projects folder"}
      className="group relative flex w-[124px] shrink-0 flex-col items-start text-left focus:outline-none cursor-pointer sm:w-[190px] lg:w-[228px]"
      style={{ perspective: "900px" }}
    >
      <div className="relative aspect-[3.08/4.3] w-full">
        {/* Back anodized plate with subtle resting depth lean (inspired by FolderFloat) */}
        <motion.div
          className="h-full w-full origin-left"
          initial={false}
          animate={{ rotateY: isOpen ? 10 : 6 }}
          transition={{
            duration: isOpen ? 0.52 : 0.32,
            ease: [0.23, 1, 0.32, 1],
          }}
        >
          <svg
            viewBox="0 0 308 430"
            className="h-full w-full drop-shadow-[0_24px_42px_rgba(0,0,0,0.72)]"
            aria-hidden="true"
            suppressHydrationWarning
          >
            <defs>
              <linearGradient
                id="proj-side-back"
                x1="0%"
                y1="0%"
                x2="100%"
                y2="100%"
              >
                <stop offset="0%" stopColor="#3f3f46" />
                <stop offset="35%" stopColor="#26262b" />
                <stop offset="100%" stopColor="#141418" />
              </linearGradient>
            </defs>
            <path
              d="M0 0 L248 0 Q268 0 268 20 L268 188 Q268 208 288 214 Q308 220 308 240 L308 408 Q308 430 286 430 L0 430 Z"
              fill="url(#proj-side-back)"
              stroke="rgba(255,255,255,0.16)"
              strokeWidth="1.5"
            />
            <path
              d="M28 28 L40 40 M40 30 L40 40 L30 40"
              stroke="rgba(235,237,242,0.58)"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
            <path
              d="M288 250 L297 265 L292 265 L288 258 L284 265 L279 265 Z"
              fill="rgba(235,237,242,0.65)"
            />
          </svg>
        </motion.div>

        {/* Subtle layered paper cards peeking out with slight tilt (inspired by FolderFloat) */}
        <motion.div
          className="absolute top-[7%] bottom-[7%] left-[12%] w-[72%] rounded-xl border border-white/15 bg-[#121216] shadow-[0_-1px_8px_rgba(0,0,0,0.45)]"
          initial={false}
          animate={{
            x: isOpen ? 24 : 2,
            rotate: isOpen ? 4 : 1.5,
            opacity: isOpen ? 0.92 : 0.72,
          }}
          whileHover={{ x: isOpen ? 28 : 10, rotate: isOpen ? 5 : 3 }}
          transition={{
            duration: isOpen ? 0.52 : 0.32,
            ease: [0.23, 1, 0.32, 1],
          }}
        />
        <motion.div
          className="absolute top-[8%] bottom-[8%] left-[11%] w-[72%] rounded-xl border border-white/12 bg-[#09090c] shadow-[0_-1px_10px_rgba(0,0,0,0.55)]"
          initial={false}
          animate={{
            x: isOpen ? 16 : 0,
            rotate: isOpen ? -3 : -1.5,
            opacity: isOpen ? 0.95 : 0.8,
          }}
          whileHover={{ x: isOpen ? 20 : 6, rotate: isOpen ? -4 : -2.5 }}
          transition={{
            duration: isOpen ? 0.52 : 0.32,
            ease: [0.23, 1, 0.32, 1],
          }}
        />

        {/* Front hinged flap with tactile resting tilt & faster close curve */}
        <motion.div
          className="absolute inset-y-0 left-0 w-[86%] origin-left"
          style={{ transformStyle: "preserve-3d" }}
          initial={false}
          animate={{ rotateY: isOpen ? -38 : -12 }}
          whileHover={{ rotateY: isOpen ? -42 : -22 }}
          transition={{
            duration: isOpen ? 0.52 : 0.32,
            ease: [0.23, 1, 0.32, 1],
          }}
        >
          <svg
            viewBox="0 0 264 430"
            className="h-full w-full drop-shadow-[6px_0_18px_rgba(0,0,0,0.45)]"
            aria-hidden="true"
            suppressHydrationWarning
          >
            <defs>
              <linearGradient
                id="proj-side-front"
                x1="0%"
                y1="0%"
                x2="100%"
                y2="100%"
              >
                <stop offset="0%" stopColor="#1f1f24" />
                <stop offset="50%" stopColor="#141417" />
                <stop offset="100%" stopColor="#0d0d10" />
              </linearGradient>
            </defs>
            <path
              d="M0 0 L204 0 Q224 0 224 20 L224 148 Q224 168 244 174 Q264 180 264 200 L264 410 Q264 430 244 430 L0 430 Z"
              fill="url(#proj-side-front)"
              stroke="rgba(255,255,255,0.14)"
              strokeWidth="1.5"
            />
          </svg>

          <div className="pointer-events-none absolute inset-0 flex flex-col justify-between p-3 pr-5 sm:p-4 sm:pr-7 lg:p-5 lg:pr-8">
            <div className="pt-1.5 sm:pt-3 lg:pt-4">
              <p className="font-mono text-[8px] uppercase tracking-[0.22em] text-zinc-400 sm:text-[9px] lg:text-[10px]">
                Dion
              </p>
              <p className="mt-0.5 text-[17px] font-bold tracking-[-0.04em] text-[#ececef] sm:mt-1 sm:text-[23px] lg:mt-1.5 lg:text-[28px]">
                Projects
              </p>
            </div>
            <div className="flex items-center justify-between font-mono text-[8px] text-zinc-500 sm:text-[9px] lg:text-[10px]">
              <span>{isOpen ? "Close" : "Open"}</span>
              <span>2026</span>
            </div>
          </div>
        </motion.div>
      </div>
    </button>
  );
}

export default function ProjectsFolderReveal({
  onBusyChange,
}: {
  onBusyChange?: (busy: boolean) => void;
}) {
  const [stage, setStage] = useState<"closed" | "open" | "closing">("closed");
  const [activeIndex, setActiveIndex] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const scrollTimerRef = useRef<number | null>(null);
  const busyTimerRef = useRef<number | null>(null);
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(min-width: 1024px)").matches
      : true
  );

  // Preload the 3 small card PNGs on section entry so tapping open never stalls on image decode
  useEffect(() => {
    PROJECT_ENTRIES.forEach((entry) => {
      const img = new window.Image();
      img.src = entry.image;
      img.decode?.().catch(() => {});
    });
  }, []);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    setIsDesktop(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  // Preload the 3 small card PNGs on section entry so tapping open never stalls on image decode
  useEffect(() => {
    PROJECT_ENTRIES.forEach((entry) => {
      const img = new window.Image();
      img.src = entry.image;
      img.decode?.().catch(() => {});
    });
  }, []);

  useEffect(() => {
    return () => {
      if (scrollTimerRef.current !== null) {
        window.clearTimeout(scrollTimerRef.current);
      }
      if (busyTimerRef.current !== null) {
        window.clearTimeout(busyTimerRef.current);
      }
      onBusyChange?.(false);
    };
  }, [onBusyChange]);

  const isOpen = stage === "open";
  const isMounted = stage !== "closed";
  const activeProject = PROJECT_ENTRIES[activeIndex] ?? PROJECT_ENTRIES[0];

  const scrollMobileSection = (toTop: boolean) => {
    if (isDesktop) return;
    if (scrollTimerRef.current !== null) {
      window.clearTimeout(scrollTimerRef.current);
    }
    scrollTimerRef.current = window.setTimeout(() => {
      const el = rootRef.current;
      const scroller = el?.closest("section");
      if (!el || !scroller) return;
      if (toTop) {
        scroller.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }
      const sRect = scroller.getBoundingClientRect();
      const eRect = el.getBoundingClientRect();
      const targetTop = Math.max(0, scroller.scrollTop + (eRect.top - sRect.top) - 14);
      scroller.scrollTo({ top: targetTop, behavior: "smooth" });
    }, toTop ? 80 : 1180);
  };

  const handleToggle = () => {
    if (stage === "closed") {
      onBusyChange?.(true);
      if (busyTimerRef.current !== null) {
        window.clearTimeout(busyTimerRef.current);
      }
      busyTimerRef.current = window.setTimeout(() => {
        onBusyChange?.(false);
      }, 1200);
      setStage("open");
      scrollMobileSection(false);
    } else if (stage === "open") {
      if (busyTimerRef.current !== null) {
        window.clearTimeout(busyTimerRef.current);
      }
      onBusyChange?.(true);
      setStage("closing");
      scrollMobileSection(true);
    }
  };

  const handleCloseComplete = () => {
    setStage("closed");
    onBusyChange?.(false);
  };

  return (
    <motion.div
      ref={rootRef}
      className="relative grid items-start gap-4 sm:gap-8 lg:grid-cols-[235px_1fr] lg:gap-16"
      initial={false}
      animate={{ y: isDesktop ? (isOpen ? -18 : 26) : 0 }}
      transition={
        isOpen
          ? { duration: 0.92, ease: [0.32, 0, 0.18, 1] }
          : { duration: 0.85, ease: [0.32, 0, 0.18, 1] }
      }
    >
      {/* Left side: Compact row on mobile, vertical column with desktop glide on lg+ */}
      <div className="relative z-30 flex flex-row items-center gap-4 lg:flex-col lg:items-start lg:gap-3 lg:pt-8">
        <ProjectsFolderButton isOpen={isMounted} onClick={handleToggle} />
        <p className="font-mono text-[11px] leading-relaxed text-zinc-400 lg:text-zinc-500">
          {isOpen ? (
            <>
              <span className="lg:hidden">Swipe cards · tap folder to close</span>
              <span className="hidden lg:inline">
                Drag or scroll cards · click folder to close
              </span>
            </>
          ) : stage === "closing" ? (
            "Tucking cards back in..."
          ) : (
            <>
              <span className="lg:hidden">Tap folder to open</span>
              <span className="hidden lg:inline">Click folder to open</span>
            </>
          )}
        </p>
      </div>

      {/* Right side: Fixed min-height on desktop; responsive min-height on mobile */}
      <div className="relative min-h-[430px] w-full sm:min-h-[540px] lg:min-h-[572px]">
        {isMounted && (
          <div className="relative flex flex-col">
            <div className="relative h-[228px] w-full sm:h-[320px] lg:h-[360px]">
              <CircularGallery
                items={PROJECT_ENTRIES}
                bend={2.8}
                textColor="#ececef"
                borderRadius={0.07}
                scrollSpeed={1.9}
                scrollEase={0.06}
                itemSize={0.92}
                itemAspect={0.78}
                gap={0.28}
                wave={0.85}
                fadeEdges={0.14}
                shadow={isDesktop ? 0.35 : 0}
                dpr={isDesktop ? 1.5 : 1.15}
                grayscale={false}
                showTitles={true}
                snap={true}
                openOnClick={true}
                intro={true}
                closing={stage === "closing"}
                onCloseComplete={handleCloseComplete}
                onActiveChange={setActiveIndex}
              />
            </div>

            {/* Nested dark-glass description card: slides up cleanly without heavy mobile blur compositing */}
            <motion.div
              className="mt-3 rounded-2xl border border-white/[0.08] bg-[#16161a]/96 p-1.5 lg:bg-[#16161a]/90 lg:shadow-[0_24px_54px_rgba(0,0,0,0.65)] lg:backdrop-blur-xl"
              initial={{ opacity: 0, y: 40 }}
              animate={{
                opacity: isOpen ? 1 : 0,
                y: isOpen ? 0 : 40,
              }}
              transition={
                isOpen
                  ? { duration: 0.9, delay: 0.28, ease: [0.32, 0, 0.18, 1] }
                  : { duration: 0.52, ease: [0.32, 0, 0.18, 1] }
              }
            >
              {/* Top header bar */}
              <div className="flex items-center justify-between gap-3 px-3.5 py-2.5">
                <div className="flex items-center gap-2 text-xs text-zinc-400">
                  <CornerDownRight
                    className="h-3.5 w-3.5 text-zinc-500"
                    suppressHydrationWarning
                  />
                  <span className="inline-flex items-baseline gap-2.5">
                    <span>Project</span>
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.span
                        key={`hdr-${activeProject.id}`}
                        initial={{ opacity: 0, filter: "blur(2px)" }}
                        animate={{ opacity: 1, filter: "blur(0px)" }}
                        exit={{ opacity: 0, filter: "blur(2px)" }}
                        transition={{ duration: 0.13, ease: [0.23, 1, 0.32, 1] }}
                        className="text-[14px] font-semibold tracking-[-0.01em] text-zinc-100"
                      >
                        {activeProject.text}
                      </motion.span>
                    </AnimatePresence>
                  </span>
                </div>

                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={`badge-${activeProject.id}`}
                    initial={{ opacity: 0, filter: "blur(2px)" }}
                    animate={{ opacity: 1, filter: "blur(0px)" }}
                    exit={{ opacity: 0, filter: "blur(2px)" }}
                    transition={{ duration: 0.13, ease: [0.23, 1, 0.32, 1] }}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-medium ${
                      activeProject.statusTone === "featured"
                        ? "bg-violet-500/20 text-violet-200"
                        : activeProject.statusTone === "progress"
                          ? "bg-amber-500/18 text-amber-200"
                          : "bg-white/[0.07] text-zinc-400"
                    }`}
                  >
                    {activeProject.statusTone === "featured" ? (
                      <Sparkles className="h-3 w-3" suppressHydrationWarning />
                    ) : (
                      <Clock className="h-3 w-3" suppressHydrationWarning />
                    )}
                    {activeProject.status}
                  </motion.span>
                </AnimatePresence>
              </div>

              {/* Inner recessed content box: flexible min-height on mobile so nothing clips, fixed h-[142px] on sm+ */}
              <div className="relative flex min-h-[168px] flex-col justify-between gap-4 rounded-xl border border-white/[0.06] bg-[#0e0e11] p-4 sm:h-[142px] sm:min-h-0">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={activeProject.id}
                    initial={{ opacity: 0, y: 4, filter: "blur(3px)" }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    exit={{ opacity: 0, y: -4, filter: "blur(3px)" }}
                    transition={{ duration: 0.16, ease: [0.23, 1, 0.32, 1] }}
                    className="flex flex-1 flex-col justify-between gap-4"
                  >
                    <p className="max-w-xl text-sm leading-relaxed text-zinc-300">
                      {activeProject.lead} {activeProject.rest}
                    </p>

                    <div className="flex flex-wrap items-center justify-between gap-3">
                      {/* Minimal borderless stack labels — trailing separator keeps wrapped items flush-left aligned */}
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5 font-mono text-[11px] leading-none text-zinc-400">
                        {activeProject.tags.map((tag, i) => (
                          <span key={tag} className="inline-flex items-center">
                            <span>{tag}</span>
                            {i < activeProject.tags.length - 1 && (
                              <span
                                aria-hidden="true"
                                className="ml-2 text-zinc-600"
                              >
                                ·
                              </span>
                            )}
                          </span>
                        ))}
                      </div>

                      {/* Crisp white action button restored; muted dark slot has no stroke */}
                      {activeProject.repoUrl ? (
                        <a
                          href={activeProject.repoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#f4f4f6] px-4 py-2 text-xs font-semibold text-[#09090b] transition hover:bg-white active:scale-[0.965]"
                        >
                          <GitHubIcon className="h-3.5 w-3.5" />
                          GitHub
                          <ArrowUpRight className="h-3.5 w-3.5" suppressHydrationWarning />
                        </a>
                      ) : (
                        <span className="inline-flex h-[40px] shrink-0 items-center justify-center rounded-[15px] bg-[#1a1a1d] px-4 text-[13px] font-medium leading-none tracking-[-0.02em] text-zinc-500">
                          Coming Soon
                        </span>
                      )}
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </motion.div>
          </div>
        )}
      </div>
    </motion.div>
  );
}
