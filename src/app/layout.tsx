import type { Metadata, Viewport } from "next";
import {
  DM_Sans,
  Instrument_Serif,
  JetBrains_Mono,
  Space_Grotesk
} from "next/font/google";
import { getSiteUrl } from "@/lib/supabase/config";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-display",
  display: "swap"
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap"
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: ["400"],
  style: ["italic"],
  variable: "--font-serif",
  display: "swap"
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-mono",
  display: "swap"
});

const siteUrl = getSiteUrl();

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#202020"
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Promptly — AI Creative Prompt Library | OS7",
    template: "%s | Promptly by OS7"
  },
  description:
    "Discover curated AI photography and video prompts. Explore creative styles, copy prompts in one tap, and transform your visual stories with ChatGPT and Gemini.",
  applicationName: "Promptly",
  authors: [{ name: "OS7" }],
  alternates: {
    canonical: siteUrl
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteUrl,
    siteName: "OS7 × promptly",
    title: "Promptly — AI Creative Prompt Library | OS7",
    description:
      "Discover curated AI photography and video prompts. Explore ideas, copy prompts, and transform your visual stories."
  },
  twitter: {
    card: "summary_large_image",
    title: "Promptly — AI Creative Prompt Library",
    description:
      "Curated AI photography and video prompts by OS7. Ready to copy for ChatGPT and Gemini."
  },
  robots: {
    index: true,
    follow: true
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
        url: siteUrl
      },
      {
        "@type": "WebSite",
        name: "Promptly — OS7 × promptly",
        url: siteUrl,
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
      className={`${spaceGrotesk.variable} ${dmSans.variable} ${instrumentSerif.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen bg-[#202020] font-sans text-[#F4F4F4] paper-surface-grain">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgSchema) }}
        />
        {children}
      </body>
    </html>
  );
}
