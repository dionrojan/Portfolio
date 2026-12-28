import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const siteUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : "http://localhost:3000";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#070709",
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Dion — Portfolio",
  description:
    "Personal developer portfolio of Dion, featuring interactive 3D entry, software projects, and experiments.",
  openGraph: {
    title: "Dion — Portfolio",
    description:
      "CS student building local-first desktop tools, Linux audio utilities, and interactive web experiences.",
    type: "website",
    images: [{ url: "/profile.jpg", alt: "Dion" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Dion — Portfolio",
    description:
      "CS student building local-first desktop tools, Linux audio utilities, and interactive web experiences.",
    images: ["/profile.jpg"],
  },
  other: {
    "darkreader-lock": "",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} dark h-full antialiased`}
    >
      <body className="min-h-full bg-[#070709] text-[#ececef] flex flex-col">
        {children}
      </body>
    </html>
  );
}
