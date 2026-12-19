import type { Metadata } from "next";
import { ArrowUpRight, BriefcaseBusiness, Code2, Mail, MapPin } from "lucide-react";
import { ContactForm } from "@/components/contact-form";
import { CopyEmailButton } from "@/components/copy-email-button";
import { site } from "@/config/site";

export const metadata: Metadata = {
  title: "Get in touch",
  description: "Contact Suman Sorav about internships, projects, and technical collaboration.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <div className="container page-shell">
      <header className="page-heading"><span className="section-kicker">Get in touch</span><h1>Let’s build something meaningful.</h1><p>Have an internship opportunity, an interesting project, or want to discuss technology? I’d love to hear from you.</p></header>
      <div className="contact-layout">
        <aside className="contact-aside">
          <span className="availability"><i className="status-dot" />{site.availability}</span>
          <h2 style={{ marginTop: 24 }}>A good conversation starts here.</h2>
          <p>For opportunities, collaboration, or a technical discussion, send a note. I’m based in India and usually reply by email.</p>
          <div className="contact-links">
            <a className="contact-link" href={`mailto:${site.email}`}><Mail size={17} /><span><strong>Email</strong><small>{site.email}</small></span><ArrowUpRight size={14} style={{ marginLeft: "auto" }} /></a>
            <a className="contact-link" href={site.linkedin} target="_blank" rel="noreferrer"><BriefcaseBusiness size={17} /><span><strong>LinkedIn</strong><small>Connect professionally</small></span><ArrowUpRight size={14} style={{ marginLeft: "auto" }} /></a>
            <a className="contact-link" href={site.github} target="_blank" rel="noreferrer"><Code2 size={17} /><span><strong>GitHub</strong><small>Explore public work</small></span><ArrowUpRight size={14} style={{ marginLeft: "auto" }} /></a>
            <div className="contact-link"><MapPin size={17} /><span><strong>Location</strong><small>{site.location}</small></span></div>
          </div>
          <CopyEmailButton />
        </aside>
        <div>
          <ContactForm />
          <p className="subtle" style={{ marginTop: 12, fontSize: 10 }}>Submitting shares your message with the site owner. Avoid sending sensitive personal or confidential information.</p>
        </div>
      </div>
    </div>
  );
}
