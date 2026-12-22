import type { Metadata, Viewport } from "next";
import { GeistMono } from "geist/font/mono";
import { GeistPixelSquare } from "geist/font/pixel/square";
import { GeistSans } from "geist/font/sans";
import profile from "@/lib/profile.json";
import "./globals.css";

// Vercel sets its own production address at build time, so a custom domain is picked up without an edit here.
const host = process.env.VERCEL_PROJECT_PRODUCTION_URL ?? "portfolio-theta-beryl-mv8vkjb6o2.vercel.app";
const title = `${profile.name}, ${profile.role}`;

export const metadata: Metadata = {
  title,
  description: profile.bio,
  metadataBase: new URL(`https://${host}`),
  alternates: { canonical: "/" },
  openGraph: {
    title,
    description: profile.bio,
    url: "/",
    siteName: profile.name,
    images: [{ url: "/og.jpg", width: 1200, height: 630, alt: `The ID badge of ${title}` }],
    type: "website",
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#eef3f7",
  colorScheme: "light",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable} ${GeistPixelSquare.variable}`}>
      <body className="antialiased">{children}</body>
    </html>
  );
}
