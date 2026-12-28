import type { ReactNode } from "react";
import { GitHubIcon } from "./GitHubIcon";

const svgProps = {
  viewBox: "0 0 24 24",
  className: "h-3.5 w-3.5 shrink-0 text-zinc-400",
  "aria-hidden": true as const,
  suppressHydrationWarning: true as const,
};

export function StackIcon({ name }: { name: string }): ReactNode {
  switch (name) {
    case "Python":
      return (
        <svg {...svgProps} fill="currentColor">
          <path d="M11.9 2C7.4 2 7.7 4 7.7 4v2.1h4.3v.6H5.9S3 6.4 3 10.9c0 4.5 2.5 4.3 2.5 4.3h1.5v-2.1s-.1-2.5 2.5-2.5h4.2s2.4 0 2.4-2.3V4.4S16.5 2 11.9 2zm-2.3 1.4a.8.8 0 1 1 0 1.6.8.8 0 0 1 0-1.6z" />
          <path
            d="M12.1 22c4.5 0 4.2-2 4.2-2v-2.1H12v-.6h6.1S21 17.6 21 13.1c0-4.5-2.5-4.3-2.5-4.3H17v2.1s.1 2.5-2.5 2.5h-4.2s-2.4 0-2.4 2.3v3.9S7.5 22 12.1 22zm2.3-1.4a.8.8 0 1 1 0-1.6.8.8 0 0 1 0 1.6z"
            opacity="0.7"
          />
        </svg>
      );
    case "Java":
      return (
        <svg
          {...svgProps}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M10 3c1 1.4-.8 2.2 0 3.6" />
          <path d="M14 2.5c1 1.4-.8 2.2 0 3.6" />
          <path d="M5 10h11v4a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5v-4z" />
          <path d="M16 11h1.8a2.2 2.2 0 0 1 0 4.4H16" />
          <path d="M4 21h13" />
        </svg>
      );
    case "Spring Boot":
      return (
        <svg
          {...svgProps}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12 2.5 20.5 7.2v9.6L12 21.5 3.5 16.8V7.2L12 2.5z" />
          <path d="M15.8 8.8c-4.5-.3-7.6 2.2-7.6 6.2 2.8.3 6.2-1.2 7.6-6.2z" />
          <path d="M8.5 14.8 13.2 11" />
        </svg>
      );
    case "TypeScript":
      return (
        <svg {...svgProps} fill="none">
          <rect
            x="2.5"
            y="2.5"
            width="19"
            height="19"
            rx="3.5"
            stroke="currentColor"
            strokeWidth="1.6"
          />
          <path
            d="M7.5 11h4.5m-2.25 0v6.5M14.2 16.6c.5.5 1.3.8 2.2.8 1.2 0 2-.6 2-1.5 0-.8-.5-1.2-1.8-1.6-1.1-.3-1.9-.7-1.9-1.7 0-.9.8-1.6 2-1.6.8 0 1.5.2 2 .6"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "React / Next.js":
      return (
        <svg
          {...svgProps}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
        >
          <circle cx="12" cy="12" r="1.6" fill="currentColor" />
          <ellipse cx="12" cy="12" rx="9" ry="3.6" />
          <ellipse
            cx="12"
            cy="12"
            rx="9"
            ry="3.6"
            transform="rotate(60 12 12)"
          />
          <ellipse
            cx="12"
            cy="12"
            rx="9"
            ry="3.6"
            transform="rotate(120 12 12)"
          />
        </svg>
      );
    case "Three.js":
      return (
        <svg
          {...svgProps}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinejoin="round"
        >
          <polygon points="12,3 21,19 3,19" />
          <polygon points="12,9.5 16.5,17 7.5,17" />
        </svg>
      );
    case "Linux / Fedora KDE":
      return (
        <svg
          {...svgProps}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect x="3" y="4" width="18" height="16" rx="3" />
          <path d="m7.5 9.5 3 2.5-3 2.5" />
          <path d="M12.5 14.5h4" />
        </svg>
      );
    case "Git & GitHub":
      return <GitHubIcon className="h-3.5 w-3.5 shrink-0 text-zinc-400" />;
    default:
      return null;
  }
}
