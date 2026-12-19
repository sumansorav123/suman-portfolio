import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const token = z.string().regex(/^[a-f0-9]{64}$/).safeParse(url.searchParams.get("token"));
  if (token.success) {
    const subscriber = await db.subscriber.findFirst({
      where: { confirmationKey: token.data, status: "PENDING" },
      select: { id: true },
    });
    if (subscriber) {
      await db.subscriber.update({
        where: { id: subscriber.id },
        data: { status: "ACTIVE", confirmedAt: new Date(), confirmationKey: null },
      });
      return NextResponse.redirect(new URL("/blog?subscription=confirmed", request.url), {
        headers: { "Referrer-Policy": "no-referrer", "Cache-Control": "no-store" },
      });
    }
  }
  return NextResponse.redirect(new URL("/blog?subscription=invalid", request.url), {
    headers: { "Referrer-Policy": "no-referrer", "Cache-Control": "no-store" },
  });
}
