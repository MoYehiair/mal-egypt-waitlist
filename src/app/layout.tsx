import type { Metadata, Viewport } from "next";
import { Fraunces, Outfit } from "next/font/google";
import "./globals.css";

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  display: "swap",
});

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
  display: "swap",
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
  "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Mal Egypt Waitlist — Fair lending, built for Egypt",
  description:
    "Join the Mal waitlist for Egypt. Be first to access a modern lending product designed for Egyptian earners — transparent terms, mobile-first, no silent surprises.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Mal Egypt Waitlist — Fair lending, built for Egypt",
    description:
      "Join the Mal waitlist for Egypt. Be first to access a modern lending product designed for Egyptian earners.",
    url: siteUrl,
    siteName: "Mal",
    locale: "en_EG",
    type: "website",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0f6b56",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${fraunces.variable} ${outfit.variable} h-full`}>
      <body className="min-h-full antialiased">{children}</body>
    </html>
  );
}
