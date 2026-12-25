import * as THREE from "three";

export const FOLDER_CONTENT = {
  subtitle: "Dion",
  title: "Portfolio",
  year: "2026",
  innerLabels: ["lookaway-pause", "AdaptiveEQ", "Hackathon Prototypes"],
};

function drawMatteNoise(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  alpha = 0.03
) {
  const imageData = ctx.getImageData(0, 0, width, height);
  const data = imageData.data;
  for (let i = 0; i < data.length; i += 4) {
    const n = (Math.random() - 0.5) * 255 * alpha;
    data[i] = Math.min(255, Math.max(0, data[i] + n));
    data[i + 1] = Math.min(255, Math.max(0, data[i + 1] + n));
    data[i + 2] = Math.min(255, Math.max(0, data[i + 2] + n));
  }
  ctx.putImageData(imageData, 0, 0);
}

/**
 * Generates a crisp high-DPI texture matching the exact bounds of the front cover shape:
 * X: [-W/2, W/2], Y: [0, H]
 */
export function createFrontCoverTexture(): THREE.CanvasTexture {
  const width = 2048;
  const height = 1120;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;

  // Rich dark charcoal matte base with subtle diagonal studio light falloff
  const bg = ctx.createLinearGradient(0, 0, width, height);
  bg.addColorStop(0, "#1c1c20");
  bg.addColorStop(0.45, "#141417");
  bg.addColorStop(1, "#0d0d10");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Very subtle soft sheen across upper-left (inspired by the reference)
  const sheen = ctx.createRadialGradient(
    width * 0.18,
    height * 0.15,
    40,
    width * 0.25,
    height * 0.25,
    width * 0.72
  );
  sheen.addColorStop(0, "rgba(255, 255, 255, 0.055)");
  sheen.addColorStop(0.5, "rgba(255, 255, 255, 0.015)");
  sheen.addColorStop(1, "rgba(255, 255, 255, 0)");
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, width, height);

  // Subtle paper/anodized grain
  drawMatteNoise(ctx, width, height, 0.035);

  // Thin crisp edge highlight along the bottom/left contour inside UV
  ctx.fillStyle = "rgba(255, 255, 255, 0.03)";
  ctx.fillRect(0, height - 3, width, 3);

  // Subtitle
  ctx.textBaseline = "alphabetic";
  ctx.textAlign = "left";
  ctx.fillStyle = "rgba(220, 222, 228, 0.72)";
  ctx.font = '400 50px "Geist", "Inter", system-ui, -apple-system, sans-serif';
  ctx.fillText(FOLDER_CONTENT.subtitle, 118, 445);

  // Main "Portfolio" bold wordmark
  ctx.fillStyle = "#e6e6e8";
  ctx.font = '700 326px "Geist", "Inter", system-ui, -apple-system, sans-serif';
  ctx.letterSpacing = "-12px";
  ctx.fillText(FOLDER_CONTENT.title, 108, 745);
  ctx.letterSpacing = "0px";

  // Subtle year bottom-right
  ctx.textAlign = "right";
  ctx.fillStyle = "rgba(220, 222, 228, 0.58)";
  ctx.font = '400 44px "Geist Mono", "Inter", monospace, sans-serif';
  ctx.fillText(FOLDER_CONTENT.year, width - 110, height - 92);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Generates the subtle anodized grey back plate texture with small corner icons.
 */
export function createBackPlateTexture(): THREE.CanvasTexture {
  const width = 2048;
  const height = 1380;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;

  const bg = ctx.createLinearGradient(0, 0, width, height);
  bg.addColorStop(0, "#3a3a40");
  bg.addColorStop(0.28, "#28282d");
  bg.addColorStop(0.75, "#19191c");
  bg.addColorStop(1, "#121215");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Soft top-left highlight matching studio rim light
  const glow = ctx.createRadialGradient(
    width * 0.08,
    height * 0.14,
    20,
    width * 0.15,
    height * 0.2,
    width * 0.55
  );
  glow.addColorStop(0, "rgba(255, 255, 255, 0.12)");
  glow.addColorStop(0.5, "rgba(255, 255, 255, 0.025)");
  glow.addColorStop(1, "rgba(255, 255, 255, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  drawMatteNoise(ctx, width, height, 0.028);

  // Tiny bottom-right arrow mark (top-left of visible back plate)
  ctx.save();
  ctx.strokeStyle = "rgba(230, 232, 238, 0.65)";
  ctx.lineWidth = 10;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  const ax = 122;
  const ay = 345;
  ctx.beginPath();
  ctx.moveTo(ax, ay);
  ctx.lineTo(ax + 44, ay + 44);
  ctx.moveTo(ax + 44, ay + 12);
  ctx.lineTo(ax + 44, ay + 44);
  ctx.lineTo(ax + 12, ay + 44);
  ctx.stroke();
  ctx.restore();

  // Small minimal delta/A mark on the top-right tab
  ctx.save();
  const tx = width - 172;
  const ty = 132;
  ctx.fillStyle = "rgba(235, 237, 242, 0.72)";
  ctx.beginPath();
  ctx.moveTo(tx, ty - 30);
  ctx.lineTo(tx + 34, ty + 28);
  ctx.lineTo(tx + 12, ty + 28);
  ctx.lineTo(tx, ty + 6);
  ctx.lineTo(tx - 12, ty + 28);
  ctx.lineTo(tx - 34, ty + 28);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Generates a subtle matte paper/card texture for the inner sheets.
 */
export function createSheetTexture(label: string, index: number): THREE.CanvasTexture {
  const width = 1024;
  const height = 512;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;

  const tones = ["#2c2d34", "#24252b", "#1e1f24"];
  ctx.fillStyle = tones[index % tones.length];
  ctx.fillRect(0, 0, width, height);

  // Subtle top accent border
  ctx.fillStyle = index === 0 ? "rgba(255,255,255,0.45)" : "rgba(255,255,255,0.18)";
  ctx.fillRect(0, 0, width, 4);

  // Index + label tucked near the top
  ctx.fillStyle = "rgba(235, 237, 242, 0.7)";
  ctx.font = '500 28px "Geist Mono", monospace, sans-serif';
  ctx.fillText(`0${index + 1}  /  ${label}`, 46, 56);

  // Subtle wireframe/document lines to evoke real dossier sheets
  ctx.fillStyle = "rgba(255, 255, 255, 0.08)";
  ctx.fillRect(46, 98, 280, 10);
  ctx.fillRect(46, 122, 420, 8);
  ctx.fillRect(46, 144, 340, 8);

  drawMatteNoise(ctx, width, height, 0.02);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}
