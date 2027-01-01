import type { Metadata } from "next";
import { AnalyticsShell } from "@/components/analytics/AnalyticsShell";
import { ContactSection } from "@/components/layout/ContactSection";
import { FooterRecentPosts } from "@/components/layout/FooterRecentPosts";
import { SiteChrome } from "@/components/layout/SiteChrome";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { siteConfig } from "@/lib/content";
import { sharingMetadata } from "@/lib/seo/page-metadata";
import { seoContent } from "@/lib/seo-content";
import { themeScript } from "@/lib/theme";
import { fontVariables } from "./fonts";
import "./globals.css";
import "./reveal.css";
import "./theme-ink.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: seoContent.home.title,
    template: `%s | ${siteConfig.name}`,
  },
  description: seoContent.home.description,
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
  ...sharingMetadata(seoContent.home, siteConfig.url),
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
      className={fontVariables}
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
