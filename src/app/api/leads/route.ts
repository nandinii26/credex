import { NextResponse } from "next/server";
import { storeLead, getAudit } from "@/lib/storage";
import type { LeadRecord } from "@/lib/types";

export async function POST(request: Request) {
  const body = (await request.json()) as Partial<LeadRecord> & { slug?: string };

  if (!body.slug || !body.email) {
    return NextResponse.json({ error: "Missing lead details." }, { status: 400 });
  }

  const audit = await getAudit(body.slug);
  if (!audit) {
    return NextResponse.json({ error: "Audit not found." }, { status: 404 });
  }

  const record: LeadRecord = {
    slug: body.slug,
    email: body.email,
    companyName: body.companyName ?? "",
    role: body.role ?? "",
    teamSize: body.teamSize ?? audit.publicSnapshot.teamSize,
    createdAt: new Date().toISOString(),
    monthlySavings: audit.monthlySavings,
  };

  await storeLead(record);

  if (process.env.RESEND_API_KEY && process.env.RESEND_FROM_EMAIL) {
    try {
      await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          authorization: `Bearer ${process.env.RESEND_API_KEY}`,
          "content-type": "application/json",
        },
        body: JSON.stringify({
          from: process.env.RESEND_FROM_EMAIL,
          to: [record.email],
          subject: "Your Credex AI spend audit",
          html: `<p>Your audit is ready.</p><p>Monthly savings: <strong>$${audit.monthlySavings.toFixed(0)}</strong></p><p>Public URL: ${new URL(`/r/${record.slug}`, request.url).toString()}</p>${audit.monthlySavings > 500 ? "<p>Credex will reach out to help capture the larger savings opportunities.</p>" : "<p>We will only reach out if new optimizations appear for your stack.</p>"}`,
        }),
      });
    } catch {
      // Transactional mail is best-effort in this MVP.
    }
  }

  return NextResponse.json({ message: "Your audit has been saved and the confirmation email is queued if mail is configured." });
}