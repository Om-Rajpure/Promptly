import type { Metadata, Viewport } from "next";
import {
  JetBrains_Mono,
  Manrope,
  Playfair_Display
} from "next/font/google";
import { safeJsonLd } from "@/lib/security";
import { getSiteUrl } from "@/lib/supabase/config";
import "./globals.css";

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-manrope",
  display: "swap"
});

const playfairDisplay = Playfair_Display({
  subsets: ["latin"],
  weight: ["900"],
  style: ["italic"],
  variable: "--font-hero-serif",
  display: "swap"
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-jetbrains-mono",
  display: "swap"
});

const siteUrl = getSiteUrl();

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#FAF8F5"
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Promptly — Curated AI Photo & Video Prompt Library | OS7 × Promptly",
    template: "%s | Promptly by OS7"
  },
  description:
    "Discover curated AI photography and video prompts crafted for ChatGPT, Gemini, and visual creation tools. Search styles, inspect visual previews, and copy complete prompts in one tap.",
  applicationName: "Promptly",
  authors: [{ name: "OS7", url: "https://www.os7.in" }],
  creator: "OS7 Technology Studio",
  publisher: "OS7",
  alternates: {
    canonical: siteUrl
  },
  icons: {
    icon: [
      { url: "/brand-assets/promptly-favicon.svg", type: "image/svg+xml" },
      { url: "/icon.svg", type: "image/svg+xml" }
    ],
    apple: "/brand-assets/promptly-app-icon.svg"
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteUrl,
    siteName: "OS7 × Promptly",
    title: "Promptly — Curated AI Photo & Video Prompt Library | OS7",
    description:
      "Discover curated AI photography and video prompts. Explore visual references, copy ready-to-use prompts in one tap, and elevate your creative output.",
    images: [
      {
        url: "/demo/cinematic-night-portrait.jpg",
        width: 1200,
        height: 1500,
        alt: "OS7 × Promptly — AI Creative Prompt Discovery Platform"
      }
    ]
  },
  twitter: {
    card: "summary_large_image",
    title: "Promptly — Curated AI Photo & Video Prompt Library | OS7",
    description:
      "Curated AI photography and video prompts by OS7. Ready to copy for ChatGPT and Gemini.",
    images: ["/demo/cinematic-night-portrait.jpg"]
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1
    }
  }
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  const orgSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        name: "OS7",
        url: "https://www.os7.in",
        sameAs: ["https://www.instagram.com/os7.in/"]
      },
      {
        "@type": "WebSite",
        name: "OS7 × Promptly",
        alternateName: "Promptly",
        url: siteUrl,
        publisher: {
          "@type": "Organization",
          name: "OS7",
          url: "https://www.os7.in"
        },
        potentialAction: {
          "@type": "SearchAction",
          target: `${siteUrl}/explore?q={search_term_string}`,
          "query-input": "required name=search_term_string"
        }
      }
    ]
  };

  return (
    <html
      lang="en"
      className={`${manrope.variable} ${playfairDisplay.variable} ${jetbrainsMono.variable}`}
    >
      <body className="flex min-h-screen flex-col bg-[#FAF8F5] font-sans text-[#202020] antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: safeJsonLd(orgSchema) }}
        />
        {children}
      </body>
    </html>
  );
}
