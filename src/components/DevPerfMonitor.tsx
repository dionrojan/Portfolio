"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, ChevronUp, GitCommitHorizontal, Trash2 } from "lucide-react";

export interface DevPerfMonitorProps {
  areaLabel: string;
  gridState: "off" | "paused" | "active";
  foregroundWebGL: string;
}

interface SamplePoint {
  cpu: number; // 0..100
  ram: number; // 0..100
  gpu: number; // 0..100
}

interface VersionStats {
  version: string;
  samples: number;
  avgCpu: number;
  avgRam: number;
  avgGpu: number;
  peakGpu: number;
  fps: number;
  updatedAt: string;
}

const POINTS = 48;
const STORAGE_KEY = "dion-portfolio-auto-versions-v1";
const CHART_W = 244;
const CHART_H = 104;

function buildLinePath(values: number[]): string {
  if (!values.length) return "";
  return values
    .map((v, i) => {
      const x = (i / Math.max(1, values.length - 1)) * CHART_W;
      const y = CHART_H - (Math.min(100, Math.max(0, v)) / 100) * CHART_H;
      return `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");
}

function buildAreaPath(values: number[]): string {
  if (!values.length) return "";
  const line = buildLinePath(values);
  return `${line} L${CHART_W},${CHART_H} L0,${CHART_H} Z`;
}

export default function DevPerfMonitor({
  areaLabel,
  gridState,
  foregroundWebGL,
}: DevPerfMonitorProps) {
  const versionTag = process.env.NEXT_PUBLIC_DEV_VERSION || "local";
  const [collapsed, setCollapsed] = useState(false);
  const [showVersions, setShowVersions] = useState(false);

  const [series, setSeries] = useState<SamplePoint[]>(() =>
    Array.from({ length: POINTS }, () => ({ cpu: 8, ram: 20, gpu: 12 }))
  );
  const [current, setCurrent] = useState<SamplePoint & { fps: number }>({
    cpu: 8,
    ram: 20,
    gpu: 12,
    fps: 60,
  });

  const [versions, setVersions] = useState<VersionStats[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as VersionStats[]) : [];
    } catch {
      return [];
    }
  });

  const stateRef = useRef({
    areaLabel,
    gridState,
    foregroundWebGL,
    frames: 0,
    lastSample: 0,
    lastFrame: 0,
    busyMs: 0,
    longTaskMs: 0,
    autoTick: 0,
    history: Array.from({ length: POINTS }, () => ({
      cpu: 8,
      ram: 20,
      gpu: 12,
    })),
  });

  stateRef.current.areaLabel = areaLabel;
  stateRef.current.gridState = gridState;
  stateRef.current.foregroundWebGL = foregroundWebGL;

  useEffect(() => {
    let observer: PerformanceObserver | null = null;
    if (typeof PerformanceObserver !== "undefined") {
      try {
        observer = new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            stateRef.current.longTaskMs += entry.duration;
          }
        });
        observer.observe({ type: "longtask", buffered: false });
      } catch {
        // longtask observer not supported in all browsers
      }
    }

    let raf = 0;
    const now0 = performance.now();
    stateRef.current.lastSample = now0;
    stateRef.current.lastFrame = now0;

    const loop = (now: number) => {
      const s = stateRef.current;
      const dt = now - s.lastFrame;
      s.lastFrame = now;
      s.frames += 1;

      // Measure frame over-budget time above 16.67ms
      if (dt > 16.7 && dt < 500) {
        s.busyMs += dt - 16.7;
      }

      const elapsed = now - s.lastSample;
      if (elapsed >= 250) {
        const fps = Math.round((s.frames * 1000) / elapsed);

        // Main-thread CPU% estimate from frame overrun + long tasks
        const cpuRaw =
          ((s.busyMs + s.longTaskMs) / Math.max(1, elapsed)) * 100 +
          (s.gridState === "active" ? 5 : 2);
        const cpu = Number(Math.min(100, Math.max(1.5, cpuRaw)).toFixed(1));

        // Real JS Heap % in Chromium, fallback estimate otherwise
        const mem = (
          performance as Performance & {
            memory?: { usedJSHeapSize: number; jsHeapSizeLimit: number };
          }
        ).memory;
        const ram = mem
          ? Number(
              Math.min(
                100,
                (mem.usedJSHeapSize / Math.max(1, mem.jsHeapSizeLimit)) * 100 * 12
              ).toFixed(1)
            )
          : 24.0;

        // GPU / WebGL render load estimate from active WebGL pipelines + frame pressure
        let pipelineWeight = 0;
        if (s.gridState === "active") pipelineWeight += 24;
        else if (s.gridState === "paused") pipelineWeight += 6;
        if (s.foregroundWebGL === "Folder + Tunnel") pipelineWeight += 42;
        else if (s.foregroundWebGL === "Lanyard") pipelineWeight += 28;
        else if (s.foregroundWebGL === "CircularGallery") pipelineWeight += 22;
        const framePressure = Math.max(0, 60 - fps) * 0.9;
        const gpu = Number(
          Math.min(100, Math.max(2, pipelineWeight + framePressure)).toFixed(1)
        );

        const nextPt: SamplePoint = { cpu, ram, gpu };
        s.history.push(nextPt);
        if (s.history.length > POINTS) s.history.shift();

        setSeries([...s.history]);
        setCurrent({ ...nextPt, fps });

        // Automatically record & update running averages for the current commit/edit tag every ~1s
        s.autoTick += 1;
        if (s.autoTick % 4 === 0) {
          setVersions((prev) => {
            const idx = prev.findIndex((item) => item.version === versionTag);
            let next: VersionStats[];
            const timeStr = new Date().toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            });
            if (idx >= 0) {
              const old = prev[idx];
              const n = old.samples + 1;
              const updated: VersionStats = {
                version: versionTag,
                samples: n,
                avgCpu: Number(((old.avgCpu * old.samples + cpu) / n).toFixed(1)),
                avgRam: Number(((old.avgRam * old.samples + ram) / n).toFixed(1)),
                avgGpu: Number(((old.avgGpu * old.samples + gpu) / n).toFixed(1)),
                peakGpu: Number(Math.max(old.peakGpu, gpu).toFixed(1)),
                fps: Math.round((old.fps * old.samples + fps) / n),
                updatedAt: timeStr,
              };
              next = [updated, ...prev.filter((_, i) => i !== idx)];
            } else {
              const created: VersionStats = {
                version: versionTag,
                samples: 1,
                avgCpu: cpu,
                avgRam: ram,
                avgGpu: gpu,
                peakGpu: gpu,
                fps,
                updatedAt: timeStr,
              };
              next = [created, ...prev].slice(0, 8);
            }
            try {
              window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
            } catch {
              // ignore storage errors
            }
            return next;
          });
        }

        s.frames = 0;
        s.busyMs = 0;
        s.longTaskMs = 0;
        s.lastSample = now;
      }

      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      observer?.disconnect();
    };
  }, [versionTag]);

  const cpuVals = useMemo(() => series.map((p) => p.cpu), [series]);
  const ramVals = useMemo(() => series.map((p) => p.ram), [series]);
  const gpuVals = useMemo(() => series.map((p) => p.gpu), [series]);

  return (
    <aside
      aria-label="Local Resource Monitor"
      className="fixed top-[72px] right-5 z-50 hidden w-[312px] flex-col gap-2 rounded-xl border border-white/12 bg-[#0b0d12]/88 p-3 font-mono text-[11px] text-zinc-200 shadow-[0_18px_48px_rgba(0,0,0,0.72)] backdrop-blur-md lg:flex"
    >
      {/* Header row with automatic git/code version badge */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <GitCommitHorizontal className="h-3.5 w-3.5 text-zinc-400" />
          <span className="text-[10px] font-semibold tracking-tight text-zinc-100">
            {versionTag}
          </span>
          <span className="rounded bg-white/[0.06] px-1.5 py-0.5 text-[9px] text-zinc-400">
            {areaLabel}
          </span>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setShowVersions((p) => !p)}
            className={`rounded px-1.5 py-0.5 text-[9px] transition cursor-pointer ${
              showVersions
                ? "bg-white/15 text-white"
                : "bg-white/[0.05] text-zinc-400 hover:text-white"
            }`}
          >
            History ({versions.length})
          </button>
          <button
            type="button"
            onClick={() => setCollapsed((p) => !p)}
            aria-label={collapsed ? "Expand monitor" : "Collapse monitor"}
            className="rounded p-0.5 text-zinc-400 transition hover:bg-white/10 hover:text-white cursor-pointer"
          >
            {collapsed ? (
              <ChevronDown className="h-3.5 w-3.5" />
            ) : (
              <ChevronUp className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
      </div>

      {!collapsed && (
        <>
          {/* 0%–100% multi-line area chart matching reference */}
          <div className="flex items-stretch gap-1.5">
            <div className="flex flex-col justify-between py-0.5 text-right text-[9px] leading-none text-zinc-400 tabular-nums">
              <span>100%</span>
              <span>75%</span>
              <span>50%</span>
              <span>25%</span>
              <span>0%</span>
            </div>

            <div className="relative flex-1 overflow-hidden rounded border border-white/[0.08] bg-[#07090d]/85">
              <svg
                viewBox={`0 0 ${CHART_W} ${CHART_H}`}
                className="block h-[96px] w-full"
                preserveAspectRatio="none"
              >
                {/* Horizontal percentage gridlines */}
                {[0, 0.25, 0.5, 0.75, 1].map((t) => {
                  const y = t * CHART_H;
                  return (
                    <line
                      key={t}
                      x1={0}
                      y1={y}
                      x2={CHART_W}
                      y2={y}
                      stroke="rgba(255,255,255,0.12)"
                      strokeWidth="0.75"
                    />
                  );
                })}

                {/* RAM area + line (indigo/blue) */}
                <path d={buildAreaPath(ramVals)} fill="rgba(79, 70, 229, 0.22)" />
                <path
                  d={buildLinePath(ramVals)}
                  fill="none"
                  stroke="#4f46e5"
                  strokeWidth="1.5"
                />

                {/* GPUs area + line (magenta/pink) */}
                <path d={buildAreaPath(gpuVals)} fill="rgba(192, 68, 138, 0.22)" />
                <path
                  d={buildLinePath(gpuVals)}
                  fill="none"
                  stroke="#c0448a"
                  strokeWidth="1.5"
                />

                {/* CPU area + line (olive/yellow) */}
                <path d={buildAreaPath(cpuVals)} fill="rgba(178, 164, 34, 0.16)" />
                <path
                  d={buildLinePath(cpuVals)}
                  fill="none"
                  stroke="#b2a422"
                  strokeWidth="1.5"
                />
              </svg>
            </div>
          </div>

          {/* Clean 3-row legend matching reference */}
          <div className="space-y-1 pt-0.5 text-[11px] tabular-nums">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-zinc-200">
                <span className="h-3 w-1 rounded-[1px] bg-[#b2a422]" />
                <span>cpu</span>
              </div>
              <span className="text-zinc-100">{current.cpu.toFixed(1)}%</span>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-zinc-200">
                <span className="h-3 w-1 rounded-[1px] bg-[#4f46e5]" />
                <span>RAM</span>
              </div>
              <span className="text-zinc-100">{current.ram.toFixed(1)}%</span>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-zinc-200">
                <span className="h-3 w-1 rounded-[1px] bg-[#c0448a]" />
                <span>GPUs</span>
                <span className="text-[9px] text-zinc-500">
                  ({gridState} · {foregroundWebGL})
                </span>
              </div>
              <span className="text-zinc-100">{current.gpu.toFixed(1)}%</span>
            </div>
          </div>

          {/* Automatic per-commit / per-edit version comparison */}
          {showVersions && (
            <div className="border-t border-white/10 pt-2">
              <div className="mb-1.5 flex items-center justify-between text-[9px] text-zinc-500">
                <span>Auto-tracked by commit / edit</span>
                {versions.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setVersions([]);
                      try {
                        window.localStorage.removeItem(STORAGE_KEY);
                      } catch {
                        // ignore
                      }
                    }}
                    className="inline-flex items-center gap-1 text-zinc-400 hover:text-rose-300 cursor-pointer"
                  >
                    <Trash2 className="h-2.5 w-2.5" />
                    Reset
                  </button>
                )}
              </div>

              <div className="max-h-36 space-y-1.5 overflow-y-auto text-[10px] tabular-nums">
                {versions.map((v, idx) => {
                  const prevVersion = versions[idx + 1] ?? null;
                  const overallNow = (v.avgCpu + v.avgGpu) / 2;
                  const overallPrev = prevVersion
                    ? (prevVersion.avgCpu + prevVersion.avgGpu) / 2
                    : null;
                  const loadDelta =
                    overallPrev !== null
                      ? Number((overallNow - overallPrev).toFixed(1))
                      : null;
                  const fpsDelta = prevVersion ? v.fps - prevVersion.fps : null;
                  const improved =
                    loadDelta !== null &&
                    (loadDelta < -0.5 || (loadDelta <= 0.5 && (fpsDelta ?? 0) > 0));
                  const regressed =
                    loadDelta !== null &&
                    (loadDelta > 0.5 || (fpsDelta ?? 0) < -2);

                  return (
                    <div
                      key={v.version}
                      className={`flex flex-col gap-0.5 rounded px-2 py-1.5 ${
                        v.version === versionTag
                          ? "bg-white/[0.08] text-white"
                          : "bg-white/[0.03] text-zinc-400"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate font-semibold">
                          {v.version}
                        </span>
                        {loadDelta === null ? (
                          <span className="rounded bg-white/[0.06] px-1.5 py-0.5 text-[9px] text-zinc-400">
                            baseline
                          </span>
                        ) : improved ? (
                          <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[9px] font-medium text-emerald-300">
                            ▲ Improved ({loadDelta}% load)
                          </span>
                        ) : regressed ? (
                          <span className="rounded bg-rose-500/20 px-1.5 py-0.5 text-[9px] font-medium text-rose-300">
                            ▼ Slower (+{loadDelta}% load)
                          </span>
                        ) : (
                          <span className="rounded bg-white/[0.06] px-1.5 py-0.5 text-[9px] text-zinc-400">
                            ≈ Same
                          </span>
                        )}
                      </div>

                      <div className="flex items-center justify-between text-[9px] text-zinc-400">
                        <span>
                          Avg {v.fps} FPS · {overallNow.toFixed(1)}% load
                        </span>
                        <span>
                          {v.avgCpu}% CPU · {v.avgGpu}% GPU
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </>
      )}
    </aside>
  );
}
