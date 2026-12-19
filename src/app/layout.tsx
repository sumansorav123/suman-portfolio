import type { Metadata, Viewport } from "next";
import { CommandPalette, type SearchItem } from "@/components/command-palette";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { ScrollUtilities } from "@/components/scroll-utilities";
import { projects } from "@/data/projects";
import { skillGroups } from "@/data/skills";
import { navigation, site } from "@/config/site";
import { getPublishedPosts } from "@/lib/blog";
import "./globals.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  metadataBase: new URL(site.siteUrl),
  verification: {
    google:"p5W_OniOUfirUXVmcFmnyfhcjujraEEkUp8Yy4Xpx_8",
  },
  title: {
    default: "Suman Sorav — Data Engineering & Analytics",
    template: "%s — Suman Sorav",
  },
  description: site.description,
  applicationName: "Suman Sorav Portfolio",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "/",
    siteName: "Suman Sorav",
    title: "Suman Sorav — Data Engineering & Analytics",
    description: site.description,
  },
  twitter: {
    card: "summary_large_image",
    title: "Suman Sorav — Data Engineering & Analytics",
    description: site.description,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#09090b" },
    { media: "(prefers-color-scheme: light)", color: "#f8f9f8" },
  ],
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const posts = await getPublishedPosts();
  const searchItems: SearchItem[] = [
    ...navigation.map((item) => ({ title: item.label, detail: "Page", href: item.href })),
    ...projects.map((project) => ({ title: project.name, detail: project.category, href: `/projects/${project.slug}`, keywords: project.technologies.join(" ") })),
    ...skillGroups.flatMap((group) => group.skills.map((skill) => ({ title: skill, detail: group.name, href: "/skills" }))),
    ...posts.map((post) => ({ title: post.title, detail: `Article · ${post.category}`, href: `/blog/${post.slug}`, keywords: post.tags.join(" ") })),
    { title: "Contact", detail: "Get in touch", href: "/contact" },
    { title: "Now", detail: "Current learning", href: "/now" },
    { title: "Uses", detail: "Tools and setup", href: "/uses" },
  ];
  const personData = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: site.name,
    jobTitle: site.role,
    email: site.email,
    url: site.siteUrl,
    sameAs: [site.github, site.linkedin],
    address: { "@type": "PostalAddress", addressCountry: "IN" },
  };
  return (
    <html lang="en" data-theme="system" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem("portfolio-theme");if(t==="dark"||t==="light"||t==="system")document.documentElement.setAttribute("data-theme",t)}catch(e){}})()`,
          }}
        />
      </head>
      <body>
        <a className="skip-link" href="#main">Skip to content</a>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personData) }} />
        <ScrollUtilities />
        <SiteHeader />
        <CommandPalette items={searchItems} />
        <main id="main">{children}</main>
        <SiteFooter posts={posts} />
      </body>
    </html>
  );
}
