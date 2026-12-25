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
    const fitWidth = (viewport.width * 0.78) / FOLDER_WIDTH;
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
      sheetGeo: new THREE.BoxGeometry(FOLDER_WIDTH - 0.3, 2.08, 0.014),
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
      // Single deterministic timeline (~0.85s) so opening feels crisp & lag-free
      openProgress.current = Math.min(1, openProgress.current + delta * 1.18);
      const p = openProgress.current;
      const eased = easeOutCubic(p);
      const liftEased = easeInOutCubic(Math.min(1, p * 1.05));

      if (rootRef.current) {
        rootRef.current.rotation.x = THREE.MathUtils.lerp(rootRef.current.rotation.x, 0, 1 - Math.exp(-delta * 10));
        rootRef.current.rotation.y = THREE.MathUtils.lerp(rootRef.current.rotation.y, 0, 1 - Math.exp(-delta * 10));
        rootRef.current.rotation.z = THREE.MathUtils.lerp(rootRef.current.rotation.z, 0, 1 - Math.exp(-delta * 10));
        rootRef.current.position.y = THREE.MathUtils.lerp(
          rootRef.current.position.y,
          -BACK_HEIGHT * 0.48 * baseScale,
          1 - Math.exp(-delta * 10)
        );
        rootRef.current.scale.setScalar(baseScale);
      }

      // Front cover swings cleanly open
      if (frontPivotRef.current) {
        frontPivotRef.current.rotation.x = THREE.MathUtils.lerp(0.2, 1.85, eased);
      }

      // Single sheet rises smoothly straight up & forward toward the viewer
      if (sheetRef.current) {
        sheetRef.current.position.y = THREE.MathUtils.lerp(1.36, 2.15, liftEased);
        sheetRef.current.position.z = THREE.MathUtils.lerp(0.04, 1.35, liftEased);
        sheetRef.current.rotation.z = THREE.MathUtils.lerp(sheetRef.current.rotation.z, 0, 1 - Math.exp(-delta * 12));
        const sheetScale = THREE.MathUtils.lerp(1, 1.38, liftEased);
        sheetRef.current.scale.set(sheetScale, sheetScale, 1);
      }

      // Camera glides smoothly into the single rising sheet
      camera.position.z = THREE.MathUtils.lerp(6.8, 3.85, liftEased);
      camera.position.y = THREE.MathUtils.lerp(0.1, 0.42, liftEased);

      if (p >= 0.78 && !hasCompleted.current) {
        hasCompleted.current = true;
        onOpenComplete();
      }
      return;
    }

    // Idle & hover state
    openProgress.current = 0;

    if (rootRef.current) {
      const floatY = Math.sin(t * 1.15) * 0.055;
      const targetY = -BACK_HEIGHT * 0.48 * baseScale + floatY;
      const pointerX = state.pointer.x;
      const pointerY = state.pointer.y;

      const targetRotY = pointerX * 0.28 + Math.sin(t * 0.45) * 0.025;
      const targetRotX = -pointerY * 0.16 + (hovered ? -0.04 : 0);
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
