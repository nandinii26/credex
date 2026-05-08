"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { TOOL_DEFINITIONS, TOOL_ORDER } from "@/lib/pricing-data";
import type { AuditResult, Intake, ToolKey, UseCase } from "@/lib/types";

const useCaseOptions: Array<{ value: UseCase; label: string; detail: string }> = [
  { value: "coding", label: "Coding", detail: "Editor, copilots, and API-heavy engineering work." },
  { value: "writing", label: "Writing", detail: "Docs, support content, and internal comms." },
  { value: "data", label: "Data", detail: "Analysis, extraction, and workflow automation." },
  { value: "research", label: "Research", detail: "Deep context, synthesis, and analysis." },
  { value: "mixed", label: "Mixed", detail: "A realistic blend of the above." },
];

const defaultToolState = () =>
  Object.fromEntries(
    TOOL_ORDER.map((toolKey) => {
      const tool = TOOL_DEFINITIONS[toolKey];
      const defaultPlan = tool.plans.find((plan) => plan.id === tool.defaultPlanId) ?? tool.plans[0];
      return [toolKey, { enabled: false, planId: defaultPlan.id, currentMonthlySpend: defaultPlan.monthlyPrice ?? 0, seats: 1 }];
    }),
  ) as Intake["tools"];

function createDefaultIntake(): Intake {
  return {
    teamSize: 4,
    primaryUseCase: "coding",
    companyName: "",
    role: "",
    email: "",
    tools: defaultToolState(),
  };
}

function formatMoney(value: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value);
}

function readLocalStorage(): Intake {
  if (typeof window === "undefined") {
    return createDefaultIntake();
  }

  const raw = window.localStorage.getItem("credex-ai-audit-intake");
  if (!raw) {
    return createDefaultIntake();
  }

  try {
    const parsed = JSON.parse(raw) as Partial<Intake>;
    return {
      ...createDefaultIntake(),
      ...parsed,
      tools: { ...defaultToolState(), ...(parsed.tools ?? {}) },
    } as Intake;
  } catch {
    return createDefaultIntake();
  }
}

function persistIntake(value: Intake) {
  window.localStorage.setItem("credex-ai-audit-intake", JSON.stringify(value));
}

function ToolRow({
  toolKey,
  value,
  onChange,
}: {
  toolKey: ToolKey;
  value: Intake["tools"][ToolKey];
  onChange: (next: Intake["tools"][ToolKey]) => void;
}) {
  const tool = TOOL_DEFINITIONS[toolKey];

  return (
    <section className="glass rounded-3xl p-4 shadow-[0_16px_60px_rgba(0,0,0,0.22)]">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h3 className="text-lg font-semibold text-white">{tool.label}</h3>
            <span className="rounded-full border border-white/10 px-2 py-1 text-[11px] uppercase tracking-[0.22em] text-slate-300">
              {tool.category}
            </span>
          </div>
          <p className="mt-1 max-w-xl text-sm text-slate-300">{tool.useCaseHint}</p>
        </div>
        <label className="flex items-center gap-2 rounded-full border border-white/10 px-3 py-2 text-sm text-slate-200">
          <input
            type="checkbox"
            checked={value.enabled}
            onChange={(event) => onChange({ ...value, enabled: event.target.checked })}
            className="h-4 w-4 rounded border-white/25 bg-slate-900 text-emerald-400"
          />
          Use this tool
        </label>
      </div>

      <div className="mt-4 grid gap-3 md:grid-cols-[1.2fr_0.8fr_0.8fr]">
        <label className="grid gap-2 text-sm text-slate-200">
          <span>Plan</span>
          <select
            value={value.planId}
            onChange={(event) => onChange({ ...value, planId: event.target.value })}
            className="rounded-2xl border border-white/10 bg-[#0d1728] px-4 py-3 text-white outline-none transition focus:border-emerald-400"
          >
            {tool.plans.map((plan) => (
              <option key={plan.id} value={plan.id}>
                {plan.label}
              </option>
            ))}
          </select>
        </label>

        <label className="grid gap-2 text-sm text-slate-200">
          <span>Monthly spend</span>
          <input
            type="number"
            min="0"
            step="1"
            value={value.currentMonthlySpend}
            onChange={(event) => onChange({ ...value, currentMonthlySpend: Number(event.target.value) || 0 })}
            className="rounded-2xl border border-white/10 bg-[#0d1728] px-4 py-3 text-white outline-none transition focus:border-emerald-400"
          />
        </label>

        <label className="grid gap-2 text-sm text-slate-200">
          <span>Seats</span>
          <input
            type="number"
            min="1"
            step="1"
            value={value.seats}
            onChange={(event) => onChange({ ...value, seats: Math.max(1, Number(event.target.value) || 1) })}
            className="rounded-2xl border border-white/10 bg-[#0d1728] px-4 py-3 text-white outline-none transition focus:border-emerald-400"
          />
        </label>
      </div>
    </section>
  );
}

function ResultCard({ result }: { result: AuditResult }) {
  const highSavings = result.monthlySavings > 500;
  const noMaterialSavings = result.monthlySavings < 100;

  return (
    <section className="glass rounded-[2rem] border border-white/10 p-6 lg:p-8">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-sm uppercase tracking-[0.28em] text-emerald-200/80">Audit result</p>
          <h2 className="mt-2 text-3xl font-semibold text-white sm:text-4xl">Your AI spend is in the clear, or it is not.</h2>
          <p className="mt-3 max-w-2xl text-base leading-7 text-slate-300">{result.heroSummary}</p>
        </div>
        <div className="grid gap-3 rounded-3xl border border-emerald-300/20 bg-emerald-300/10 px-5 py-4 text-right">
          <div className="text-xs uppercase tracking-[0.3em] text-emerald-100/80">Monthly savings</div>
          <div className="text-4xl font-semibold text-white">{formatMoney(result.monthlySavings)}</div>
          <div className="mono text-sm text-emerald-100/80">{formatMoney(result.annualSavings)} annualized</div>
        </div>
      </div>

      <div className="mt-8 grid gap-4">
        {result.recommendations.map((item) => (
          <article key={`${item.toolKey}-${item.action}`} className="rounded-3xl border border-white/10 bg-[#0d1728]/85 p-5">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-lg font-semibold text-white">{item.toolLabel}</h3>
                  <span className="rounded-full border border-white/10 px-2 py-1 text-[11px] uppercase tracking-[0.22em] text-slate-300">
                    {item.currentPlanLabel}
                  </span>
                </div>
                <p className="mt-2 text-slate-300">{item.reason}</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-right">
                <div className="text-xs uppercase tracking-[0.25em] text-slate-400">Savings</div>
                <div className="mt-1 text-2xl font-semibold text-white">{formatMoney(item.monthlySavings)} / mo</div>
                <div className="mono text-sm text-slate-400">{formatMoney(item.annualSavings)} / yr</div>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-emerald-200">Recommended action: {item.action}</p>
              <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Confidence: {item.confidence}</p>
            </div>
          </article>
        ))}
      </div>

      {noMaterialSavings ? (
        <div className="mt-6 rounded-3xl border border-slate-500/20 bg-white/5 p-5 text-slate-300">
          You are already close to the efficient end of the market. We would not push Credex here unless your team or usage pattern changes.
        </div>
      ) : null}

      {highSavings ? (
        <div className="mt-6 rounded-3xl border border-amber-300/25 bg-amber-300/10 p-5">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.28em] text-amber-100/80">Credex fit</p>
              <h3 className="mt-1 text-2xl font-semibold text-white">This stack is leaving real money on the table.</h3>
              <p className="mt-2 max-w-2xl text-slate-200">If you want help converting those savings into discounted credits, Credex should be the next step.</p>
            </div>
            <a href="#capture" className="inline-flex items-center justify-center rounded-full bg-white px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-emerald-200">
              Book a Credex consultation
            </a>
          </div>
        </div>
      ) : null}
    </section>
  );
}

function LeadCapture({
  result,
  onSubmitted,
}: {
  result: AuditResult;
  onSubmitted: (message: string) => void;
}) {
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [values, setValues] = useState({ email: "", companyName: "", role: "", teamSize: "" });

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setStatus(null);

    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          slug: result.slug,
          email: values.email,
          companyName: values.companyName,
          role: values.role,
          teamSize: Number(values.teamSize) || undefined,
        }),
      });

      if (!response.ok) {
        throw new Error("Lead capture failed");
      }

      const payload = (await response.json()) as { message: string };
      setStatus(payload.message);
      onSubmitted(payload.message);
    } catch {
      setStatus("We could not save the lead just now. The audit itself is still available on the public URL.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section id="capture" className="glass rounded-[2rem] border border-white/10 p-6 lg:p-8">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-sm uppercase tracking-[0.28em] text-emerald-200/80">Capture the report</p>
          <h3 className="mt-1 text-2xl font-semibold text-white">Email the audit to yourself</h3>
          <p className="mt-2 max-w-2xl text-slate-300">We only ask for contact info after the value is visible. High-savings cases trigger the Credex follow-up note automatically.</p>
        </div>
        <div className="mono text-sm text-slate-400">Public URL stays anonymized.</div>
      </div>

      <form onSubmit={submit} className="mt-6 grid gap-4 md:grid-cols-2">
        <label className="grid gap-2 text-sm text-slate-200">
          <span>Email</span>
          <input required type="email" value={values.email} onChange={(event) => setValues({ ...values, email: event.target.value })} className="rounded-2xl border border-white/10 bg-[#0d1728] px-4 py-3 text-white outline-none transition focus:border-emerald-400" />
        </label>
        <label className="grid gap-2 text-sm text-slate-200">
          <span>Company name</span>
          <input value={values.companyName} onChange={(event) => setValues({ ...values, companyName: event.target.value })} className="rounded-2xl border border-white/10 bg-[#0d1728] px-4 py-3 text-white outline-none transition focus:border-emerald-400" />
        </label>
        <label className="grid gap-2 text-sm text-slate-200">
          <span>Role</span>
          <input value={values.role} onChange={(event) => setValues({ ...values, role: event.target.value })} className="rounded-2xl border border-white/10 bg-[#0d1728] px-4 py-3 text-white outline-none transition focus:border-emerald-400" />
        </label>
        <label className="grid gap-2 text-sm text-slate-200">
          <span>Team size</span>
          <input type="number" min="1" step="1" value={values.teamSize} onChange={(event) => setValues({ ...values, teamSize: event.target.value })} className="rounded-2xl border border-white/10 bg-[#0d1728] px-4 py-3 text-white outline-none transition focus:border-emerald-400" />
        </label>
        <div className="md:col-span-2">
          <button disabled={saving} className="inline-flex items-center justify-center rounded-full bg-emerald-300 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-emerald-200 disabled:cursor-not-allowed disabled:opacity-60">
            {saving ? "Saving..." : "Email me this audit"}
          </button>
        </div>
      </form>

      {status ? <p className="mt-4 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-slate-200">{status}</p> : null}
    </section>
  );
}

export function AuditWorkbench() {
  const router = useRouter();
  const [intake, setIntake] = useState<Intake>(() => readLocalStorage());
  const [result, setResult] = useState<AuditResult | null>(null);
  const [publicUrl, setPublicUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copyState, setCopyState] = useState<string>("Copy public URL");

  useEffect(() => {
    persistIntake(intake);
  }, [intake]);

  const enabledTools = useMemo(() => Object.entries(intake.tools).filter(([, value]) => value.enabled).length, [intake.tools]);

  async function runAudit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    try {
      const response = await fetch("/api/audit", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(intake),
      });

      if (!response.ok) {
        throw new Error("Audit generation failed");
      }

      const payload = (await response.json()) as { result: AuditResult };
      setResult(payload.result);
      setPublicUrl(`${window.location.origin}${payload.result.publicUrl}`);
      router.push(payload.result.publicUrl, { scroll: false });
    } catch {
      setError("We could not generate the audit. Try again after checking that at least one tool is enabled.");
    }
  }

  async function copyPublicUrl() {
    if (!publicUrl) {
      return;
    }

    await navigator.clipboard.writeText(publicUrl);
    setCopyState("Copied");
    window.setTimeout(() => setCopyState("Copy public URL"), 1500);
  }

  return (
    <main className="relative overflow-hidden">
      <div className="grid-noise pointer-events-none absolute inset-0 opacity-80" />
      <div className="pointer-events-none absolute left-[-8rem] top-[-6rem] h-80 w-80 rounded-full bg-emerald-300/10 blur-3xl" />
      <div className="pointer-events-none absolute right-[-6rem] top-28 h-96 w-96 rounded-full bg-sky-300/10 blur-3xl" />

      <div className="relative mx-auto flex min-h-screen w-full max-w-7xl flex-col gap-8 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <header className="glass rounded-[2rem] border border-white/10 px-6 py-5 lg:px-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
            <div className="max-w-3xl">
              <p className="text-xs uppercase tracking-[0.38em] text-emerald-200/80">Credex AI Spend Audit</p>
              <h1 className="mt-3 text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:text-6xl">
                Mint for AI tool spend.
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-7 text-slate-300 sm:text-lg">
                Tell us what your team is paying for, and get a defensible audit that flags overprovisioned plans, cheaper alternatives, and direct API waste.
              </p>
            </div>

            <div className="grid gap-3 rounded-[1.5rem] border border-white/10 bg-white/5 p-4 text-sm text-slate-200 lg:min-w-[18rem]">
              <div className="flex items-center justify-between gap-6">
                <span>Enabled tools</span>
                <span className="mono text-white">{enabledTools}</span>
              </div>
              <div className="flex items-center justify-between gap-6">
                <span>Form persistence</span>
                <span className="mono text-white">On reload</span>
              </div>
              <div className="flex items-center justify-between gap-6">
                <span>Lead capture</span>
                <span className="mono text-white">Post-value only</span>
              </div>
            </div>
          </div>
        </header>

        <div className="grid gap-8 xl:grid-cols-[1.05fr_0.95fr]">
          <section className="space-y-4">
            <form onSubmit={runAudit} className="space-y-4">
              <div className="glass rounded-[2rem] border border-white/10 p-6 lg:p-8">
                <div className="grid gap-4 lg:grid-cols-3">
                  <label className="grid gap-2 text-sm text-slate-200">
                    <span>Team size</span>
                    <input
                      type="number"
                      min="1"
                      step="1"
                      value={intake.teamSize}
                      onChange={(event) => setIntake({ ...intake, teamSize: Math.max(1, Number(event.target.value) || 1) })}
                      className="rounded-2xl border border-white/10 bg-[#0d1728] px-4 py-3 text-white outline-none transition focus:border-emerald-400"
                    />
                  </label>

                  <label className="grid gap-2 text-sm text-slate-200 lg:col-span-2">
                    <span>Primary use case</span>
                    <select
                      value={intake.primaryUseCase}
                      onChange={(event) => setIntake({ ...intake, primaryUseCase: event.target.value as UseCase })}
                      className="rounded-2xl border border-white/10 bg-[#0d1728] px-4 py-3 text-white outline-none transition focus:border-emerald-400"
                    >
                      {useCaseOptions.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <div className="mt-4 grid gap-3 md:grid-cols-2">
                  {useCaseOptions.map((option) => (
                    <div key={option.value} className={`rounded-2xl border p-4 transition ${intake.primaryUseCase === option.value ? "border-emerald-300/50 bg-emerald-300/10" : "border-white/10 bg-white/5"}`}>
                      <p className="font-semibold text-white">{option.label}</p>
                      <p className="mt-1 text-sm text-slate-300">{option.detail}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                {TOOL_ORDER.map((toolKey) => (
                  <ToolRow
                    key={toolKey}
                    toolKey={toolKey}
                    value={intake.tools[toolKey]}
                    onChange={(next) => setIntake({ ...intake, tools: { ...intake.tools, [toolKey]: next } })}
                  />
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button type="submit" className="inline-flex items-center justify-center rounded-full bg-white px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-emerald-200">
                  Run audit
                </button>
                <p className="text-sm text-slate-400">We only score enabled tools. Your saved state survives reloads.</p>
              </div>
              {error ? <p className="rounded-2xl border border-red-300/20 bg-red-300/10 px-4 py-3 text-sm text-red-100">{error}</p> : null}
            </form>
          </section>

          <section className="space-y-4">
            {result ? <ResultCard result={result} /> : (
              <div className="glass rounded-[2rem] border border-white/10 p-6 lg:p-8">
                <p className="text-sm uppercase tracking-[0.28em] text-emerald-200/80">What you get</p>
                <h2 className="mt-2 text-3xl font-semibold text-white">Instant audit, public URL, and lead capture.</h2>
                <ul className="mt-4 space-y-3 text-sm leading-6 text-slate-300">
                  <li>Per-tool recommendations with a one-sentence rationale.</li>
                  <li>Total monthly and annual savings across the stack.</li>
                  <li>Shareable result link with Open Graph previews.</li>
                  <li>AI summary when Anthropic is configured, fallback text otherwise.</li>
                </ul>
                <div className="mt-6 rounded-3xl border border-white/10 bg-white/5 p-5 text-slate-300">
                  Run the audit to unlock the email capture form and, for high-savings cases, the Credex consultation callout.
                </div>
              </div>
            )}

            {result ? (
              <div className="glass rounded-[2rem] border border-white/10 p-6 lg:p-8">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-sm uppercase tracking-[0.28em] text-emerald-200/80">Share</p>
                    <h3 className="mt-1 text-2xl font-semibold text-white">Public result URL</h3>
                  </div>
                  <button onClick={copyPublicUrl} className="rounded-full border border-white/10 px-4 py-2 text-sm text-white transition hover:border-emerald-300/40 hover:bg-white/5">
                    {copyState}
                  </button>
                </div>
                <a href={result.publicUrl} className="mt-4 block rounded-2xl border border-white/10 bg-[#0d1728] px-4 py-3 mono text-sm text-emerald-100 transition hover:border-emerald-300/30">
                  {publicUrl ?? result.publicUrl}
                </a>
              </div>
            ) : null}

            {result ? <LeadCapture result={result} onSubmitted={(message) => setError(message)} /> : null}
          </section>
        </div>
      </div>
    </main>
  );
}