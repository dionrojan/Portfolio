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

/**
 * Normalizes ExtrudeGeometry UVs onto [0, 1] x [0, 1] based on bounding width & height
 * so our high-DPI canvas typography maps cleanly onto the front face.
 */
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

/**
 * Builds the taller back plate silhouette with a rounded top-right tab.
 * Origin at bottom-center (y = 0).
 */
function createBackPlateGeometry(): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  const r = 0.19;
  const mainY = 2.68;
  const tabY = BACK_HEIGHT;

  // Bottom-left → bottom-right
  s.moveTo(-HALF_W, 0);
  s.lineTo(HALF_W, 0);
  // Right edge up to tab
  s.lineTo(HALF_W, tabY - r);
  s.quadraticCurveTo(HALF_W, tabY, HALF_W - r, tabY);
  // Tab top edge
  s.lineTo(0.86, tabY);
  // Smooth S-curve down from tab to main left top edge
  s.bezierCurveTo(0.68, tabY, 0.64, mainY, 0.44, mainY);
  // Main top edge to top-left corner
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

/**
 * Builds the shorter front cover silhouette with a rounded center-right tab.
 * Origin at bottom-center (y = 0) so rotating around X hinges it open smoothly.
 */
function createFrontCoverGeometry(): THREE.ExtrudeGeometry {
  const r = 0.18;
  const mainY = 2.04;
  const tabY = FRONT_HEIGHT;

  const fixed = new THREE.Shape();
  fixed.moveTo(-HALF_W, 0);
  fixed.lineTo(HALF_W, 0);
  fixed.lineTo(HALF_W, tabY - r);
  fixed.quadraticCurveTo(HALF_W, tabY, HALF_W - r, tabY);
  fixed.lineTo(0.05, tabY);
  fixed.bezierCurveTo(-0.14, tabY, -0.18, mainY, -0.38, mainY);
  fixed.lineTo(-HALF_W + r, mainY);
  fixed.quadraticCurveTo(-HALF_W, mainY, -HALF_W, mainY - r);
  fixed.lineTo(-HALF_W, 0);

  const geo = new THREE.ExtrudeGeometry(fixed, {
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

export default function PortfolioFolder({
  isOpening,
  onOpenRequest,
  onOpenComplete,
}: PortfolioFolderProps) {
  const rootRef = useRef<THREE.Group>(null);
  const frontPivotRef = useRef<THREE.Group>(null);
  const sheetRefs = useRef<(THREE.Mesh | null)[]>([]);
  const openProgress = useRef(0);
  const hasCompleted = useRef(false);
  const [hovered, setHovered] = useState(false);

  const { viewport, camera } = useThree();

  // Scale gracefully on narrow/mobile viewports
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
    sheetTextures,
    sheetGeo,
  } = useMemo(() => {
    return {
      backGeo: createBackPlateGeometry(),
      frontGeo: createFrontCoverGeometry(),
      backTexture: createBackPlateTexture(),
      frontTexture: createFrontCoverTexture(),
      sheetTextures: FOLDER_CONTENT.innerLabels.map((label, i) =>
        createSheetTexture(label, i)
      ),
      sheetGeo: new THREE.BoxGeometry(FOLDER_WIDTH - 0.34, 1.98, 0.012),
    };
  }, []);

  // Clean up GPU geometries & textures on unmount
  useEffect(() => {
    return () => {
      backGeo.dispose();
      frontGeo.dispose();
      sheetGeo.dispose();
      backTexture.dispose();
      frontTexture.dispose();
      sheetTextures.forEach((t) => t.dispose());
    };
  }, [backGeo, frontGeo, sheetGeo, backTexture, frontTexture, sheetTextures]);

  // Pointer cursor feedback when hovering the 3D folder
  useEffect(() => {
    document.body.style.cursor = hovered && !isOpening ? "pointer" : "auto";
    return () => {
      document.body.style.cursor = "auto";
    };
  }, [hovered, isOpening]);

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const t = state.clock.getElapsedTime();

    if (rootRef.current) {
      // Gentle idle floating motion
      const floatY = Math.sin(t * 1.15) * 0.055;
      const targetY = -BACK_HEIGHT * 0.48 * baseScale + floatY;

      // Cursor tilt reactivity (clamped & damped)
      const pointerX = isOpening ? 0 : state.pointer.x;
      const pointerY = isOpening ? 0 : state.pointer.y;

      const targetRotY = pointerX * 0.28 + Math.sin(t * 0.45) * 0.025;
      const targetRotX = -pointerY * 0.16 + (hovered && !isOpening ? -0.04 : 0);
      const targetRotZ = -pointerX * 0.025;

      rootRef.current.position.y = THREE.MathUtils.lerp(
        rootRef.current.position.y,
        targetY,
        1 - Math.exp(-delta * 6)
      );
      rootRef.current.rotation.y = THREE.MathUtils.lerp(
        rootRef.current.rotation.y,
        targetRotY,
        1 - Math.exp(-delta * 6)
      );
      rootRef.current.rotation.x = THREE.MathUtils.lerp(
        rootRef.current.rotation.x,
        targetRotX,
        1 - Math.exp(-delta * 6)
      );
      rootRef.current.rotation.z = THREE.MathUtils.lerp(
        rootRef.current.rotation.z,
        targetRotZ,
        1 - Math.exp(-delta * 6)
      );

      // Slight scale lift on hover
      const hoverBoost = hovered && !isOpening ? 1.03 : 1;
      const nextScale = THREE.MathUtils.lerp(
        rootRef.current.scale.x,
        baseScale * hoverBoost,
        1 - Math.exp(-delta * 7)
      );
      rootRef.current.scale.setScalar(nextScale);
    }

    // Opening timeline progression
    if (isOpening) {
      openProgress.current = Math.min(1, openProgress.current + delta * 0.95);
      const p = openProgress.current;
      // Smooth ease-out-cubic
      const eased = 1 - Math.pow(1 - p, 3);

      // Camera glides subtly into the folder as it opens
      camera.position.z = THREE.MathUtils.lerp(6.8, 4.35, eased);
      camera.position.y = THREE.MathUtils.lerp(0.1, 0.35, eased);

      if (p >= 0.88 && !hasCompleted.current) {
        hasCompleted.current = true;
        onOpenComplete();
      }
    } else {
      openProgress.current = Math.max(0, openProgress.current - delta * 2.2);
      camera.position.z = THREE.MathUtils.lerp(
        camera.position.z,
        6.8,
        1 - Math.exp(-delta * 5)
      );
      camera.position.y = THREE.MathUtils.lerp(
        camera.position.y,
        0.1,
        1 - Math.exp(-delta * 5)
      );
    }

    // Front cover hinges forward on hover (peek) and swings open on click
    if (frontPivotRef.current) {
      const targetAngle = isOpening
        ? 1.65
        : hovered
          ? 0.24
          : 0.03;
      frontPivotRef.current.rotation.x = THREE.MathUtils.lerp(
        frontPivotRef.current.rotation.x,
        targetAngle,
        1 - Math.exp(-delta * (isOpening ? 5.2 : 7))
      );
    }

    // Inner dossier sheets lift & fan slightly on hover, glide out when opened
    sheetRefs.current.forEach((mesh, i) => {
      if (!mesh) return;
      const baseY = 1.18 + i * 0.08;
      const hoverLift = hovered && !isOpening ? 0.14 + i * 0.06 : 0;
      const openLift = isOpening ? openProgress.current * (1.1 + i * 0.32) : 0;
      const targetZ = 0.02 + i * 0.028 + (isOpening ? openProgress.current * (0.28 + i * 0.14) : 0);
      const targetRotZ = isOpening
        ? openProgress.current * ((i - 1) * 0.085)
        : hovered
          ? (i - 1) * 0.018
          : 0;

      mesh.position.y = THREE.MathUtils.lerp(
        mesh.position.y,
        baseY + hoverLift + openLift,
        1 - Math.exp(-delta * 6.5)
      );
      mesh.position.z = THREE.MathUtils.lerp(
        mesh.position.z,
        targetZ,
        1 - Math.exp(-delta * 6.5)
      );
      mesh.rotation.z = THREE.MathUtils.lerp(
        mesh.rotation.z,
        targetRotZ,
        1 - Math.exp(-delta * 6.5)
      );
    });
  });

  return (
    <>
      {/* Studio dark-mode lighting designed for metallic-matte rim highlights */}
      <ambientLight intensity={0.45} />
      <directionalLight position={[-4.5, 5.2, 5.5]} intensity={2.4} color="#f5f7ff" />
      <directionalLight position={[4.5, 2.2, 2.8]} intensity={1.1} color="#c7d0ff" />
      <directionalLight position={[0, -3.5, 4.0]} intensity={0.35} color="#7a8298" />

      {/* Subtle procedural studio reflections without external HDR download */}
      <Environment resolution={256} frames={1}>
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

        {/* Bottom spine hinge strip connecting front & back visually */}
        <mesh position={[0, 0.02, 0.03]}>
          <boxGeometry args={[FOLDER_WIDTH, 0.06, 0.24]} />
          <meshStandardMaterial color="#101013" roughness={0.65} metalness={0.35} />
        </mesh>

        {/* Inner dossier sheets */}
        {sheetTextures.map((tex, i) => (
          <mesh
            key={i}
            ref={(el) => {
              sheetRefs.current[i] = el;
            }}
            geometry={sheetGeo}
            position={[0, 1.18 + i * 0.08, 0.02 + i * 0.028]}
          >
            <meshStandardMaterial
              map={tex}
              roughness={0.65}
              metalness={0.18}
            />
          </mesh>
        ))}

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
