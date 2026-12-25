"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FolderOpen, RotateCcw } from "lucide-react";

const LightTunnel = dynamic(() => import("./LightTunnel"), {
  ssr: false,
});

const FolderIntro = dynamic(() => import("./FolderIntro"), {
  ssr: false,
  loading: () => (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center">
      <p className="relative font-mono text-[11px] uppercase tracking-[0.26em] text-zinc-500">
        Loading dossier...
      </p>
    </div>
  ),
});

const PROJECTS = [
  {
    title: "lookaway-pause",
    status: "Featured",
    description:
      "Your flagship completed project. Placeholder card ready for Phase 2 details, screenshots, and links.",
  },
  {
    title: "AdaptiveEQ",
    status: "In Progress",
    description:
      "Automatically adjusts equalizer settings to match the song playing. Currently checking compatibility.",
  },
  {
    title: "Hackathon & Coursework Builds",
    status: "Prototypes",
    description:
      "YOKI / Load_connect, CLI OLX Clone, Kallanum Police UI redesign, and other experiments.",
  },
  {
    title: "Upcoming Project",
    status: "Work in Progress",
    description: "Reserved placeholder slot for future builds and ideas.",
  },
];

export default function PortfolioShell() {
  const [opened, setOpened] = useState(false);

  return (
    <main className="relative min-h-screen w-full bg-[#070709] text-[#ececef]">
      {/* Persistent WebGL LightTunnel background (single GPU context across intro & portfolio) */}
      <div className="pointer-events-none fixed inset-0 z-0">
        <LightTunnel
          cableColor="#c8cdd9"
          pulseColor="#ffffff"
          speed={0.1}
          pulseSpeed={2}
          pulseDensity={0.5}
          cableCount={56}
          brightness={0.95}
          opacity={opened ? 0.35 : 0.85}
          mouseInteraction={true}
          mouseStrength={0.1}
          clickSurge={true}
          intro={true}
        />
      </div>
      <div className="pointer-events-none fixed inset-0 z-0 portfolio-bg-vignette" />

      <AnimatePresence mode="wait">
        {!opened && <FolderIntro key="intro" onOpened={() => setOpened(true)} />}
      </AnimatePresence>

      {/* Phase 2 placeholder content revealed once the folder opens */}
      <motion.section
        className="relative z-10 mx-auto flex min-h-screen max-w-5xl flex-col justify-between px-6 py-12 sm:px-10"
        initial={false}
        animate={{ opacity: opened ? 1 : 0, y: opened ? 0 : 18 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      >
        <header className="flex items-center justify-between border-b border-white/10 pb-6">
          <div className="flex items-center gap-2.5 text-sm font-medium tracking-tight text-zinc-100">
            <FolderOpen
              className="h-4 w-4 text-zinc-400"
              suppressHydrationWarning
            />
            <span>Dion / Portfolio</span>
          </div>
          <button
            type="button"
            onClick={() => setOpened(false)}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-1.5 font-mono text-[11px] text-zinc-300 transition hover:border-white/25 hover:text-white cursor-pointer"
          >
            <RotateCcw className="h-3 w-3" suppressHydrationWarning />
            Replay Folder
          </button>
        </header>

        <div className="my-16 space-y-12">
          <div className="max-w-2xl space-y-4">
            <p className="font-mono text-xs uppercase tracking-[0.22em] text-zinc-500">
              Phase 1 Complete — 3D Entry Screen Ready
            </p>
            <h1 className="text-4xl font-semibold tracking-tight text-white sm:text-5xl">
              Portfolio opened.
            </h1>
            <p className="text-base leading-relaxed text-zinc-400">
              This is a clean dark-mode placeholder for Phase 2 while you pick a
              background effect. Use the{" "}
              <span className="text-zinc-200">Replay Folder</span> button in the
              top-right anytime to test the 3D hover and opening animation.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {PROJECTS.map((project) => (
              <article
                key={project.title}
                className="rounded-xl border border-white/10 bg-white/[0.02] p-5 backdrop-blur-sm transition hover:border-white/20"
              >
                <div className="mb-3 flex items-center justify-between gap-3">
                  <h2 className="text-base font-medium text-zinc-100">
                    {project.title}
                  </h2>
                  <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                    {project.status}
                  </span>
                </div>
                <p className="text-sm leading-relaxed text-zinc-500">
                  {project.description}
                </p>
              </article>
            ))}
          </div>
        </div>

        <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-6 font-mono text-[11px] text-zinc-600">
          <span>Dion</span>
          <span>2026</span>
        </footer>
      </motion.section>
    </main>
  );
}
