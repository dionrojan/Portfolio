"use client";

import { useCallback, useEffect, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import PortfolioFolder from "./PortfolioFolder";

interface FolderIntroProps {
  onOpened: () => void;
}

export default function FolderIntro({ onOpened }: FolderIntroProps) {
  const [isOpening, setIsOpening] = useState(false);
  const [dprCap, setDprCap] = useState<number | [number, number]>([1, 1.25]);

  useEffect(() => {
    if (window.matchMedia("(max-width: 767px)").matches) {
      setDprCap(1);
    }
  }, []);

  const handleOpen = useCallback(() => {
    setIsOpening(true);
  }, []);

  // Keyboard accessibility: Enter or Space opens the folder
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.key === "Enter" || e.key === " ") && !isOpening) {
        e.preventDefault();
        handleOpen();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleOpen, isOpening]);

  return (
    <motion.div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden select-none"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
    >
      {/* Top minimal chrome */}
      <div className="pointer-events-none absolute top-5 left-5 right-5 flex items-center justify-between text-xs font-mono tracking-wider text-zinc-500 sm:top-6 sm:left-6 sm:right-6">
        <span>DION / PORTFOLIO</span>
        <button
          type="button"
          onClick={onOpened}
          className="pointer-events-auto inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-[11px] text-zinc-400 backdrop-blur-sm transition hover:border-white/25 hover:text-zinc-100 cursor-pointer"
        >
          Skip intro
          <ArrowUpRight className="h-3 w-3" />
        </button>
      </div>

      {/* 3D WebGL Canvas */}
      <div className="relative h-full w-full touch-none">
        <Canvas
          dpr={dprCap}
          camera={{ position: [0, 0.1, 6.8], fov: 38, near: 0.1, far: 50 }}
          gl={{
            antialias: true,
            alpha: true,
            powerPreference: "high-performance",
          }}
        >
          <PortfolioFolder
            isOpening={isOpening}
            onOpenRequest={handleOpen}
            onOpenComplete={onOpened}
          />
        </Canvas>
      </div>

      {/* Subtle interactive cue at bottom */}
      <AnimatePresence>
        {!isOpening && (
          <motion.div
            className="pointer-events-none absolute bottom-10 flex flex-col items-center gap-2"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.45, delay: 0.25 }}
          >
            <p className="font-mono text-[11px] uppercase tracking-[0.26em] text-zinc-400">
              <span className="sm:hidden">Tap</span>
              <span className="hidden sm:inline">Click</span> folder to open
            </p>
            <span className="h-px w-10 bg-gradient-to-r from-transparent via-zinc-500/60 to-transparent" />
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
