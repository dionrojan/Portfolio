"use client";

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

export interface GridRiseBackgroundProps {
  /** Number of tiles along each axis (gridSize x gridSize) */
  gridSize?: number;
  /** Peak tile color for raised orchid/purple highlights */
  accentColor?: string;
  /** Mid-height tile color */
  midColor?: string;
  /** Outer faded background color (matches page bg #070709) */
  baseColor?: string;
  /** Maximum tile height under cursor / peaks */
  maxHeight?: number;
  /** Overall opacity wrapper */
  opacity?: number;
  /** Enable cursor rise & click ripple */
  interactive?: boolean;
  /** Smoothly coast wave computation to a pause during heavy foreground animations */
  paused?: boolean;
  /** Device pixel ratio cap */
  dpr?: number | [number, number];
  className?: string;
}

interface Ripple {
  x: number;
  z: number;
  age: number;
}

interface TileData {
  x: number;
  z: number;
  radialMask: number;
  edgeFade: number;
  centerBoost: number;
  isVisible: boolean;
  phase: number;
  scatterBias: number;
  height: number;
}

function GridRiseScene({
  gridSize = 18,
  accentColor = "#f4f4f6",
  midColor = "#52525b",
  baseColor = "#070709",
  maxHeight = 1.65,
  interactive = true,
  paused = false,
}: Omit<GridRiseBackgroundProps, "opacity" | "className" | "dpr">) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const pointerWorld = useRef(new THREE.Vector2(999, 999));
  const targetPointer = useRef(new THREE.Vector2(999, 999));
  const pointerActive = useRef(false);
  const ripples = useRef<Ripple[]>([]);
  const simTimeRef = useRef(0);
  const speedFactorRef = useRef(1);
  const idleAccumRef = useRef(0);
  const raycaster = useMemo(() => new THREE.Raycaster(), []);
  const groundPlane = useMemo(
    () => new THREE.Plane(new THREE.Vector3(0, 1, 0), 0),
    []
  );
  const hitPoint = useMemo(() => new THREE.Vector3(), []);
  const ndcVec = useMemo(() => new THREE.Vector2(), []);
  const farVec = useMemo(() => new THREE.Vector2(999, 999), []);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const tempColor = useMemo(() => new THREE.Color(), []);

  const colorAccent = useMemo(() => new THREE.Color(accentColor), [accentColor]);
  const colorMid = useMemo(() => new THREE.Color(midColor), [midColor]);
  const colorBase = useMemo(() => new THREE.Color(baseColor), [baseColor]);

  const { camera } = useThree();

  const spacing = gridSize <= 14 ? 0.82 : 0.56;
  const tileWidth = gridSize <= 14 ? 0.76 : 0.52;
  const totalCount = gridSize * gridSize;

  const tiles = useMemo<TileData[]>(() => {
    const arr: TileData[] = [];
    const half = (gridSize - 1) / 2;
    const maxRadius = half * spacing * 1.02;

    // Deterministic pseudo-random helper so SSR/re-renders never flicker
    const hash = (n: number) => {
      const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
      return s - Math.floor(s);
    };

    let idx = 0;
    for (let ix = 0; ix < gridSize; ix++) {
      for (let iz = 0; iz < gridSize; iz++) {
        const x = (ix - half) * spacing;
        const z = (iz - half) * spacing;
        const dist = Math.hypot(x, z);
        const distNorm = Math.min(1, dist / maxRadius);
        const radialMask = Math.max(0, 1 - Math.pow(distNorm, 1.9));
        const edgeFade = THREE.MathUtils.smoothstep(radialMask, 0.02, 0.65);
        const centerBoost = Math.exp(-distNorm * distNorm * 3.1);
        const h1 = hash(idx * 1.37);
        const h2 = hash(idx * 2.91 + 17.3);
        arr.push({
          x,
          z,
          radialMask,
          edgeFade,
          centerBoost,
          isVisible: edgeFade >= 0.025,
          phase: h1 * Math.PI * 2,
          scatterBias: 0.35 + h2 * 0.85,
          height: 0.08,
        });
        idx++;
      }
    }
    return arr;
  }, [gridSize, spacing]);

  // Initialize outer culled corner tiles once so useFrame can skip them completely
  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    for (let i = 0; i < totalCount; i++) {
      const tile = tiles[i];
      dummy.position.set(tile.x, 0, tile.z);
      dummy.scale.set(1, 0.02, 1);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      mesh.setColorAt(i, colorBase);
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [tiles, totalCount, dummy, colorBase]);

  const geometry = useMemo(() => {
    // Anchor box bottom at y = 0 so scaling Y grows cleanly upward
    const geo = new THREE.BoxGeometry(tileWidth, 1, tileWidth);
    geo.translate(0, 0.5, 0);
    return geo;
  }, [tileWidth]);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  // Listen to window pointer events so the background reacts even behind HTML content
  useEffect(() => {
    if (!interactive) return;

    const projectPointer = (clientX: number, clientY: number) => {
      ndcVec.set(
        (clientX / window.innerWidth) * 2 - 1,
        -(clientY / window.innerHeight) * 2 + 1
      );
      raycaster.setFromCamera(ndcVec, camera);
      if (raycaster.ray.intersectPlane(groundPlane, hitPoint)) {
        targetPointer.current.set(hitPoint.x, hitPoint.z);
        pointerActive.current = true;
      }
    };

    const onMove = (e: PointerEvent) => {
      projectPointer(e.clientX, e.clientY);
    };

    const onDown = (e: PointerEvent) => {
      projectPointer(e.clientX, e.clientY);
      if (pointerActive.current) {
        ripples.current.push({
          x: hitPoint.x,
          z: hitPoint.z,
          age: 0,
        });
        if (ripples.current.length > 5) ripples.current.shift();
      }
    };

    const onLeave = () => {
      pointerActive.current = false;
      targetPointer.current.set(999, 999);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);

    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, [interactive, camera, raycaster, groundPlane, hitPoint, ndcVec]);

  useFrame((_, rawDelta) => {
    const mesh = meshRef.current;
    if (!mesh) return;

    const delta = Math.min(rawDelta, 0.05);

    // Coast smoothly to a stop when paused so transitions never snap or jump
    const targetSpeed = paused ? 0 : 1;
    speedFactorRef.current = THREE.MathUtils.lerp(
      speedFactorRef.current,
      targetSpeed,
      1 - Math.exp(-delta * 10)
    );
    if (paused && speedFactorRef.current < 0.015) {
      speedFactorRef.current = 0;
      return;
    }

    // Throttle idle background wave to ~30fps when cursor/ripples aren't active
    const isInteracting = pointerActive.current || ripples.current.length > 0;
    let stepDelta = delta;
    if (!isInteracting && !paused) {
      idleAccumRef.current += delta;
      if (idleAccumRef.current < 1 / 32) return;
      stepDelta = Math.min(idleAccumRef.current, 0.08);
      idleAccumRef.current = 0;
    } else {
      idleAccumRef.current = 0;
    }

    simTimeRef.current += stepDelta * speedFactorRef.current;
    const t = simTimeRef.current;

    // Smooth pointer lag
    const follow = 1 - Math.exp(-stepDelta * 7.5);
    if (pointerActive.current) {
      pointerWorld.current.lerp(targetPointer.current, follow);
    } else {
      pointerWorld.current.lerp(farVec, 1 - Math.exp(-stepDelta * 3));
    }

    // Advance click ripples
    for (let i = ripples.current.length - 1; i >= 0; i--) {
      ripples.current[i].age += stepDelta * speedFactorRef.current;
      if (ripples.current[i].age > 2.4) {
        ripples.current.splice(i, 1);
      }
    }

    const px = pointerWorld.current.x;
    const pz = pointerWorld.current.y;

    for (let i = 0; i < totalCount; i++) {
      const tile = tiles[i];
      if (!tile.isVisible) continue;

      const { radialMask, edgeFade, centerBoost } = tile;

      // Organic idle scatter wave (matches the raised clustered center in the reference)
      const waveA = Math.sin(t * 1.1 + tile.phase) * 0.5 + 0.5;
      const waveB = Math.cos(t * 0.65 + tile.x * 0.6 - tile.z * 0.55) * 0.5 + 0.5;
      const idleHeight =
        0.04 +
        centerBoost * (0.28 + waveA * 0.62 * tile.scatterBias + waveB * 0.28);

      // Cursor proximity rise
      const distCursor = Math.hypot(tile.x - px, tile.z - pz);
      const cursorInfluence =
        interactive && pointerActive.current
          ? Math.exp(-distCursor * distCursor * 0.36) * 1.05
          : 0;

      // Expanding click ripples
      let rippleInfluence = 0;
      for (let r = 0; r < ripples.current.length; r++) {
        const rip = ripples.current[r];
        const d = Math.hypot(tile.x - rip.x, tile.z - rip.z);
        const radius = rip.age * 3.8;
        const ring = Math.exp(-Math.pow((d - radius) / 0.55, 2));
        rippleInfluence += ring * Math.exp(-rip.age * 1.45) * 1.15;
      }

      const rawTarget =
        (idleHeight + cursorInfluence + rippleInfluence) *
        maxHeight *
        (0.18 + radialMask * 0.82);

      // Smooth damped height update
      tile.height = THREE.MathUtils.lerp(
        tile.height,
        Math.max(0.02, rawTarget),
        1 - Math.exp(-stepDelta * 6.5)
      );

      dummy.position.set(tile.x, 0, tile.z);
      dummy.scale.set(1, tile.height, 1);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);

      // Per-instance height gradient fading cleanly into #070709 at edges
      const heightRatio = Math.min(1, tile.height / (maxHeight * 1.05));
      tempColor.copy(colorMid).lerp(colorAccent, Math.pow(heightRatio, 0.9));
      tempColor.lerp(colorBase, 1 - Math.min(1, edgeFade * (0.45 + heightRatio * 0.75)));
      mesh.setColorAt(i, tempColor);
    }

    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  });

  return (
    <>
      <color attach="background" args={[baseColor]} />
      <fog attach="fog" args={[baseColor, 9.5, 19]} />

      {/* Lightweight 2-light Lambert rig matching monochrome dark studio aesthetic */}
      <ambientLight intensity={0.48} color="#d4d4d8" />
      <directionalLight position={[4, 9, 4]} intensity={2.2} color="#ffffff" />

      <instancedMesh
        ref={meshRef}
        args={[geometry, undefined, totalCount]}
        frustumCulled={false}
      >
        <meshLambertMaterial color="#ffffff" />
      </instancedMesh>
    </>
  );
}

export default function GridRiseBackground({
  opacity = 0.92,
  dpr = [1, 1.25],
  className = "",
  ...sceneProps
}: GridRiseBackgroundProps) {
  return (
    <div
      className={`pointer-events-none h-full w-full ${className}`}
      style={{ opacity }}
      aria-hidden="true"
    >
      <Canvas
        dpr={dpr}
        camera={{ position: [7.6, 7.2, 7.6], fov: 30, near: 0.1, far: 45 }}
        onCreated={({ camera }) => {
          camera.lookAt(0, 0.25, 0);
        }}
        gl={{
          antialias: true,
          alpha: false,
          powerPreference: "high-performance",
        }}
      >
        <GridRiseScene {...sceneProps} />
      </Canvas>
    </div>
  );
}
