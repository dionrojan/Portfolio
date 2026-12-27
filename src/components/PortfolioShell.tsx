"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowDownRight,
  ArrowUpRight,
  FolderOpen,
  Mail,
  RotateCcw,
  Sparkles,
} from "lucide-react";

function GitHubIcon({ className = "h-4 w-4" }: { className?: string }) {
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

import ProjectsFolderReveal from "./ProjectsFolderReveal";

const Lanyard = dynamic(() => import("./Lanyard"), {
  ssr: false,
});

const LightTunnel = dynamic(() => import("./LightTunnel"), {
  ssr: false,
});

const GridRiseBackground = dynamic(() => import("./GridRiseBackground"), {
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

export default function PortfolioShell() {
  const [opened, setOpened] = useState(false);
  const [isDesktop, setIsDesktop] = useState(true);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    setIsDesktop(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  return (
    <main className="relative min-h-screen w-full bg-[#070709] text-[#ececef]">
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
          <FolderIntro key="intro" onOpened={() => setOpened(true)} />
        )}
      </AnimatePresence>

      {/* Redesigned portfolio homepage */}
      <motion.div
        className="relative z-10 min-h-screen"
        initial={false}
        animate={{ opacity: opened ? 1 : 0, y: opened ? 0 : 14 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      >
        {/* Sticky minimal navigation */}
        <header className="sticky top-0 z-30 border-b border-white/[0.07] bg-[#070709]/65 backdrop-blur-md">
          <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6 sm:px-10">
            <a
              href="#top"
              className="flex items-center gap-2 text-sm font-medium tracking-tight text-zinc-100 transition hover:text-white"
            >
              <FolderOpen
                className="h-4 w-4 text-zinc-300"
                suppressHydrationWarning
              />
              <span>Dion</span>
            </a>

            <nav className="hidden items-center gap-7 text-xs font-medium text-zinc-400 sm:flex">
              <a href="#projects" className="transition hover:text-white">
                Projects
              </a>
              <a href="#about" className="transition hover:text-white">
                About
              </a>
              <a href="#contact" className="transition hover:text-white">
                Contact
              </a>
            </nav>

            <button
              type="button"
              onClick={() => setOpened(false)}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 font-mono text-[11px] text-zinc-300 transition hover:border-white/30 hover:text-white cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" suppressHydrationWarning />
              Replay Folder
            </button>
          </div>
        </header>

        <div
          id="top"
          className="mx-auto flex max-w-6xl flex-col gap-28 px-6 pt-16 pb-20 sm:px-10 sm:pt-24"
        >
          {/* HERO */}
          <section className="relative grid items-center gap-10 lg:min-h-[500px] lg:grid-cols-[1.15fr_0.85fr] lg:gap-12">
            <div className="relative z-0 space-y-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.05] px-3.5 py-1 font-mono text-[11px] tracking-wide text-zinc-200 backdrop-blur-sm">
                <Sparkles className="h-3 w-3" suppressHydrationWarning />
                <span>CS Student · Open to learning &amp; collaborations</span>
              </div>

              <div className="space-y-4">
                <h1 className="text-4xl font-semibold tracking-[-0.03em] text-white sm:text-6xl sm:leading-[1.06]">
                  Hey, I&apos;m Dion.
                  <br />
                  <span className="bg-gradient-to-r from-white via-zinc-200 to-zinc-500 bg-clip-text text-transparent">
                    I build practical software &amp; experiments.
                  </span>
                </h1>
                <p className="max-w-xl text-base leading-relaxed text-zinc-400 sm:text-lg">
                  A computer science student crafting local-first desktop tools,
                  Linux audio utilities, and interactive web experiences—tinkering
                  between Java, Python, and modern React.
                </p>
              </div>

              <div className="relative z-20 flex flex-wrap items-center gap-3.5 pt-1">
                <a
                  href="#projects"
                  className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-medium text-[#09090b] transition hover:bg-zinc-200"
                >
                  View Projects
                  <ArrowDownRight className="h-4 w-4" suppressHydrationWarning />
                </a>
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

            {/* Spacer column so grid text leaves room on desktop while the Lanyard spans full hero width */}
            <div className="relative h-[430px] w-full lg:pointer-events-none lg:h-[500px]">
              {opened && !isDesktop && (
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

            {/* Full-width desktop Lanyard layer so dragging left never clips at the column edge */}
            {opened && isDesktop && (
              <div className="absolute inset-x-0 -top-24 z-10 h-[620px]">
                <Lanyard
                  frontImage="/profile.jpg"
                  imageFit="cover"
                  cardColor="#141417"
                  strapColor="#111114"
                  metal="silver"
                  finish="glossy"
                  orientation="portrait"
                  cornerRadius={0.28}
                  size={0.56}
                  anchor="right"
                  strapLength={0.48}
                  strapWidth={0.65}
                  breeze={0.35}
                  interactive={true}
                  intro={true}
                />
              </div>
            )}
          </section>

          {/* PROJECTS */}
          <section id="projects" className="scroll-mt-24 space-y-8">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div className="space-y-2">
                <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-zinc-400">
                  Selected Work
                </p>
                <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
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
                <ArrowUpRight className="h-3.5 w-3.5" suppressHydrationWarning />
              </a>
            </div>

            <ProjectsFolderReveal />
          </section>

          {/* ABOUT & STACK */}
          <section
            id="about"
            className="scroll-mt-24 grid gap-8 rounded-2xl border border-white/10 bg-[#0b0a10]/65 p-7 backdrop-blur-md lg:grid-cols-[1.15fr_0.85fr] lg:p-9"
          >
            <div className="space-y-4">
              <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-zinc-400">
                About
              </p>
              <h2 className="text-2xl font-semibold tracking-tight text-white">
                Curious student, Linux tinkerer &amp; builder.
              </h2>
              <p className="text-sm leading-relaxed text-zinc-400 sm:text-base">
                I enjoy figuring out how things work underneath—from building
                privacy-first webcam and audio tools on Fedora KDE to learning
                backend fundamentals with Java &amp; Spring Boot and crafting
                interactive frontends with Next.js and Three.js.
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
          </section>

          {/* CONTACT */}
          <section
            id="contact"
            className="scroll-mt-24 flex flex-col items-start justify-between gap-6 rounded-2xl border border-white/15 bg-gradient-to-br from-[#141418]/85 to-[#09090c]/90 p-7 backdrop-blur-md sm:flex-row sm:items-center sm:p-9"
          >
            <div className="space-y-2">
              <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-zinc-400">
                Contact
              </p>
              <h2 className="text-2xl font-semibold tracking-tight text-white">
                Want to collaborate or chat?
              </h2>
              <p className="max-w-lg text-sm text-zinc-400">
                Check out my code on GitHub or drop a message. (We can wire up
                your real email address or a contact form whenever you&apos;re
                ready.)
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
          </section>

          {/* FOOTER */}
          <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-6 font-mono text-[11px] text-zinc-500">
            <span>Dion · 2026</span>
            <span>Built with Next.js, Three.js &amp; Tailwind CSS</span>
          </footer>
        </div>
      </motion.div>
    </main>
  );
}
