import type { Metadata } from "next";
import { Hanken_Grotesk, Sora } from "next/font/google";
import { AnalyticsShell } from "@/components/analytics/AnalyticsShell";
import { ContactSection } from "@/components/layout/ContactSection";
import { FooterRecentPosts } from "@/components/layout/FooterRecentPosts";
import { SiteChrome } from "@/components/layout/SiteChrome";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { siteConfig } from "@/lib/content";
import { themeScript } from "@/lib/theme";
import "./globals.css";

const sora = Sora({
  subsets: ["latin"],
  weight: "600",
  variable: "--font-sora",
  display: "swap",
});

const hankenGrotesk = Hanken_Grotesk({
  subsets: ["latin"],
  weight: ["400", "600"],
  variable: "--font-hanken-grotesk",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: `${siteConfig.name} | ${siteConfig.title}`,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  keywords: [
    siteConfig.name,
    "Desenvolvedor Backend",
    "Desenvolvedor Fullstack",
    "Engenheiro de Software",
    "Node.js",
    "NestJS",
    "TypeScript",
    "Arquitetura de Software",
    "Clean Architecture",
    "React",
    "Next.js",
    "Docker",
    "Inteligência Artificial",
  ],
  authors: [{ name: siteConfig.name, url: siteConfig.url }],
  creator: siteConfig.name,
  openGraph: {
    type: "website",
    locale: siteConfig.locale,
    url: siteConfig.url,
    title: `${siteConfig.name} — Desenvolvedor Backend · Node.js · NestJS · TypeScript`,
    description: siteConfig.description,
    siteName: siteConfig.name,
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: `${siteConfig.name} — Desenvolvedor Backend · Node.js · NestJS · TypeScript` }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${siteConfig.name} — Desenvolvedor Backend · Node.js · NestJS · TypeScript`,
    description: siteConfig.description,
    images: ["/opengraph-image"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      className={`${sora.variable} ${hankenGrotesk.variable}`}
      // Faz o Next não animar a rolagem ao trocar de página.
      data-scroll-behavior="smooth"
      // O data-theme é posto pelo script antes da hidratação.
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="antialiased">
        <SiteChrome
          closing={
            <>
              <ContactSection />
              <SiteFooter recentPosts={<FooterRecentPosts />} />
            </>
          }
        >
          {children}
        </SiteChrome>
        <AnalyticsShell />
      </body>
    </html>
  );
}
