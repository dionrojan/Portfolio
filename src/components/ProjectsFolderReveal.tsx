"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight, X } from "lucide-react";
import type { GalleryItem } from "./CircularGallery";

const CircularGallery = dynamic(() => import("./CircularGallery"), {
  ssr: false,
});

export interface ProjectEntry extends GalleryItem {
  id: string;
  status: string;
  tags: string[];
  repoUrl?: string;
}

const PROJECT_ENTRIES: ProjectEntry[] = [
  {
    id: "lookaway-pause",
    image: "/cards/lookaway-card.png",
    text: "LookAway Pause",
    description:
      "Attention-aware media controller that pauses and rewinds videos when you look away—100% local via MediaPipe FaceLandmarker.",
    status: "Featured",
    tags: ["Python", "PySide6", "MediaPipe", "MV3 Extension", "MPRIS"],
    repoUrl: "https://github.com/dionrojan/lookaway-pause",
  },
  {
    id: "adaptive-eq",
    image: "/cards/adaptiveeq-card.png",
    text: "AdaptiveEQ",
    description:
      "Linux utility that detects the currently playing song and automatically adapts equalizer settings via EasyEffects & PipeWire.",
    status: "In Progress",
    tags: ["Python", "PySide6", "PipeWire", "EasyEffects", "SQLite"],
    repoUrl: "https://github.com/dionrojan/AdaptiveEQ",
  },
  {
    id: "upcoming",
    image: "/cards/wip-card.png",
    text: "Coming Soon",
    description:
      "Reserved slot for upcoming builds, hackathon prototypes, and coursework experiments.",
    status: "Work in Progress",
    tags: ["TBD"],
  },
];

function GitHubGlyph({ className = "h-3.5 w-3.5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
      suppressHydrationWarning
    >
      <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
    </svg>
  );
}

/**
 * Sideways Projects folder: spine on the left, rounded tabs & opening facing RIGHT
 * so cards visibly arc right out of the folder opening.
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
      className="group relative flex w-[210px] shrink-0 flex-col items-start text-left focus:outline-none cursor-pointer sm:w-[228px]"
      style={{ perspective: "900px" }}
    >
      {/* Portrait silhouette (turned 90° clockwise from the opening folder) */}
      <div className="relative aspect-[3.08/4.3] w-full">
        {/* Back anodized plate with tab on the RIGHT edge */}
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
          {/* Spine on left (x=0), tab protruding on top-right */}
          <path
            d="M0 0 L248 0 Q268 0 268 20 L268 188 Q268 208 288 214 Q308 220 308 240 L308 408 Q308 430 286 430 L0 430 Z"
            fill="url(#proj-side-back)"
            stroke="rgba(255,255,255,0.16)"
            strokeWidth="1.5"
          />
          {/* Corner arrow matching opening folder */}
          <path
            d="M28 28 L40 40 M40 30 L40 40 L30 40"
            stroke="rgba(235,237,242,0.58)"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
          {/* Small delta mark on the right tab */}
          <path
            d="M288 250 L297 265 L292 265 L288 258 L284 265 L279 265 Z"
            fill="rgba(235,237,242,0.65)"
          />
        </svg>

        {/* Subtle dark card edge peeking out to the RIGHT */}
        <motion.div
          className="absolute top-[6%] bottom-[6%] left-[12%] w-[74%] rounded-xl border border-white/15 bg-[#09090c]"
          initial={false}
          animate={{
            x: isOpen ? 24 : 0,
            opacity: isOpen ? 0.92 : 0.72,
          }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        />

        {/* Front hinged flap (hinged on LEFT spine, swings open toward viewer/left) */}
        <motion.div
          className="absolute inset-y-0 left-0 w-[86%] origin-left"
          style={{ transformStyle: "preserve-3d" }}
          initial={false}
          animate={{ rotateY: isOpen ? -38 : 0 }}
          whileHover={{ rotateY: isOpen ? -42 : -14 }}
          transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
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
            {/* Front cover with center-right tab */}
            <path
              d="M0 0 L204 0 Q224 0 224 20 L224 148 Q224 168 244 174 Q264 180 264 200 L264 410 Q264 430 244 430 L0 430 Z"
              fill="url(#proj-side-front)"
              stroke="rgba(255,255,255,0.14)"
              strokeWidth="1.5"
            />
          </svg>

          {/* Crisp upright typography */}
          <div className="pointer-events-none absolute inset-0 flex flex-col justify-between p-5 pr-8">
            <div className="pt-4">
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-zinc-400">
                Dion
              </p>
              <p className="mt-1.5 text-[28px] font-bold tracking-[-0.04em] text-[#ececef]">
                Projects
              </p>
            </div>
            <div className="flex items-center justify-between font-mono text-[10px] text-zinc-500">
              <span>{isOpen ? "Close" : "Open"}</span>
              <span>2026</span>
            </div>
          </div>
        </motion.div>
      </div>
    </button>
  );
}

export default function ProjectsFolderReveal() {
  const [stage, setStage] = useState<"closed" | "open" | "closing">("closed");
  const [activeIndex, setActiveIndex] = useState(0);

  const isOpen = stage === "open";
  const isMounted = stage !== "closed";
  const activeProject = PROJECT_ENTRIES[activeIndex] ?? PROJECT_ENTRIES[0];

  const handleToggle = () => {
    if (stage === "closed") {
      setStage("open");
    } else if (stage === "open") {
      setStage("closing");
    }
  };

  const handleCloseComplete = () => {
    setStage("closed");
  };

  return (
    <div className="relative grid items-start gap-8 lg:grid-cols-[240px_1fr] lg:gap-6">
      {/* Left side: Sideways Projects folder — locked in place so it never jumps on open/close */}
      <div className="relative z-30 flex flex-col items-start gap-3 lg:pt-8">
        <ProjectsFolderButton isOpen={isMounted} onClick={handleToggle} />
        <p className="font-mono text-[11px] text-zinc-500">
          {isOpen
            ? "Drag or scroll cards · click folder to close"
            : stage === "closing"
              ? "Tucking cards back in..."
              : "Click folder to open"}
        </p>
      </div>

      {/* Right side: Fixed min-height matching open state so neither folder nor page shifts */}
      <div className="relative min-h-[450px] w-full sm:min-h-[470px]">
        {isMounted && (
          <div className="relative flex flex-col">
            <div className="relative h-[320px] w-full sm:h-[360px]">
              <motion.button
                type="button"
                onClick={handleToggle}
                aria-label="Close projects slider"
                initial={{ opacity: 0 }}
                animate={{ opacity: isOpen ? 1 : 0 }}
                transition={{ duration: 0.25 }}
                className="absolute top-2 right-2 z-20 inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-black/45 text-zinc-300 transition hover:border-white/35 hover:text-white cursor-pointer"
              >
                <X className="h-3.5 w-3.5" suppressHydrationWarning />
              </motion.button>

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
                shadow={0.35}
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

            {/* Clean floating active project caption (fades softly as cards fly back in) */}
            <motion.div
              className="mt-2 flex flex-col justify-between gap-4 border-t border-white/[0.09] pt-4 sm:flex-row sm:items-center"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: isOpen ? 1 : 0, y: isOpen ? 0 : 10 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h3 className="text-base font-semibold text-white">
                    {activeProject.text}
                  </h3>
                  <span className="rounded-full border border-white/15 bg-white/[0.05] px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-zinc-300">
                    {activeProject.status}
                  </span>
                </div>
                <p className="max-w-xl text-xs leading-relaxed text-zinc-400">
                  {activeProject.description}
                </p>
                <div className="flex flex-wrap gap-1.5 pt-0.5">
                  {activeProject.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-md border border-white/[0.08] bg-white/[0.03] px-2 py-0.5 font-mono text-[10px] text-zinc-300"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              {activeProject.repoUrl && (
                <a
                  href={activeProject.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-medium text-[#09090b] transition hover:bg-zinc-200"
                >
                  <GitHubGlyph className="h-3.5 w-3.5" />
                  View on GitHub
                  <ArrowUpRight className="h-3 w-3" suppressHydrationWarning />
                </a>
              )}
            </motion.div>
          </div>
        )}
      </div>
    </div>
  );
}
