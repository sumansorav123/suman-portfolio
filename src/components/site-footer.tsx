import Link from "next/link";
import { ArrowUpRight, Code2, BriefcaseBusiness, Mail, Rss } from "lucide-react";
import { site, navigation } from "@/config/site";
import { projects } from "@/data/projects";
import type { BlogPost } from "@/lib/blog";

export function SiteFooter({ posts }: { posts: BlogPost[] }) {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-main">
          <div className="footer-intro">
            <Link href="/" className="brand"><span>suman</span><i>.</i></Link>
            <p>{site.summary}</p>
            <div className="social-links">
              <a href={site.github} target="_blank" rel="noreferrer" aria-label="GitHub"><Code2 size={17} /></a>
              <a href={site.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn"><BriefcaseBusiness size={17} /></a>
              <a href={`mailto:${site.email}`} aria-label="Email"><Mail size={17} /></a>
            </div>
          </div>
          <div className="footer-column"><h3>Explore</h3>{navigation.slice(1, 5).map((item) => <Link key={item.href} href={item.href}>{item.label}</Link>)}</div>
          <div className="footer-column"><h3>Selected work</h3>{projects.map((project) => <Link key={project.slug} href={`/projects/${project.slug}`}>{project.name}</Link>)}</div>
          <div className="footer-column"><h3>Elsewhere</h3><Link href="/resume">Resume</Link><Link href="/contact">Get in touch <ArrowUpRight size={13} /></Link><Link href="/rss.xml">RSS feed <Rss size={13} /></Link>{posts[0] && <Link href={`/blog/${posts[0].slug}`}>Latest article</Link>}</div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} Suman Sorav</span>
          <span>Designed with purpose. Built with code.</span>
          <a href="#top" className="back-top">Back to top ↑</a>
        </div>
      </div>
    </footer>
  );
}
