import type { NextConfig } from "next";
import { execSync } from "node:child_process";
import { createHash } from "node:crypto";

function getDevVersionTag(): string {
  if (process.env.NODE_ENV !== "development") return "";
  try {
    const sha = execSync("git rev-parse --short HEAD", {
      stdio: ["ignore", "pipe", "ignore"],
    })
      .toString()
      .trim();
    const dirty = execSync("git status --porcelain", {
      stdio: ["ignore", "pipe", "ignore"],
    })
      .toString()
      .trim();
    const diff = execSync("git diff HEAD", {
      stdio: ["ignore", "pipe", "ignore"],
    }).toString();
    const combined = `${dirty}\n${diff}`.trim();
    if (!combined) return sha;
    const diffHash = createHash("sha1")
      .update(combined)
      .digest("hex")
      .slice(0, 4);
    return `${sha}+${diffHash}`;
  } catch {
    return "local";
  }
}

const nextConfig: NextConfig = {
  /* config options here */
  env: {
    NEXT_PUBLIC_DEV_VERSION: getDevVersionTag(),
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
