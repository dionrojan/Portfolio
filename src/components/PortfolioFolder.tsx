"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import {
  FOLDER_CONTENT,
  createBackPlateTexture,
  createFrontCoverTexture,
  createSheetTexture,
} from "./folderTextures";

interface PortfolioFolderProps {
  isOpening: boolean;
  onOpenRequest: () => void;
  onOpenComplete: () => void;
}

const FOLDER_WIDTH = 4.6;
const HALF_W = FOLDER_WIDTH / 2;
const BACK_HEIGHT = 3.08;
const FRONT_HEIGHT = 2.48;
const SHEET_W = FOLDER_WIDTH - 0.3;
const SHEET_H = 2.08;

function normalizeShapeUVs(
  geometry: THREE.ExtrudeGeometry,
  width: number,
  height: number
) {
  const pos = geometry.attributes.position;
  const uv = geometry.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    uv.setXY(i, (x + width / 2) / width, y / height);
  }
  uv.needsUpdate = true;
}

function createBackPlateGeometry(): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  const r = 0.19;
  const mainY = 2.68;
  const tabY = BACK_HEIGHT;

  s.moveTo(-HALF_W, 0);
  s.lineTo(HALF_W, 0);
  s.lineTo(HALF_W, tabY - r);
  s.quadraticCurveTo(HALF_W, tabY, HALF_W - r, tabY);
  s.lineTo(0.86, tabY);
  s.bezierCurveTo(0.68, tabY, 0.64, mainY, 0.44, mainY);
  s.lineTo(-HALF_W + r, mainY);
  s.quadraticCurveTo(-HALF_W, mainY, -HALF_W, mainY - r);
  s.lineTo(-HALF_W, 0);

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.055,
    bevelEnabled: true,
    bevelThickness: 0.018,
    bevelSize: 0.016,
    bevelSegments: 5,
    curveSegments: 32,
  });
  normalizeShapeUVs(geo, FOLDER_WIDTH, BACK_HEIGHT);
  return geo;
}

function createFrontCoverGeometry(): THREE.ExtrudeGeometry {
  const r = 0.18;
  const mainY = 2.04;
  const tabY = FRONT_HEIGHT;

  const s = new THREE.Shape();
  s.moveTo(-HALF_W, 0);
  s.lineTo(HALF_W, 0);
  s.lineTo(HALF_W, tabY - r);
  s.quadraticCurveTo(HALF_W, tabY, HALF_W - r, tabY);
  s.lineTo(0.05, tabY);
  s.bezierCurveTo(-0.14, tabY, -0.18, mainY, -0.38, mainY);
  s.lineTo(-HALF_W + r, mainY);
  s.quadraticCurveTo(-HALF_W, mainY, -HALF_W, mainY - r);
  s.lineTo(-HALF_W, 0);

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.048,
    bevelEnabled: true,
    bevelThickness: 0.016,
    bevelSize: 0.014,
    bevelSegments: 5,
    curveSegments: 32,
  });
  normalizeShapeUVs(geo, FOLDER_WIDTH, FRONT_HEIGHT);
  return geo;
}

function easeOutCubic(x: number): number {
  return 1 - Math.pow(1 - x, 3);
}

function easeInOutCubic(x: number): number {
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

export default function PortfolioFolder({
  isOpening,
  onOpenRequest,
  onOpenComplete,
}: PortfolioFolderProps) {
  const rootRef = useRef<THREE.Group>(null);
  const frontPivotRef = useRef<THREE.Group>(null);
  const sheetRef = useRef<THREE.Mesh>(null);
  const openProgress = useRef(0);
  const hasCompleted = useRef(false);
  const [hovered, setHovered] = useState(false);

  const { viewport, camera } = useThree();

  const baseScale = useMemo(() => {
    const isPortrait = viewport.width < viewport.height;
    const fitWidth = (viewport.width * (isPortrait ? 0.72 : 0.78)) / FOLDER_WIDTH;
    const fitHeight = (viewport.height * 0.68) / BACK_HEIGHT;
    return Math.min(1.05, fitWidth, fitHeight);
  }, [viewport.width, viewport.height]);

  const {
    backGeo,
    frontGeo,
    backTexture,
    frontTexture,
    sheetTexture,
    sheetGeo,
  } = useMemo(() => {
    return {
      backGeo: createBackPlateGeometry(),
      frontGeo: createFrontCoverGeometry(),
      backTexture: createBackPlateTexture(),
      frontTexture: createFrontCoverTexture(),
      sheetTexture: createSheetTexture(FOLDER_CONTENT.sheetLabel, 0),
      sheetGeo: new THREE.BoxGeometry(SHEET_W, SHEET_H, 0.014),
    };
  }, []);

  useEffect(() => {
    return () => {
      backGeo.dispose();
      frontGeo.dispose();
      sheetGeo.dispose();
      backTexture.dispose();
      frontTexture.dispose();
      sheetTexture.dispose();
    };
  }, [backGeo, frontGeo, sheetGeo, backTexture, frontTexture, sheetTexture]);

  useEffect(() => {
    document.body.style.cursor = hovered && !isOpening ? "pointer" : "auto";
    return () => {
      document.body.style.cursor = "auto";
    };
  }, [hovered, isOpening]);

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.033);
    const t = state.clock.getElapsedTime();

    if (isOpening) {
      // Aspect-adaptive opening (~1.08s): smooth, unhurried, and completes before heavy hero WebGL mounts
      openProgress.current = Math.min(1, openProgress.current + delta * 0.92);
      const p = openProgress.current;
      const eased = easeOutCubic(p);
      const liftEased = easeInOutCubic(Math.min(1, p * 1.08));
      const expandT = easeInOutCubic(Math.max(0, Math.min(1, (p - 0.24) / 0.72)));

      if (rootRef.current) {
        rootRef.current.rotation.x = THREE.MathUtils.lerp(rootRef.current.rotation.x, 0, 1 - Math.exp(-delta * 10));
        rootRef.current.rotation.y = THREE.MathUtils.lerp(rootRef.current.rotation.y, 0, 1 - Math.exp(-delta * 10));
        rootRef.current.rotation.z = THREE.MathUtils.lerp(rootRef.current.rotation.z, 0, 1 - Math.exp(-delta * 10));
        // Folder gently settles downward as the sheet rises & expands to match the viewport
        rootRef.current.position.y = THREE.MathUtils.lerp(
          -BACK_HEIGHT * 0.48 * baseScale,
          -BACK_HEIGHT * 0.72 * baseScale,
          expandT
        );
        rootRef.current.scale.setScalar(baseScale);
      }

      // Front cover swings cleanly open (~82 deg) without flipping upside-down, then hides behind the expanding sheet
      if (frontPivotRef.current) {
        frontPivotRef.current.rotation.x = THREE.MathUtils.lerp(0.2, 1.44, eased);
        frontPivotRef.current.visible = expandT < 0.6;
      }

      // Sheet rises out of the folder pocket, then smoothly scales to the exact viewport aspect ratio
      if (sheetRef.current) {
        const riseY = THREE.MathUtils.lerp(1.36, 1.86, Math.min(1, liftEased * 1.35));
        const centerY = BACK_HEIGHT * 0.72;
        sheetRef.current.position.y = THREE.MathUtils.lerp(riseY, centerY, expandT);
        sheetRef.current.position.z = THREE.MathUtils.lerp(0.04, 1.25, expandT);
        sheetRef.current.rotation.z = THREE.MathUtils.lerp(sheetRef.current.rotation.z, 0, 1 - Math.exp(-delta * 12));

        const fullScaleX = (viewport.width * 1.18) / (SHEET_W * baseScale);
        const fullScaleY = (viewport.height * 1.18) / (SHEET_H * baseScale);
        sheetRef.current.scale.set(
          THREE.MathUtils.lerp(1, Math.max(1.25, fullScaleX), expandT),
          THREE.MathUtils.lerp(1, Math.max(1.25, fullScaleY), expandT),
          1
        );
      }

      // Subtle camera push without clipping horizontal edges on portrait phones
      camera.position.z = THREE.MathUtils.lerp(6.8, 6.05, expandT);
      camera.position.y = THREE.MathUtils.lerp(0.1, 0.0, expandT);

      if (p >= 0.96 && !hasCompleted.current) {
        hasCompleted.current = true;
        onOpenComplete();
      }
      return;
    }

    // Idle & hover state
    openProgress.current = 0;

    if (rootRef.current) {
      const isPortrait = viewport.width < viewport.height;
      const floatY = Math.sin(t * 1.15) * 0.055;
      const targetY = -BACK_HEIGHT * 0.48 * baseScale + floatY;
      const pointerX = state.pointer.x;
      const pointerY = state.pointer.y;

      const idleYaw = Math.sin(t * 0.65) * (isPortrait ? 0.09 : 0.025);
      const idlePitch = Math.cos(t * 0.5) * (isPortrait ? 0.04 : 0);
      const targetRotY = pointerX * 0.28 + idleYaw;
      const targetRotX = -pointerY * 0.16 + idlePitch + (hovered ? -0.04 : 0);
      const targetRotZ = -pointerX * 0.025;
      const damp = 1 - Math.exp(-delta * 7);

      rootRef.current.position.y = THREE.MathUtils.lerp(rootRef.current.position.y, targetY, damp);
      rootRef.current.rotation.y = THREE.MathUtils.lerp(rootRef.current.rotation.y, targetRotY, damp);
      rootRef.current.rotation.x = THREE.MathUtils.lerp(rootRef.current.rotation.x, targetRotX, damp);
      rootRef.current.rotation.z = THREE.MathUtils.lerp(rootRef.current.rotation.z, targetRotZ, damp);

      const nextScale = THREE.MathUtils.lerp(
        rootRef.current.scale.x,
        baseScale * (hovered ? 1.03 : 1),
        damp
      );
      rootRef.current.scale.setScalar(nextScale);
    }

    if (frontPivotRef.current) {
      frontPivotRef.current.rotation.x = THREE.MathUtils.lerp(
        frontPivotRef.current.rotation.x,
        hovered ? 0.22 : 0.03,
        1 - Math.exp(-delta * 8)
      );
    }

    if (sheetRef.current) {
      const damp = 1 - Math.exp(-delta * 8);
      sheetRef.current.position.y = THREE.MathUtils.lerp(
        sheetRef.current.position.y,
        hovered ? 1.4 : 1.18,
        damp
      );
      sheetRef.current.position.z = THREE.MathUtils.lerp(sheetRef.current.position.z, 0.03, damp);
      sheetRef.current.rotation.z = THREE.MathUtils.lerp(sheetRef.current.rotation.z, 0, damp);
      sheetRef.current.scale.set(
        THREE.MathUtils.lerp(sheetRef.current.scale.x, 1, damp),
        THREE.MathUtils.lerp(sheetRef.current.scale.y, 1, damp),
        1
      );
    }

    camera.position.z = THREE.MathUtils.lerp(camera.position.z, 6.8, 1 - Math.exp(-delta * 6));
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, 0.1, 1 - Math.exp(-delta * 6));
  });

  return (
    <>
      <ambientLight intensity={0.45} />
      <directionalLight position={[-4.5, 5.2, 5.5]} intensity={2.4} color="#f5f7ff" />
      <directionalLight position={[4.5, 2.2, 2.8]} intensity={1.1} color="#c7d0ff" />
      <directionalLight position={[0, -3.5, 4.0]} intensity={0.35} color="#7a8298" />

      <Environment resolution={128} frames={1}>
        <Lightformer
          form="rect"
          intensity={2.4}
          position={[-4, 4, 3]}
          rotation={[0.4, 0.5, 0]}
          scale={[6, 2, 1]}
          color="#ffffff"
        />
        <Lightformer
          form="rect"
          intensity={1.4}
          position={[4, 3, 2]}
          rotation={[0.2, -0.6, 0]}
          scale={[5, 1.5, 1]}
          color="#cfd7ff"
        />
        <Lightformer
          form="ring"
          intensity={0.7}
          position={[0, 5, -3]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={8}
          color="#9aa3b8"
        />
      </Environment>

      <group
        ref={rootRef}
        position={[0, -BACK_HEIGHT * 0.48 * baseScale, 0]}
        scale={baseScale}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          setHovered(false);
        }}
        onClick={(e) => {
          e.stopPropagation();
          if (!isOpening) onOpenRequest();
        }}
      >
        {/* Back plate */}
        <mesh geometry={backGeo} position={[0, 0, -0.1]}>
          <meshStandardMaterial
            map={backTexture}
            color="#d8dae2"
            roughness={0.38}
            metalness={0.58}
          />
        </mesh>

        {/* Bottom spine hinge strip */}
        <mesh position={[0, 0.02, 0.03]}>
          <boxGeometry args={[FOLDER_WIDTH, 0.06, 0.24]} />
          <meshStandardMaterial color="#101013" roughness={0.65} metalness={0.35} />
        </mesh>

        {/* Single clean inner portfolio page (unlit so #070709 matches page bg identically) */}
        <mesh ref={sheetRef} geometry={sheetGeo} position={[0, 1.18, 0.03]}>
          <meshBasicMaterial map={sheetTexture} toneMapped={false} />
        </mesh>

        {/* Front hinged cover */}
        <group ref={frontPivotRef} position={[0, 0, 0.14]}>
          <mesh geometry={frontGeo}>
            <meshStandardMaterial
              map={frontTexture}
              color="#f2f2f5"
              roughness={0.46}
              metalness={0.42}
            />
          </mesh>
        </group>
      </group>
    </>
  );
}
