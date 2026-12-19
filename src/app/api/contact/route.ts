import { NextResponse } from "next/server";
import { Resend } from "resend";
import { contactSchema } from "@/lib/contact-schema";
import { site } from "@/config/site";

export const runtime = "nodejs";

type WindowEntry = { count: number; resetAt: number };
const requests = new Map<string, WindowEntry>();
const WINDOW_MS = 15 * 60 * 1000;
const MAX_REQUESTS = 3;

function isRateLimited(ip: string) {
  const now = Date.now();
  const current = requests.get(ip);
  if (!current || current.resetAt <= now) {
    requests.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    if (requests.size > 1000) {
      for (const [key, entry] of requests) if (entry.resetAt <= now) requests.delete(key);
    }
    return false;
  }
  if (current.count >= MAX_REQUESTS) return true;
  current.count += 1;
  return false;
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[character] ?? character);
}

export async function POST(request: Request) {
  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (contentLength > 24 * 1024) {
    return NextResponse.json({ ok: false, message: "The submitted message is too large." }, { status: 413 });
  }
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const ip = request.headers.get("x-real-ip") ?? forwarded ?? "unknown";
  if (isRateLimited(ip)) {
    return NextResponse.json({ ok: false, message: "Too many messages were submitted. Please wait a little and try again." }, { status: 429 });
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ ok: false, message: "The request body must be valid JSON." }, { status: 400 });
  }

  const parsed = contactSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, message: "Please review the form fields and try again.", issues: parsed.error.flatten().fieldErrors }, { status: 400 });
  }
  const message = parsed.data;
  if (message.website) {
    return NextResponse.json({ ok: false, message: "Unable to process this submission." }, { status: 400 });
  }

  const apiKey = process.env.RESEND_API_KEY;
  const sender = process.env.RESEND_FROM_EMAIL;
  if (!apiKey || !sender) {
    return NextResponse.json({ ok: false, fallback: true, message: "Email delivery is not configured for this deployment." }, { status: 503 });
  }

  const resend = new Resend(apiKey);
  try {
    const result = await resend.emails.send({
      from: sender,
      to: [site.email],
      replyTo: message.email,
      subject: `[Portfolio · ${message.inquiryType}] ${message.subject}`,
      html: `<div style="font-family:Arial,sans-serif;max-width:680px;margin:auto;color:#18211d"><div style="padding:22px;background:#0d1712;color:#f5fff9;border-radius:8px 8px 0 0"><p style="margin:0;color:#6ee7b7;font-size:12px;letter-spacing:1px">PORTFOLIO CONTACT</p><h1 style="margin:8px 0 0;font-size:22px">New ${escapeHtml(message.inquiryType.toLowerCase())}</h1></div><div style="padding:22px;border:1px solid #e1e8e3;border-top:0;border-radius:0 0 8px 8px"><table style="width:100%;border-collapse:collapse"><tr><td style="padding:8px;color:#66736b">Name</td><td style="padding:8px">${escapeHtml(message.name)}</td></tr><tr><td style="padding:8px;color:#66736b">Email</td><td style="padding:8px"><a href="mailto:${escapeHtml(message.email)}">${escapeHtml(message.email)}</a></td></tr><tr><td style="padding:8px;color:#66736b">Organization</td><td style="padding:8px">${escapeHtml(message.organization || "Not provided")}</td></tr><tr><td style="padding:8px;color:#66736b">Inquiry</td><td style="padding:8px">${escapeHtml(message.inquiryType)}</td></tr><tr><td style="padding:8px;color:#66736b">Subject</td><td style="padding:8px">${escapeHtml(message.subject)}</td></tr><tr><td style="padding:8px;color:#66736b">Submitted</td><td style="padding:8px">${new Date().toISOString()}</td></tr></table><hr style="border:0;border-top:1px solid #e1e8e3;margin:18px 0"><p style="white-space:pre-wrap;line-height:1.7">${escapeHtml(message.message)}</p></div></div>`,
      text: `Name: ${message.name}\nEmail: ${message.email}\nOrganization: ${message.organization || "Not provided"}\nInquiry: ${message.inquiryType}\nSubject: ${message.subject}\nSubmitted: ${new Date().toISOString()}\n\n${message.message}`,
    });
    if (result.error) {
      console.error("Resend rejected a portfolio contact message.", result.error.name);
      return NextResponse.json({ ok: false, message: "The email provider could not accept this message. Please try again or email directly." }, { status: 502 });
    }
    return NextResponse.json({ ok: true, message: "Message sent. Thanks for getting in touch!" });
  } catch (error) {
    console.error("Portfolio contact email request failed.", error instanceof Error ? error.name : "UnknownError");
    return NextResponse.json({ ok: false, message: "The email provider could not be reached. Please try again or email directly." }, { status: 502 });
  }
}
