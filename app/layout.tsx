import type { Metadata, Viewport } from "next";
import { GeistMono } from "geist/font/mono";
import { GeistPixelSquare } from "geist/font/pixel/square";
import { GeistSans } from "geist/font/sans";
import profile from "@/lib/profile.json";
import "./globals.css";

// Vercel sets the site's production address at build time, custom domain included.
const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const title = `${profile.name}, ${profile.role}`;

export const metadata: Metadata = {
  title,
  description: profile.bio,
  metadataBase: host ? new URL(`https://${host}`) : undefined,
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
  themeColor: "#0a0c13",
  colorScheme: "dark",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable} ${GeistPixelSquare.variable}`}>
      <body className="antialiased">{children}</body>
    </html>
  );
}
