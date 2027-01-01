
import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { Bricolage_Grotesque, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

import { Navbar } from "@/components/Navbar";
import CommandPalette, { type SearchItem } from "@/components/CommandPalette";
import MobileNav from "@/components/MobileNav";
import { COMPANIES } from "@/data/companies";
import { ROLES } from "@/data/roles";
import { INTERVIEW_TRACKS } from "@/data/tracks";
import { PREP_GUIDES } from "@/data/guides";
import { Footer } from "@/components/Footer";
import IntroExperience from "@/components/IntroExperience";
import { JsonLd } from "@/components/JsonLd";
import {
  SITE_CONFIG,
  getOrganizationJsonLd,
  getWebsiteJsonLd,
} from "@/lib/site";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
});


const SEARCH_ITEMS: SearchItem[] = [
  { title: "Voice Mock Interview", sub: "Speak, get scored 0–10, free", href: "/mock-interview/", kind: "Mock" },
  { title: "Progress Dashboard", sub: "Streak, scores, practised questions", href: "/dashboard/", kind: "Page" },
  { title: "Company Modes", sub: "31 companies hiring in India", href: "/companies/", kind: "Page" },
  { title: "Role Modes", sub: "12 roles, what each tests", href: "/roles/", kind: "Page" },
  { title: "Aptitude", sub: "Quant, Logical, Verbal — OA timed tests", href: "/aptitude/", kind: "Page" },
  { title: "Daily Quiz", sub: "10 questions a day, same set for everyone, streak", href: "/daily-quiz/", kind: "Page" },
  { title: "Scoring Rubric", sub: "How the 0–10 score works", href: "/rubric/", kind: "Page" },
  ...COMPANIES.map((c) => ({ title: `${c.name} Mode`, sub: `${c.category} · ${c.roles}`, href: `/companies/${c.slug}/`, kind: "Company" })),
  ...ROLES.map((r) => ({ title: r.name, sub: r.tagline, href: `/roles/${r.slug}/`, kind: "Role" })),
  ...INTERVIEW_TRACKS.map((t) => ({ title: t.name, sub: t.tagline, href: `/tracks/${t.slug}/`, kind: "Track" })),
  ...PREP_GUIDES.map((g) => ({ title: g.title, sub: "Prep guide", href: `/guides/${g.slug}/`, kind: "Guide" })),
];

const gscVerification = process.env.NEXT_PUBLIC_GSC_VERIFICATION;
const gaId = /^G-[A-Z0-9]+$/.test(process.env.NEXT_PUBLIC_GA_ID || "") ? process.env.NEXT_PUBLIC_GA_ID : undefined;

export const viewport: Viewport = {
  themeColor: "#084C38",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_CONFIG.url),
  title: {
    default: "PlacementPrep India — Free Voice Mock Interviews",
    template: "%s | PlacementPrep India",
  },
  description: SITE_CONFIG.description,
  keywords: [...SITE_CONFIG.keywords],
  authors: [
    {
      name: "PlacementPrep India Team (Arshit Anand, Pranjal Kumar, Sumit Yadav)",
    },
  ],
  creator: "PlacementPrep India",
  publisher: "PlacementPrep India",
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
    shortcut: "/icon.svg",
  },
  ...(gscVerification
    ? {
        verification: {
          google: gscVerification,
        },
      }
    : {}),
  openGraph: {
    type: "website",
    locale: SITE_CONFIG.locale,
    url: SITE_CONFIG.url,
    siteName: SITE_CONFIG.fullBrand,
    title: "PlacementPrep India — Free Voice Mock Interviews",
    description: SITE_CONFIG.description,
    images: [
      {
        url: "/og-image.svg",
        width: 1200,
        height: 630,
        alt: "PlacementPrep India — Voice Mock Interview Platform",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "PlacementPrep India — Free Voice Mock Interviews",
    description: SITE_CONFIG.description,
    images: ["/og-image.svg"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en-IN"
      className={`${inter.variable} ${bricolage.variable} ${jetbrains.variable}`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{var q=new URLSearchParams(location.search);if(location.pathname!=='/'){sessionStorage.setItem('pp-intro-seen','1')}else if(q.get('intro')==='1'||!sessionStorage.getItem('pp-intro-seen')){document.documentElement.dataset.intro='show'}}catch(e){}",
          }}
        />

        <JsonLd data={getOrganizationJsonLd()} />
        <JsonLd data={getWebsiteJsonLd()} />
      </head>

      <body className="min-h-screen bg-canvas pb-24 font-sans text-ink antialiased md:pb-0">
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>

        <IntroExperience />
        <Navbar />
        <CommandPalette items={SEARCH_ITEMS} />
        <MobileNav />

        <main id="main-content">{children}</main>

        <Footer />

        {gaId && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
              strategy="afterInteractive"
            />

            <Script id="ga4-init" strategy="afterInteractive">
              {`
                window.dataLayer = window.dataLayer || [];
                function gtag(){window.dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', '${gaId}');
              `}
            </Script>
          </>
        )}
      </body>
    </html>
  );
}
