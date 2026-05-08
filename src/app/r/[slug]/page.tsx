import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getAudit } from "@/lib/storage";

function formatMoney(value: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value);
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const audit = await getAudit(slug);

  if (!audit) {
    return { title: "Audit not found" };
  }

  const imageUrl = `/api/og/${slug}`;

  return {
    title: `AI Spend Audit ${slug}`,
    description: audit.heroSummary,
    openGraph: {
      title: `AI Spend Audit ${slug}`,
      description: audit.heroSummary,
      images: [{ url: imageUrl, width: 1200, height: 630 }],
    },
    twitter: {
      card: "summary_large_image",
      title: `AI Spend Audit ${slug}`,
      description: audit.heroSummary,
      images: [imageUrl],
    },
  };
}

export default async function PublicAuditPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const audit = await getAudit(slug);

  if (!audit) {
    notFound();
  }

  return (
    <main className="mx-auto min-h-screen max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <section className="glass rounded-[2rem] border border-white/10 p-6 lg:p-8">
        <p className="text-sm uppercase tracking-[0.28em] text-emerald-200/80">Public audit</p>
        <h1 className="mt-3 text-4xl font-semibold text-white sm:text-5xl">AI spend audit for your stack</h1>
        <p className="mt-4 max-w-3xl text-lg leading-7 text-slate-300">{audit.heroSummary}</p>

        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          <div className="rounded-3xl border border-emerald-300/20 bg-emerald-300/10 p-5">
            <div className="text-xs uppercase tracking-[0.28em] text-emerald-100/80">Monthly savings</div>
            <div className="mt-2 text-4xl font-semibold text-white">{formatMoney(audit.monthlySavings)}</div>
          </div>
          <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
            <div className="text-xs uppercase tracking-[0.28em] text-slate-400">Annual savings</div>
            <div className="mt-2 text-4xl font-semibold text-white">{formatMoney(audit.annualSavings)}</div>
          </div>
        </div>

        <div className="mt-8 space-y-4">
          {audit.recommendations.map((item) => (
            <article key={`${item.toolKey}-${item.action}`} className="rounded-3xl border border-white/10 bg-[#0d1728]/85 p-5">
              <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                <div>
                  <h2 className="text-xl font-semibold text-white">{item.toolLabel}</h2>
                  <p className="mt-2 max-w-3xl text-slate-300">{item.reason}</p>
                  <p className="mt-3 text-sm text-emerald-200">Recommended action: {item.action}</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-right">
                  <div className="text-xs uppercase tracking-[0.24em] text-slate-400">Savings</div>
                  <div className="mt-1 text-2xl font-semibold text-white">{formatMoney(item.monthlySavings)} / mo</div>
                  <div className="text-sm text-slate-400">{formatMoney(item.annualSavings)} / yr</div>
                </div>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-8 rounded-3xl border border-white/10 bg-white/5 p-5 text-slate-300">
          This public version strips company and email details. If the savings look material, use the capture flow on the home page to email the report.
        </div>
      </section>
    </main>
  );
}