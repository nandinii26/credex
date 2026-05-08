import { randomUUID } from "crypto";
import {
  API_RATES,
  BENCHMARK_TOKENS,
  TOOL_DEFINITIONS,
  getPlan,
  getToolDefinition,
} from "@/lib/pricing-data";
import type { AuditResult, Intake, PublicAuditSnapshot, Recommendation, ToolKey } from "@/lib/types";

const seatThresholds: Record<ToolKey, number> = {
  cursor: 2,
  githubCopilot: 2,
  claude: 2,
  chatgpt: 2,
  anthropicApi: 1,
  openaiApi: 1,
  gemini: 2,
  windsurf: 2,
};

const apiFallbacks = {
  anthropicApi: {
    coding: { planId: "sonnet", label: "Claude Sonnet 4.5" },
    writing: { planId: "haiku", label: "Claude Haiku 4.5" },
    data: { planId: "haiku", label: "Claude Haiku 4.5" },
    research: { planId: "sonnet", label: "Claude Sonnet 4.5" },
    mixed: { planId: "sonnet", label: "Claude Sonnet 4.5" },
  },
  openaiApi: {
    coding: { planId: "standard", label: "GPT-5.4" },
    writing: { planId: "mini", label: "GPT-5.4-mini" },
    data: { planId: "mini", label: "GPT-5.4-mini" },
    research: { planId: "standard", label: "GPT-5.4" },
    mixed: { planId: "standard", label: "GPT-5.4" },
  },
  gemini: {
    coding: { planId: "api", label: "Gemini 2.5 Flash" },
    writing: { planId: "api", label: "Gemini 2.5 Flash-Lite" },
    data: { planId: "api", label: "Gemini 2.5 Flash-Lite" },
    research: { planId: "api", label: "Gemini 2.5 Flash" },
    mixed: { planId: "api", label: "Gemini 2.5 Flash" },
  },
} as const;

function money(value: number) {
  return Math.round(value * 100) / 100;
}

function titleCase(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function estimateDirectApiCost(
  vendor: "anthropic" | "openai" | "gemini",
  planId: string,
  useCase: Intake["primaryUseCase"],
  seats: number,
) {
  const tokens = BENCHMARK_TOKENS[useCase];
  const multiplier = Math.max(1, seats);

  if (vendor === "anthropic") {
    const rates = planId === "opus" ? API_RATES.anthropic.opus : planId === "haiku" ? API_RATES.anthropic.haiku : API_RATES.anthropic.sonnet;
    return money(((tokens.input * multiplier) / 1_000_000) * rates.input + ((tokens.output * multiplier) / 1_000_000) * rates.output);
  }

  if (vendor === "openai") {
    const rates = planId === "standard" ? API_RATES.openai.standard : planId === "pro" ? API_RATES.openai.pro : API_RATES.openai.mini;
    return money(((tokens.input * multiplier) / 1_000_000) * rates.input + ((tokens.output * multiplier) / 1_000_000) * rates.output);
  }

  const rates = planId === "pro" ? API_RATES.gemini.pro : planId === "flash" ? API_RATES.gemini.flash : API_RATES.gemini.flashLite;
  return money(((tokens.input * multiplier) / 1_000_000) * rates.input + ((tokens.output * multiplier) / 1_000_000) * rates.output);
}

function makeRecommendation(input: {
  toolKey: ToolKey;
  currentPlanId: string;
  currentSpend: number;
  seats: number;
  useCase: Intake["primaryUseCase"];
}): Recommendation | null {
  const tool = getToolDefinition(input.toolKey);
  const currentPlan = getPlan(input.toolKey, input.currentPlanId);
  const currentPlanPrice = currentPlan.monthlyPrice ?? input.currentSpend;
  const seats = Math.max(1, input.seats);

  if (!currentPlan.monthlyPrice && currentPlan.pricingKind === "usage") {
    const vendor = input.toolKey === "anthropicApi" ? "anthropic" : input.toolKey === "openaiApi" ? "openai" : "gemini";
    const fallback =
      input.toolKey === "anthropicApi"
        ? apiFallbacks.anthropicApi[input.useCase]
        : input.toolKey === "openaiApi"
          ? apiFallbacks.openaiApi[input.useCase]
          : apiFallbacks.gemini[input.useCase];
    const benchmark = estimateDirectApiCost(vendor, fallback.planId, input.useCase, seats);
    const savings = money(Math.max(0, input.currentSpend - benchmark));

    if (savings <= 0) {
      return null;
    }

    return {
      toolKey: input.toolKey,
      toolLabel: tool.label,
      currentPlanLabel: currentPlan.label,
      action: `Move to ${fallback.label}`,
      reason: `Your direct API spend benchmarks below a smaller ${titleCase(input.useCase)} workload on the same vendor. That makes a cheaper model a defensible downgrade.`,
      monthlySavings: savings,
      annualSavings: money(savings * 12),
      confidence: "medium",
      sourceUrls: [tool.sourceUrl, currentPlan.sourceUrl],
    };
  }

  const lowerPlan =
    tool.plans.find((plan) => plan.monthlyPrice !== null && plan.monthlyPrice < currentPlanPrice && plan.pricingKind === "fixed") ??
    tool.plans.find((plan) => plan.monthlyPrice !== null && plan.monthlyPrice < currentPlanPrice) ??
    null;

  const overProvisioned = seats <= seatThresholds[input.toolKey] && ["teams", "business", "enterprise", "max", "ultra"].includes(currentPlan.id);
  const duplicateRetail = input.currentSpend >= 150 && seats <= 2 && currentPlan.pricingKind === "fixed";

  if (overProvisioned && lowerPlan) {
    const savings = money(Math.max(0, input.currentSpend - (lowerPlan.monthlyPrice ?? currentPlanPrice)));
    if (savings <= 0) {
      return null;
    }

    return {
      toolKey: input.toolKey,
      toolLabel: tool.label,
      currentPlanLabel: currentPlan.label,
      action: `Downgrade to ${lowerPlan.label}`,
      reason: `You have ${seats} seat${seats === 1 ? "" : "s"}, which is usually too small to justify the admin overhead of ${currentPlan.label}. ${lowerPlan.label} covers the same core workflow for a lower fixed cost.`,
      monthlySavings: savings,
      annualSavings: money(savings * 12),
      confidence: "high",
      sourceUrls: [tool.sourceUrl, lowerPlan.sourceUrl],
    };
  }

  if (duplicateRetail && lowerPlan) {
    const savings = money(Math.max(0, input.currentSpend - (lowerPlan.monthlyPrice ?? currentPlanPrice)));
    if (savings <= 0) {
      return null;
    }

    return {
      toolKey: input.toolKey,
      toolLabel: tool.label,
      currentPlanLabel: currentPlan.label,
      action: `Consolidate onto ${lowerPlan.label}`,
      reason: `This looks like retail list pricing for a small team. A single lower tier is likely enough unless you rely on the higher-tier admin or usage limits every day.`,
      monthlySavings: savings,
      annualSavings: money(savings * 12),
      confidence: "medium",
      sourceUrls: [tool.sourceUrl, lowerPlan.sourceUrl],
    };
  }

  if (currentPlan.id === "enterprise" || currentPlan.id === "business" || currentPlan.id === "teams") {
    const cheaper = tool.plans.find((plan) => plan.monthlyPrice !== null && plan.monthlyPrice < currentPlanPrice && plan.pricingKind === "fixed");
    if (cheaper) {
      const savings = money(Math.max(0, input.currentSpend - (cheaper.monthlyPrice ?? currentPlanPrice)));
      if (savings > 0) {
        return {
          toolKey: input.toolKey,
          toolLabel: tool.label,
          currentPlanLabel: currentPlan.label,
          action: `Shift to ${cheaper.label}`,
          reason: `The current plan is optimized for a bigger organization than your stated team size. You should only pay for admin controls if you actually use them weekly.`,
          monthlySavings: savings,
          annualSavings: money(savings * 12),
          confidence: "high",
          sourceUrls: [tool.sourceUrl, cheaper.sourceUrl],
        };
      }
    }
  }

  return null;
}

export function buildAudit(input: Intake) {
  const recommendations: Recommendation[] = [];

  for (const toolKey of Object.keys(TOOL_DEFINITIONS) as ToolKey[]) {
    const toolInput = input.tools[toolKey];
    if (!toolInput.enabled) {
      continue;
    }

    const recommendation = makeRecommendation({
      toolKey,
      currentPlanId: toolInput.planId,
      currentSpend: toolInput.currentMonthlySpend,
      seats: toolInput.seats,
      useCase: input.primaryUseCase,
    });

    if (recommendation) {
      recommendations.push(recommendation);
    }
  }

  recommendations.sort((left, right) => right.monthlySavings - left.monthlySavings);

  const monthlySavings = money(recommendations.reduce((total, item) => total + item.monthlySavings, 0));
  const annualSavings = money(monthlySavings * 12);

  return { recommendations, monthlySavings, annualSavings };
}

export function createPublicSnapshot(input: Intake, audit: { recommendations: Recommendation[]; monthlySavings: number; annualSavings: number }, slug: string): PublicAuditSnapshot {
  return {
    slug,
    createdAt: new Date().toISOString(),
    heroSummary:
      audit.monthlySavings >= 500
        ? `Credex can probably unlock a meaningful savings pocket in this stack.`
        : audit.monthlySavings >= 100
          ? `There are some real fixes here, but the stack is not wildly off.`
          : `You are already close to the efficient end of the market.`,
    monthlySavings: audit.monthlySavings,
    annualSavings: audit.annualSavings,
    recommendations: audit.recommendations,
    teamSize: input.teamSize,
    primaryUseCase: input.primaryUseCase,
  };
}

export function createAuditResult(input: Intake): AuditResult {
  const slug = randomUUID().slice(0, 10);
  const audit = buildAudit(input);
  const publicSnapshot = createPublicSnapshot(input, audit, slug);
  return {
    slug,
    createdAt: new Date().toISOString(),
    publicUrl: `/r/${slug}`,
    heroSummary: publicSnapshot.heroSummary,
    monthlySavings: audit.monthlySavings,
    annualSavings: audit.annualSavings,
    recommendations: audit.recommendations,
    publicSnapshot,
  };
}