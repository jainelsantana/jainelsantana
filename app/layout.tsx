import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import { Inter, Space_Grotesk } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space",
  subsets: ["latin"],
  display: "swap",
});

async function getRequestOrigin() {
  const requestHeaders = await headers();
  const host =
    requestHeaders.get("x-forwarded-host") ??
    requestHeaders.get("host") ??
    process.env.NEXT_PUBLIC_SITE_HOST ??
    "localhost:3000";
  const protocol =
    requestHeaders.get("x-forwarded-proto") ??
    (host.includes("localhost") || host.startsWith("127.") ? "http" : "https");

  return `${protocol}://${host}`;
}

export async function generateMetadata(): Promise<Metadata> {
  const origin = await getRequestOrigin();

  return {
    metadataBase: new URL(origin),
    title: {
      default: "Jainel Santana — Desenvolvedor Full Stack",
      template: "%s — Jainel Santana",
    },
    description:
      "Portfólio de Jainel Santana, desenvolvedor Full Stack focado em aplicações web, APIs, arquitetura e produtos digitais escaláveis.",
    applicationName: "Jainel Santana — Portfolio",
    authors: [{ name: "Jainel Santana", url: "https://github.com/jainelsantana" }],
    creator: "Jainel Santana",
    publisher: "Jainel Santana",
    keywords: [
      "Jainel Santana",
      "desenvolvedor full stack",
      "Next.js",
      "React",
      "TypeScript",
      "Node.js",
      "desenvolvimento web",
      "APIs",
    ],
    alternates: { canonical: "/" },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
        "max-video-preview": -1,
      },
    },
    openGraph: {
      type: "website",
      locale: "pt_BR",
      url: "/",
      siteName: "Jainel Santana — Portfolio",
      title: "Jainel Santana — Desenvolvedor Full Stack",
      description: "Software claro, robusto e escalável — da arquitetura à interface.",
      images: [
        {
          url: "/og.png",
          width: 1728,
          height: 910,
          alt: "Jainel Santana — Desenvolvedor Full Stack",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: "Jainel Santana — Desenvolvedor Full Stack",
      description: "Software claro, robusto e escalável — da arquitetura à interface.",
      images: ["/og.png"],
    },
    icons: {
      icon: "/favicon.svg",
      shortcut: "/favicon.svg",
    },
    manifest: "/manifest.webmanifest",
    category: "technology",
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  colorScheme: "dark light",
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0A0A0A" },
    { media: "(prefers-color-scheme: light)", color: "#FFFFFF" },
  ],
};

const themeScript = `
  try {
    const saved = localStorage.getItem('jainel-theme');
    const theme = saved || (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
    document.documentElement.dataset.theme = theme;
  } catch (_) {}
`;

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const origin = await getRequestOrigin();
  const personSchema = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    mainEntity: {
      "@type": "Person",
      name: "Jainel Santana",
      jobTitle: "Desenvolvedor Full Stack",
      url: origin,
      sameAs: [
        "https://github.com/jainelsantana",
        "https://www.linkedin.com/in/jainelsantana/",
      ],
      knowsAbout: [
        "Desenvolvimento Web",
        "React",
        "Next.js",
        "TypeScript",
        "Node.js",
        "APIs",
        "Cloud Computing",
      ],
    },
  };
  const jsonLd = JSON.stringify(personSchema).replaceAll("<", "\\u003c");

  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      </head>
      <body className={`${inter.variable} ${spaceGrotesk.variable}`}>
        {children}
      </body>
    </html>
  );
}
