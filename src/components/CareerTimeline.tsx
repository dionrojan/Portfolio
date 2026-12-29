"use client";

import React, {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  ChevronDown,
  Code2,
  CornerDownRight,
  Gamepad2,
  GitBranch,
  Globe,
  GraduationCap,
  Pause,
  Play,
  Sparkles,
  Terminal,
} from "lucide-react";
import { GitHubIcon } from "./GitHubIcon";

interface CareerNode {
  value: string;
  label: string;
  date: string;
  lang: string;
  summary: string;
  badge: string;
  repoUrl?: string;
  icon: React.ReactNode;
}

interface CareerSemester {
  id: string;
  label: string;
  period: string;
  sgpa: string;
  summary: string;
  children: CareerNode[];
}

const CAREER_DATA: CareerSemester[] = [
  {
    id: "sem-1",
    label: "Sem 1 · Foundations",
    period: "Late 2025 – Jan 2026",
    sgpa: "9.25",
    summary:
      "Started my Computer Science degree, learned core programming fundamentals, and pushed my very first repository to understand Git & GitHub.",
    children: [
      {
        value: "s1-sgpa",
        label: "SGPA · 9.25",
        date: "Sem 1",
        lang: "10-point scale",
        badge: "Academics",
        summary:
          "Scored 9.25 SGPA in Semester 1—strong foundation across core engineering and programming coursework.",
        icon: <GraduationCap className="h-3.5 w-3.5" suppressHydrationWarning />,
      },
      {
        value: "first-test",
        label: "first-test",
        date: "Jan 26, 2026",
        lang: "Git",
        badge: "First Commit",
        summary:
          "My first repository created to learn Git basics, commits, branching, and pushing code to GitHub.",
        repoUrl: "https://github.com/dionrojan/first-test",
        icon: <GitBranch className="h-3.5 w-3.5" suppressHydrationWarning />,
      },
    ],
  },
  {
    id: "sem-2",
    label: "Sem 2 · Web & Games",
    period: "Apr 2026 – Jul 2026",
    sgpa: "9.14",
    summary:
      "Explored front-end fundamentals (HTML & CSS) and jumped into 2D game prototyping with GDScript in Godot.",
    children: [
      {
        value: "s2-sgpa",
        label: "SGPA · 9.14",
        date: "Sem 2",
        lang: "10-point scale",
        badge: "Academics",
        summary:
          "Scored 9.14 SGPA in Semester 2 while building early web and game prototypes.",
        icon: <GraduationCap className="h-3.5 w-3.5" suppressHydrationWarning />,
      },
      {
        value: "shooter-game",
        label: "Shooter-game",
        date: "Apr 14, 2026",
        lang: "GDScript",
        badge: "Game Proto",
        summary:
          "Early 2D shooter game prototype exploring game loops, sprites, and GDScript logic.",
        repoUrl: "https://github.com/dionrojan/Shooter-game-clear-code-",
        icon: <Gamepad2 className="h-3.5 w-3.5" suppressHydrationWarning />,
      },
      {
        value: "web-lab-1",
        label: "web-lap-project1",
        date: "May 13, 2026",
        lang: "CSS",
        badge: "Lab Build",
        summary: "Structured web lab project practicing responsive layouts and CSS styling.",
        repoUrl: "https://github.com/dionrojan/web-lap-project1",
        icon: <Globe className="h-3.5 w-3.5" suppressHydrationWarning />,
      },
      {
        value: "tourism-web",
        label: "tourism-prototype",
        date: "May 16, 2026",
        lang: "HTML",
        badge: "Prototype",
        summary: "Early multi-section tourism website prototype built with semantic HTML.",
        repoUrl: "https://github.com/dionrojan/toursium-websit-prototype",
        icon: <Globe className="h-3.5 w-3.5" suppressHydrationWarning />,
      },
      {
        value: "prototype-game",
        label: "prototype_game",
        date: "Jul 12, 2026",
        lang: "GDScript",
        badge: "Experiment",
        summary: "Follow-up game mechanics prototype refining movement and scene architecture.",
        repoUrl: "https://github.com/dionrojan/prototype_game",
        icon: <Gamepad2 className="h-3.5 w-3.5" suppressHydrationWarning />,
      },
    ],
  },
  {
    id: "sem-3",
    label: "Sem 3 · DSA, OOP & Apps",
    period: "Sep 2026 – Oct 2026",
    sgpa: "9.41",
    summary:
      "Tackled Data Structures, OOP in Java, Computer Organization, and hackathon-style full-stack prototypes in TypeScript & JavaScript.",
    children: [
      {
        value: "s3-sgpa",
        label: "SGPA · 9.41",
        date: "Sem 3",
        lang: "10-point scale",
        badge: "Academics",
        summary:
          "Scored 9.41 SGPA in Semester 3—highest so far across DSA, OOP in Java, and COA coursework.",
        icon: <GraduationCap className="h-3.5 w-3.5" suppressHydrationWarning />,
      },
      {
        value: "medicurve",
        label: "MediCurve",
        date: "Sep 15, 2026",
        lang: "TypeScript",
        badge: "Hackathon",
        summary: "TypeScript web prototype built during my move into typed frontend development.",
        repoUrl: "https://github.com/dionrojan/MediCurve",
        icon: <Code2 className="h-3.5 w-3.5" suppressHydrationWarning />,
      },
      {
        value: "loadconnect",
        label: "LoadConnect",
        date: "Sep 26, 2026",
        lang: "JavaScript",
        badge: "Prototype",
        summary:
          "Peer-to-peer logistics concept connecting long-haul drivers with local merchants.",
        repoUrl: "https://github.com/dionrojan/LoadConnect",
        icon: <Code2 className="h-3.5 w-3.5" suppressHydrationWarning />,
      },
      {
        value: "campus-olx",
        label: "campus_OLX",
        date: "Oct 20, 2026",
        lang: "Java",
        badge: "Course Project",
        summary:
          "Combined Data Structures and OOP campus marketplace project built in Java.",
        repoUrl: "https://github.com/dionrojan/campus_OLX",
        icon: <Terminal className="h-3.5 w-3.5" suppressHydrationWarning />,
      },
    ],
  },
  {
    id: "sem-4",
    label: "Sem 4 · Current",
    period: "Nov 2026 – Present",
    sgpa: "In Progress",
    summary:
      "Currently in Semester 4—shipping local-first Linux desktop tools, exploring PipeWire audio DSP, contributing to UI redesigns, and crafting this 3D portfolio.",
    children: [
      {
        value: "s4-sgpa",
        label: "SGPA · In Progress",
        date: "Sem 4",
        lang: "10-point scale",
        badge: "Academics",
        summary:
          "Currently in Semester 4—previous semester average (S1–S3) is 9.27 / 10.0.",
        icon: <GraduationCap className="h-3.5 w-3.5" suppressHydrationWarning />,
      },
      {
        value: "lookaway-pause",
        label: "lookaway-pause",
        date: "Nov 30, 2026",
        lang: "Python",
        badge: "Shipped",
        summary:
          "Attention-aware media controller that pauses & rewinds videos when you look away—100% local via MediaPipe, PySide6, and an MV3 extension.",
        repoUrl: "https://github.com/dionrojan/lookaway-pause",
        icon: <Sparkles className="h-3.5 w-3.5" suppressHydrationWarning />,
      },
      {
        value: "adaptive-eq",
        label: "AdaptiveEQ",
        date: "Dec 15, 2026",
        lang: "Python",
        badge: "In Progress",
        summary:
          "Linux audio utility that detects the current song and adapts EasyEffects / PipeWire EQ presets automatically.",
        repoUrl: "https://github.com/dionrojan/AdaptiveEQ",
        icon: <Terminal className="h-3.5 w-3.5" suppressHydrationWarning />,
      },
      {
        value: "kallanum-policeum",
        label: "kallanum-policeum",
        date: "Dec 20, 2026",
        lang: "Fork · PR",
        badge: "UI Redesign",
        summary: "Collaborative UI redesign fork prepared for pull request updates.",
        repoUrl: "https://github.com/dionrojan/kallanum-policeum",
        icon: <GitBranch className="h-3.5 w-3.5" suppressHydrationWarning />,
      },
      {
        value: "portfolio",
        label: "Portfolio",
        date: "Dec 25, 2026",
        lang: "TypeScript",
        badge: "Live Build",
        summary:
          "Interactive Next.js, Three.js, and WebGL2 portfolio featuring a 3D folder intro, physics lanyard, and zigzag stage transitions.",
        repoUrl: "https://github.com/dionrojan/Portfolio",
        icon: <Code2 className="h-3.5 w-3.5" suppressHydrationWarning />,
      },
    ],
  },
];

const PAD = 6;
const MARK = 16;
const ROW_H = 34;
const INDENT = 38;
const TRUNK = 14;
const RADIUS = 10;

interface CardTransitionVector {
  enterX: string;
  enterY: string;
  exitX: string;
  exitY: string;
}

/**
 * Mirrors the 4-section zigzag shrink-slide-expand choreography:
 * alternates diagonal entry/exit corners on every step.
 */
const getCardVector = (step: number): CardTransitionVector => {
  const enterFromLeft = step % 2 === 0;
  return {
    enterX: enterFromLeft ? "-55%" : "55%",
    enterY: "38%",
    exitX: enterFromLeft ? "55%" : "-55%",
    exitY: "-38%",
  };
};

const cardVariants = {
  initial: (v: CardTransitionVector) => ({
    scale: 0.84,
    x: v.enterX,
    y: v.enterY,
    opacity: 0,
  }),
  animate: (v: CardTransitionVector) => ({
    scale: [0.84, 0.84, 1],
    x: [v.enterX, "0%", "0%"],
    y: [v.enterY, "0%", "0%"],
    opacity: [0, 1, 1],
    transition: {
      delay: 0.2,
      duration: 0.64,
      times: [0, 0.62, 1],
      ease: [0.32, 0, 0.18, 1] as const,
    },
  }),
  exit: (v: CardTransitionVector) => ({
    scale: [1, 0.84, 0.84],
    x: ["0%", "0%", v.exitX],
    y: ["0%", "0%", v.exitY],
    opacity: [1, 0.92, 0],
    transition: {
      duration: 0.62,
      times: [0, 0.36, 1],
      ease: [0.32, 0, 0.18, 1] as const,
    },
  }),
};

export default function CareerTimeline() {
  // Build flat chronological sequence: Sem 1 SGPA → Sem 1 projects → Sem 2 SGPA → ...
  const sequence = useMemo(
    () =>
      CAREER_DATA.flatMap((sem, semIndex) =>
        sem.children.map((kid) => ({ semIndex, value: kid.value }))
      ),
    []
  );

  const [stepIndex, setStepIndex] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);
  const [open, setOpen] = useState<Set<number>>(() => new Set([0]));
  const [active, setActive] = useState<string>(sequence[0].value);

  const navRef = useRef<HTMLElement>(null);
  const treeCardRef = useRef<HTMLDivElement>(null);
  const treeScrollRef = useRef<HTMLDivElement>(null);
  const heads = useRef<(HTMLButtonElement | null)[]>([]);
  const itemRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const markerRef = useRef<HTMLSpanElement>(null);

  // On mobile, start cleanly at the top when entering Career, then gently scroll down after
  // the zigzag transition finishes so both the tree and full description card are clearly visible.
  useEffect(() => {
    if (window.matchMedia("(min-width: 1024px)").matches) return;
    const card = treeCardRef.current;
    const scroller = card?.closest("section");
    if (!card || !scroller) return;
    scroller.scrollTop = 0;

    const timer = window.setTimeout(() => {
      const sRect = scroller.getBoundingClientRect();
      const cRect = card.getBoundingClientRect();
      const targetTop = Math.max(0, scroller.scrollTop + (cRect.top - sRect.top) - 14);
      scroller.scrollTo({ top: targetTop, behavior: "smooth" });
    }, 1380);
    return () => window.clearTimeout(timer);
  }, []);

  // Smoothly center the currently selected semester item inside the tree viewport
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const container = treeScrollRef.current;
      const btn = itemRefs.current[active];
      if (!container || !btn) return;
      const cRect = container.getBoundingClientRect();
      const bRect = btn.getBoundingClientRect();
      const currentOffset = bRect.top - cRect.top + container.scrollTop;
      const targetTop = Math.max(
        0,
        currentOffset - cRect.height / 2 + bRect.height / 2
      );
      container.scrollTo({ top: targetTop, behavior: "smooth" });
    }, 240);
    return () => window.clearTimeout(timer);
  }, [active, open]);

  // Automatic step-by-step cycling through every semester & item
  useEffect(() => {
    if (!autoPlay) return;
    const timer = window.setInterval(() => {
      setStepIndex((prev) => {
        const next = (prev + 1) % sequence.length;
        const target = sequence[next];
        setOpen(new Set([target.semIndex]));
        setActive(target.value);
        return next;
      });
    }, 2200);
    return () => window.clearInterval(timer);
  }, [autoPlay, sequence]);

  const handleManualToggle = (i: number) => {
    setAutoPlay(false);
    const next = new Set(open);
    if (next.has(i)) next.delete(i);
    else next.add(i);
    setOpen(next);
  };

  const handleManualSelect = (value: string) => {
    setAutoPlay(false);
    setActive(value);
    const idx = sequence.findIndex((item) => item.value === value);
    if (idx >= 0) setStepIndex(idx);
  };

  const activeSection = CAREER_DATA.findIndex((sem) =>
    sem.children.some((kid) => kid.value === active)
  );
  const markerShown = activeSection >= 0 && open.has(activeSection);

  useLayoutEffect(() => {
    const place = (glide: boolean) => {
      const m = markerRef.current;
      const el = heads.current[activeSection];
      if (!m) return;
      const on = markerShown && el;
      if (!glide) m.style.transition = "none";
      if (on) m.style.top = `${el.offsetTop + (el.offsetHeight - MARK) / 2}px`;
      m.toggleAttribute("data-on", Boolean(on));
      if (!glide) {
        void m.offsetHeight;
        m.style.transition = "";
      }
    };
    place(true);
    let first = true;
    const ro = new ResizeObserver(() => {
      if (first) {
        first = false;
        return;
      }
      place(false);
    });
    if (navRef.current) ro.observe(navRef.current);
    return () => ro.disconnect();
  }, [activeSection, markerShown]);

  const selectedSemester =
    CAREER_DATA.find((sem) => sem.children.some((kid) => kid.value === active)) ??
    CAREER_DATA[CAREER_DATA.length - 1];
  const selectedProject =
    selectedSemester.children.find((kid) => kid.value === active) ??
    selectedSemester.children[0];

  const r = Math.max(0, Math.min(RADIUS, ROW_H / 2 - 2, INDENT - TRUNK - 8));
  const endX = Math.max(TRUNK, INDENT - 8);
  const rowY = (k: number) => PAD + k * ROW_H + ROW_H / 2;
  const branch = (k: number) =>
    `M ${TRUNK} ${rowY(k) - r} A ${r} ${r} 0 0 0 ${TRUNK + r} ${rowY(k)} H ${endX}`;
  const reach = (k: number) =>
    `M ${TRUNK} 0 V ${rowY(k) - r} A ${r} ${r} 0 0 0 ${TRUNK + r} ${rowY(k)} H ${endX}`;
  const length = (k: number) =>
    rowY(k) - r + (Math.PI * r) / 2 + (endX - TRUNK - r);

  return (
    <div className="grid items-start gap-5 sm:gap-7 lg:grid-cols-[310px_1fr] lg:gap-14">
      {/* Borderless frosted blur behind the original flowing BranchedMenu tree */}
      <div
        ref={treeCardRef}
        className="relative z-10 w-full rounded-2xl bg-[#09090c]/58 p-4 backdrop-blur-xl lg:p-5"
      >
        <div className="mb-2 flex items-center justify-between gap-2 pl-1">
          <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-zinc-500">
            {stepIndex + 1} / {sequence.length}
          </span>
          <button
            type="button"
            onClick={() => setAutoPlay((prev) => !prev)}
            className="inline-flex h-[28px] cursor-pointer items-center gap-1.5 rounded-[11px] bg-[#242426] px-2.5 font-mono text-[10px] font-medium leading-none tracking-[-0.01em] text-[#fafafa] transition-[background-color,transform] duration-150 hover:bg-[#2e2e32] active:scale-[0.965]"
          >
            {autoPlay ? (
              <>
                <Pause className="h-2.5 w-2.5" suppressHydrationWarning />
                Pause
              </>
            ) : (
              <>
                <Play className="h-2.5 w-2.5" suppressHydrationWarning />
                Auto
              </>
            )}
          </button>
        </div>

        <div
          ref={treeScrollRef}
          data-tree-scroll="1"
          className="no-scrollbar max-h-[30vh] overflow-y-auto py-3 sm:max-h-[42vh] lg:max-h-[54vh]"
          style={{
            maskImage:
              "linear-gradient(to bottom, transparent 0%, black 14%, black 86%, transparent 100%)",
            WebkitMaskImage:
              "linear-gradient(to bottom, transparent 0%, black 14%, black 86%, transparent 100%)",
          }}
        >
        <nav
          ref={navRef}
          aria-label="Career semester timeline"
          className="relative flex w-full flex-col pl-4 tracking-[-0.015em] leading-[1.2] text-[#f5f5f5] before:absolute before:top-2 before:bottom-0 before:left-0 before:w-0.5 before:rounded-[1px] before:[background:linear-gradient(to_bottom,#3f3f46_0%,#3f3f46_60%,transparent_100%)] before:content-['']"
          style={
            {
              "--bm-draw": "320ms",
              "--bm-fold": "280ms",
            } as CSSProperties
          }
        >
          <span
            ref={markerRef}
            className="absolute -top-px left-0 z-[1] h-4 w-0.5 rounded-[1px] bg-white opacity-0 transition-[top,opacity] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] data-[on]:opacity-100"
            aria-hidden="true"
          />

          {CAREER_DATA.map((sem, i) => {
            const isOpen = open.has(i);
            const bodyH = PAD * 2 + sem.children.length * ROW_H;

            return (
              <div
                key={sem.id}
                className="group/section flex flex-col"
                data-open={isOpen ? "" : undefined}
              >
                <button
                  ref={(el) => {
                    heads.current[i] = el;
                  }}
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => handleManualToggle(i)}
                  className="flex cursor-pointer items-center justify-between gap-2 rounded-md border-0 bg-transparent py-2.5 text-left text-[14px] font-medium text-zinc-400 outline-none transition-colors hover:text-white group-data-[open]/section:text-white"
                >
                  <div className="flex flex-col gap-0.5">
                    <span>{sem.label}</span>
                    <span className="font-mono text-[10px] font-normal text-zinc-500">
                      {sem.period}
                    </span>
                  </div>
                  <ChevronDown
                    className="h-4 w-4 shrink-0 opacity-60 transition-transform duration-200 group-data-[open]/section:rotate-180"
                    suppressHydrationWarning
                  />
                </button>

                <div className="grid [grid-template-rows:0fr] [transition:grid-template-rows_var(--bm-fold)_cubic-bezier(0.23,1,0.32,1)] group-data-[open]/section:[grid-template-rows:1fr]">
                  <div className="min-h-0 overflow-hidden">
                    <div
                      aria-hidden={!isOpen}
                      className="relative py-1.5"
                      style={{ height: bodyH }}
                    >
                      {/* GlideSelect-inspired single sliding highlight pill */}
                      {(() => {
                        const activeChildIdx = sem.children.findIndex(
                          (kid) => kid.value === active
                        );
                        return (
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute right-0 rounded-lg bg-white/[0.1] [transition:transform_220ms_cubic-bezier(0.23,1,0.32,1),opacity_160ms_ease]"
                            style={{
                              top: PAD,
                              left: INDENT,
                              height: ROW_H - 2,
                              transform: `translateY(${Math.max(0, activeChildIdx) * ROW_H + 1}px)`,
                              opacity: activeChildIdx >= 0 ? 1 : 0,
                            }}
                          />
                        );
                      })()}

                      <svg
                        className="pointer-events-none absolute top-0 left-0 overflow-visible opacity-0 transition-opacity duration-200 group-data-[open]/section:opacity-100 group-data-[open]/section:delay-75"
                        width={INDENT}
                        height={bodyH}
                        aria-hidden="true"
                        suppressHydrationWarning
                      >
                        <path
                          className="fill-none stroke-zinc-700 [stroke-width:1.5] [stroke-linecap:round] [stroke-linejoin:round]"
                          d={`M ${TRUNK} 0 V ${rowY(sem.children.length - 1) - r}`}
                        />
                        {sem.children.map((kid, k) => (
                          <path
                            key={kid.value}
                            className="fill-none stroke-zinc-700 [stroke-width:1.5] [stroke-linecap:round] [stroke-linejoin:round]"
                            d={branch(k)}
                          />
                        ))}
                        {sem.children.map((kid, k) => (
                          <path
                            key={kid.value}
                            className="fill-none stroke-white [stroke-width:1.5] [stroke-linecap:round] [stroke-linejoin:round] [transition:stroke-dashoffset_var(--bm-draw)_cubic-bezier(0.23,1,0.32,1)]"
                            d={reach(k)}
                            style={{
                              strokeDasharray: length(k),
                              strokeDashoffset: kid.value === active ? 0 : length(k),
                            }}
                          />
                        ))}
                      </svg>

                      {sem.children.map((kid) => {
                        const isActive = kid.value === active;
                        return (
                          <button
                            key={kid.value}
                            ref={(el) => {
                              itemRefs.current[kid.value] = el;
                            }}
                            type="button"
                            data-active={isActive ? "" : undefined}
                            tabIndex={isOpen ? 0 : -1}
                            onClick={() => handleManualSelect(kid.value)}
                            className="relative z-[1] flex w-full cursor-pointer items-center gap-2 rounded-lg border-0 bg-transparent pr-2 text-left text-[13px] text-zinc-400 outline-none transition-colors hover:text-zinc-100 data-[active]:font-medium data-[active]:text-white"
                            style={{
                              height: ROW_H,
                              paddingLeft: INDENT + 8,
                            }}
                          >
                            <span className="inline-flex flex-none opacity-80">
                              {kid.icon}
                            </span>
                            <span className="truncate">{kid.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </nav>
        </div>
      </div>

      {/* Right column: Zigzag shrink-slide-expand stage matching PortfolioShell sections */}
      <div className="relative min-h-[340px] sm:min-h-[300px]">
        <AnimatePresence initial={false} custom={getCardVector(stepIndex)}>
          <motion.div
            key={selectedProject.value}
            custom={getCardVector(stepIndex)}
            variants={cardVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            style={{ transformOrigin: "center center" }}
            className="absolute inset-x-0 top-0 rounded-2xl border border-white/[0.08] bg-[#16161a]/90 p-1.5 backdrop-blur-xl will-change-transform"
          >
            <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 sm:gap-3 sm:px-4 sm:py-3">
              <div className="flex min-w-0 items-center gap-2 text-xs text-zinc-400">
                <CornerDownRight
                  className="h-3.5 w-3.5 shrink-0 text-zinc-500"
                  suppressHydrationWarning
                />
                <span className="truncate">
                  {selectedSemester.label}{" "}
                  <span className="text-zinc-600">·</span>{" "}
                  <span className="font-semibold text-zinc-100">
                    {selectedProject.label}
                  </span>
                </span>
              </div>

              <span className="shrink-0 rounded-lg border border-white/12 bg-white/[0.06] px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-zinc-200">
                {selectedProject.badge}
              </span>
            </div>

            <div className="flex min-h-[236px] flex-col justify-between gap-5 rounded-xl border border-white/[0.06] bg-[#0e0e11] p-4 sm:min-h-[218px] sm:gap-6 sm:p-5">
              <div className="space-y-3">
                <p className="text-sm leading-relaxed text-zinc-100 sm:text-base">
                  {selectedProject.summary}
                </p>
                <p className="border-t border-white/[0.06] pt-3 text-xs leading-relaxed text-zinc-500">
                  <span className="font-mono uppercase tracking-wider text-zinc-400">
                    Semester context:
                  </span>{" "}
                  {selectedSemester.summary}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md border border-white/[0.09] bg-[#1a1a1f] px-2.5 py-1 font-mono text-[10px] text-zinc-300">
                    {selectedProject.repoUrl
                      ? `Created ${selectedProject.date}`
                      : selectedProject.date}
                  </span>
                  <span className="rounded-md border border-white/[0.09] bg-[#1a1a1f] px-2.5 py-1 font-mono text-[10px] text-zinc-300">
                    {selectedProject.lang}
                  </span>
                </div>

                {selectedProject.repoUrl && (
                  <a
                    href={selectedProject.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#f4f4f6] px-4 py-2 text-xs font-semibold text-[#09090b] transition hover:bg-white active:scale-[0.965]"
                  >
                    <GitHubIcon className="h-3.5 w-3.5" />
                    View Repo
                    <ArrowUpRight className="h-3.5 w-3.5" suppressHydrationWarning />
                  </a>
                )}
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
