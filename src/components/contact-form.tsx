"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowUpRight, LoaderCircle, Send } from "lucide-react";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { contactSchema, type ContactFormValues } from "@/lib/contact-schema";
import { site } from "@/config/site";

const inquiryTypes = [
  "Internship Opportunity",
  "Full-Time Job Opportunity",
  "Project Collaboration",
  "Freelance Inquiry",
  "Technical Discussion",
  "General Inquiry",
] as const;

export function ContactForm() {
  const [status, setStatus] = useState<{ type: "success" | "error"; message: string; fallback?: string } | null>(null);
  const { register, control, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: "", email: "", organization: "", inquiryType: "General Inquiry", subject: "", message: "", website: "" },
  });
  const message = useWatch({ control, name: "message" }) ?? "";

  async function submit(values: ContactFormValues) {
    setStatus(null);
    try {
      const response = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(values) });
      const result = await response.json() as { ok?: boolean; message?: string; fallback?: boolean };
      if (response.ok && result.ok) {
        setStatus({ type: "success", message: result.message ?? "Message sent. Thanks for getting in touch!" });
        reset();
        return;
      }
      if (result.fallback) {
        const mailto = `mailto:${site.email}?subject=${encodeURIComponent(values.subject)}&body=${encodeURIComponent(`Name: ${values.name}\nEmail: ${values.email}\nOrganization: ${values.organization || "Not provided"}\nInquiry: ${values.inquiryType}\n\n${values.message}`)}`;
        setStatus({ type: "error", message: "Email delivery is not configured on this deployment. Nothing has been sent yet; use the email fallback to open your mail app.", fallback: mailto });
      } else {
        setStatus({ type: "error", message: result.message ?? "We couldn’t send your message. Please try again or email directly." });
      }
    } catch {
      setStatus({ type: "error", message: "The contact service could not be reached. Please try again or email directly." });
    }
  }

  return (
    <form className="contact-form" onSubmit={handleSubmit(submit)} noValidate>
      <div className="field">
        <label htmlFor="contact-name">Full name</label>
        <input id="contact-name" autoComplete="name" placeholder="Your name" aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? "name-error" : undefined} {...register("name")} />
        {errors.name && <span className="field-error" id="name-error">{errors.name.message}</span>}
      </div>
      <div className="field">
        <label htmlFor="contact-email">Email address</label>
        <input id="contact-email" type="email" autoComplete="email" placeholder="you@example.com" aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? "email-error" : undefined} {...register("email")} />
        {errors.email && <span className="field-error" id="email-error">{errors.email.message}</span>}
      </div>
      <div className="field">
        <label htmlFor="contact-organization">Company or organization <span className="subtle">(optional)</span></label>
        <input id="contact-organization" autoComplete="organization" placeholder="Organization name" aria-invalid={Boolean(errors.organization)} {...register("organization")} />
        {errors.organization && <span className="field-error">{errors.organization.message}</span>}
      </div>
      <div className="field">
        <label htmlFor="contact-inquiry">Inquiry type</label>
        <select id="contact-inquiry" {...register("inquiryType")}>{inquiryTypes.map((type) => <option key={type}>{type}</option>)}</select>
      </div>
      <div className="field full">
        <label htmlFor="contact-subject">Subject</label>
        <input id="contact-subject" placeholder="What would you like to discuss?" aria-invalid={Boolean(errors.subject)} aria-describedby={errors.subject ? "subject-error" : undefined} {...register("subject")} />
        {errors.subject && <span className="field-error" id="subject-error">{errors.subject.message}</span>}
      </div>
      <div className="field full">
        <label htmlFor="contact-message">Message</label>
        <textarea id="contact-message" placeholder="Share a little context so I can get back to you thoughtfully…" maxLength={5000} aria-invalid={Boolean(errors.message)} aria-describedby="message-count message-error" {...register("message")} />
        <div className="field-help"><span id="message-error" className="field-error">{errors.message?.message}</span><span id="message-count">{message.length}/5000</span></div>
      </div>
      <div className="honeypot" aria-hidden="true">
        <label htmlFor="contact-website">Leave this field empty</label><input id="contact-website" tabIndex={-1} autoComplete="off" {...register("website")} />
      </div>
      {status && <div className={`form-status ${status.type}`} role="status" aria-live="polite">{status.message}{status.fallback && <div style={{ marginTop: 10 }}><a className="text-link" href={status.fallback}>Continue in your email app <ArrowUpRight size={13} /></a></div>}</div>}
      <div className="form-submit"><button className="button" type="submit" disabled={isSubmitting}>{isSubmitting ? <><LoaderCircle size={15} className="spin" /> Sending…</> : <>Send message <Send size={14} /></>}</button><span className="subtle" style={{ fontSize: 10 }}>Your details are only used to reply.</span></div>
    </form>
  );
}
