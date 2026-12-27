"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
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
 * Mini folder button styled directly after the opening 3D Portfolio folder.
 * Hover tilts the front flap open; clicking slides the CircularGallery cards out.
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
      className="group relative flex w-full max-w-[300px] flex-col items-start text-left focus:outline-none cursor-pointer"
      style={{ perspective: "900px" }}
    >
      <div className="relative aspect-[4.6/3.08] w-full">
        {/* Back anodized plate with top-right tab */}
        <svg
          viewBox="0 0 460 308"
          className="h-full w-full drop-shadow-[0_24px_40px_rgba(0,0,0,0.65)]"
          aria-hidden="true"
          suppressHydrationWarning
        >
          <defs>
            <linearGradient id="proj-back-grad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#3c3c42" />
              <stop offset="35%" stopColor="#26262b" />
              <stop offset="100%" stopColor="#141418" />
            </linearGradient>
          </defs>
          <path
            d="M0 308 L460 308 L460 22 Q460 0 438 0 L316 0 Q296 0 290 20 Q284 40 264 40 L22 40 Q0 40 0 62 Z"
            fill="url(#proj-back-grad)"
            stroke="rgba(255,255,255,0.16)"
            strokeWidth="1.5"
          />
          {/* Corner arrow matching opening folder */}
          <path
            d="M28 70 L40 82 M40 72 L40 82 L30 82"
            stroke="rgba(235,237,242,0.58)"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
          {/* Tab mark matching opening folder */}
          <path
            d="M424 14 L434 31 L428 31 L424 24 L420 31 L414 31 Z"
            fill="rgba(235,237,242,0.65)"
          />
        </svg>

        {/* Subtle card edge peeking out on hover / open */}
        <motion.div
          className="absolute right-[7%] bottom-[16%] left-[7%] h-[68%] rounded-xl border border-white/15 bg-[#09090c]"
          initial={false}
          animate={{
            y: isOpen ? -24 : 0,
            opacity: isOpen ? 0.95 : 0.75,
          }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        />

        {/* Front hinged cover */}
        <motion.div
          className="absolute inset-x-0 bottom-0 h-[82%] origin-bottom"
          style={{ transformStyle: "preserve-3d" }}
          initial={false}
          animate={{ rotateX: isOpen ? -48 : 0 }}
          whileHover={{ rotateX: isOpen ? -52 : -18 }}
          transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
        >
          <svg
            viewBox="0 0 460 248"
            className="h-full w-full drop-shadow-[0_-4px_16px_rgba(0,0,0,0.45)]"
            aria-hidden="true"
            suppressHydrationWarning
          >
            <defs>
              <linearGradient id="proj-front-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#1f1f24" />
                <stop offset="50%" stopColor="#141417" />
                <stop offset="100%" stopColor="#0d0d10" />
              </linearGradient>
            </defs>
            <path
              d="M0 248 L460 248 L460 20 Q460 0 440 0 L236 0 Q216 0 210 22 Q204 44 184 44 L20 44 Q0 44 0 64 Z"
              fill="url(#proj-front-grad)"
              stroke="rgba(255,255,255,0.14)"
              strokeWidth="1.5"
            />
          </svg>

          {/* Crisp HTML typography right on the front flap */}
          <div className="pointer-events-none absolute inset-0 flex flex-col justify-between p-6 pt-12">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-zinc-400">
                Dion
              </p>
              <p className="mt-1 text-3xl font-bold tracking-[-0.04em] text-[#ececef] sm:text-[34px]">
                Projects
              </p>
            </div>
            <div className="flex items-center justify-between font-mono text-[10px] text-zinc-500">
              <span>{isOpen ? "Click to close" : "Click to open"}</span>
              <span>2026</span>
            </div>
          </div>
        </motion.div>
      </div>
    </button>
  );
}

export default function ProjectsFolderReveal() {
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const activeProject = PROJECT_ENTRIES[activeIndex] ?? PROJECT_ENTRIES[0];

  return (
    <div className="grid items-center gap-8 lg:grid-cols-[310px_1fr] lg:gap-10">
      {/* Left side: Mini clickable Projects folder matching the opening screen */}
      <div className="flex flex-col items-start gap-3">
        <ProjectsFolderButton
          isOpen={isOpen}
          onClick={() => setIsOpen((prev) => !prev)}
        />
        <p className="font-mono text-[11px] text-zinc-500">
          {isOpen
            ? "Drag or scroll cards · click a card to expand"
            : "Click the folder to slide out project cards"}
        </p>
      </div>

      {/* Right side: CircularGallery sliding out from the folder */}
      <div className="relative min-h-[380px] overflow-hidden rounded-2xl border border-white/[0.08] bg-[#09090d]/55 backdrop-blur-sm">
        <AnimatePresence mode="wait">
          {!isOpen ? (
            <motion.div
              key="closed-state"
              className="flex h-[380px] flex-col items-center justify-center gap-2 px-6 text-center"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.25 }}
            >
              <span className="font-mono text-[11px] uppercase tracking-[0.26em] text-zinc-500">
                Folder Closed
              </span>
              <p className="max-w-xs text-sm text-zinc-400">
                Tap the <span className="text-zinc-200">Projects</span> folder
                on the left to slide out the interactive deck.
              </p>
            </motion.div>
          ) : (
            <motion.div
              key="open-slider"
              className="flex flex-col"
              initial={{ opacity: 0, x: -48, scale: 0.96 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: -48, scale: 0.96 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="relative h-[320px] w-full sm:h-[360px]">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Close slider"
                  className="absolute top-3 right-3 z-20 inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-black/50 text-zinc-300 backdrop-blur-md transition hover:border-white/35 hover:text-white cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" suppressHydrationWarning />
                </button>

                <CircularGallery
                  items={PROJECT_ENTRIES}
                  bend={2.2}
                  textColor="#ececef"
                  borderRadius={0.07}
                  scrollSpeed={1.9}
                  scrollEase={0.06}
                  itemSize={0.92}
                  itemAspect={0.78}
                  gap={0.28}
                  wave={0.8}
                  fadeEdges={0.14}
                  shadow={0.35}
                  grayscale={false}
                  showTitles={true}
                  snap={true}
                  openOnClick={true}
                  intro={true}
                  onActiveChange={setActiveIndex}
                />
              </div>

              {/* Active project details bar synced with the centered card */}
              <div className="flex flex-col justify-between gap-4 border-t border-white/[0.08] bg-[#0b0b0f]/80 px-5 py-4 sm:flex-row sm:items-center">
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
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
