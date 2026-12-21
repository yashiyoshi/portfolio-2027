import type { Metadata, Viewport } from "next";
import { Instrument_Sans, Roboto_Mono } from "next/font/google";
import { Backdrop } from "@/components/backdrop";
import { getProfile, getSettings } from "@/lib/content";
import { siteUrl } from "@/lib/site";
import "./globals.css";
import "./landing.css";

const instrumentSans = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-instrument-sans",
});

const robotoMono = Roboto_Mono({
  subsets: ["latin"],
  variable: "--font-roboto-mono",
});

export const viewport: Viewport = {
  themeColor: "#070C16",
};

export async function generateMetadata(): Promise<Metadata> {
  const [settings, profile] = await Promise.all([getSettings(), getProfile()]);
  const { title, description } = settings;
  const image = settings.socialImage
    ? { url: settings.socialImage }
    : { url: "/og.png", width: 1200, height: 630, alt: [profile.name, ...profile.titles].join(", ") };

  return {
    metadataBase: new URL(siteUrl),
    title,
    description,
    alternates: { canonical: "/" },
    openGraph: { type: "website", url: "/", siteName: title, title, description, images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${instrumentSans.variable} ${robotoMono.variable}`} data-scroll-behavior="smooth">
      <body className="text-body font-sans antialiased">
        <Backdrop />
        {children}
      </body>
    </html>
  );
}
