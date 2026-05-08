import type { ToolDefinition, ToolKey } from "@/lib/types";

export const TOOL_ORDER: ToolKey[] = [
  "cursor",
  "githubCopilot",
  "claude",
  "chatgpt",
  "anthropicApi",
  "openaiApi",
  "gemini",
  "windsurf",
];

export const TOOL_DEFINITIONS: Record<ToolKey, ToolDefinition> = {
  cursor: {
    key: "cursor",
    label: "Cursor",
    category: "editor",
    sourceUrl: "https://www.cursor.com/pricing",
    defaultPlanId: "pro",
    useCaseHint: "Best for coding-heavy teams that live in the editor.",
    plans: [
      { id: "hobby", label: "Hobby", monthlyPrice: 0, pricingKind: "fixed", notes: "Free starter tier for light use.", sourceUrl: "https://www.cursor.com/pricing" },
      { id: "pro", label: "Pro", monthlyPrice: 20, pricingKind: "fixed", notes: "Best fit for one power user.", sourceUrl: "https://www.cursor.com/pricing" },
      { id: "proPlus", label: "Pro+", monthlyPrice: 60, pricingKind: "fixed", notes: "Higher usage and frontier model access.", sourceUrl: "https://www.cursor.com/pricing" },
      { id: "ultra", label: "Ultra", monthlyPrice: 200, pricingKind: "fixed", notes: "High-usage individual tier.", sourceUrl: "https://www.cursor.com/pricing" },
      { id: "teams", label: "Teams", monthlyPrice: 40, pricingKind: "fixed", notes: "Team controls and shared billing.", sourceUrl: "https://www.cursor.com/pricing", seatsIncluded: 1 },
      { id: "enterprise", label: "Enterprise", monthlyPrice: null, pricingKind: "custom", notes: "Custom pricing and admin controls.", sourceUrl: "https://www.cursor.com/pricing" },
    ],
  },
  githubCopilot: {
    key: "githubCopilot",
    label: "GitHub Copilot",
    category: "assistant",
    sourceUrl: "https://github.com/features/copilot/plans",
    defaultPlanId: "pro",
    useCaseHint: "Best for GitHub-centric coding and inline assistance.",
    plans: [
      { id: "free", label: "Individual Free", monthlyPrice: 0, pricingKind: "fixed", notes: "Starter usage tier.", sourceUrl: "https://github.com/features/copilot/plans" },
      { id: "pro", label: "Pro", monthlyPrice: 10, pricingKind: "fixed", notes: "Solo developer plan.", sourceUrl: "https://github.com/features/copilot/plans" },
      { id: "business", label: "Business", monthlyPrice: null, pricingKind: "custom", notes: "Team controls and centralized billing.", sourceUrl: "https://github.com/features/copilot/plans" },
      { id: "enterprise", label: "Enterprise", monthlyPrice: null, pricingKind: "custom", notes: "Contact sales for enterprise pricing.", sourceUrl: "https://github.com/features/copilot/plans" },
    ],
  },
  claude: {
    key: "claude",
    label: "Claude",
    category: "assistant",
    sourceUrl: "https://claude.com/pricing",
    defaultPlanId: "pro",
    useCaseHint: "Strong for writing, research, and long-context work.",
    plans: [
      { id: "free", label: "Free", monthlyPrice: 0, pricingKind: "fixed", notes: "Free web and app tier.", sourceUrl: "https://claude.com/pricing" },
      { id: "pro", label: "Pro", monthlyPrice: 20, pricingKind: "fixed", notes: "Individual productivity tier.", sourceUrl: "https://claude.com/pricing" },
      { id: "max", label: "Max", monthlyPrice: 100, pricingKind: "fixed", notes: "High-usage individual plan.", sourceUrl: "https://claude.com/pricing" },
      { id: "team", label: "Team", monthlyPrice: 30, pricingKind: "fixed", notes: "Team workspace plan benchmark.", sourceUrl: "https://claude.com/pricing", seatsIncluded: 1 },
      { id: "enterprise", label: "Enterprise", monthlyPrice: null, pricingKind: "custom", notes: "Enterprise pricing is custom.", sourceUrl: "https://claude.com/pricing" },
      { id: "api", label: "API direct", monthlyPrice: null, pricingKind: "usage", notes: "Usage-based API billing.", sourceUrl: "https://platform.claude.com/docs/en/docs/about-claude/pricing" },
    ],
  },
  chatgpt: {
    key: "chatgpt",
    label: "ChatGPT",
    category: "assistant",
    sourceUrl: "https://chatgpt.com/pricing",
    defaultPlanId: "plus",
    useCaseHint: "Best for mixed knowledge work and broad collaboration.",
    plans: [
      { id: "free", label: "Free", monthlyPrice: 0, pricingKind: "fixed", notes: "Starter plan.", sourceUrl: "https://chatgpt.com/pricing" },
      { id: "go", label: "Go", monthlyPrice: 4, pricingKind: "fixed", notes: "Localized entry tier from the current pricing page.", sourceUrl: "https://chatgpt.com/pricing" },
      { id: "plus", label: "Plus", monthlyPrice: 20, pricingKind: "fixed", notes: "Individual power-user benchmark.", sourceUrl: "https://chatgpt.com/pricing" },
      { id: "business", label: "Business", monthlyPrice: 25, pricingKind: "fixed", notes: "Team workspace benchmark from the current pricing page.", sourceUrl: "https://chatgpt.com/pricing", seatsIncluded: 1 },
      { id: "enterprise", label: "Enterprise", monthlyPrice: null, pricingKind: "custom", notes: "Enterprise pricing is custom.", sourceUrl: "https://chatgpt.com/pricing" },
      { id: "api", label: "API direct", monthlyPrice: null, pricingKind: "usage", notes: "Usage-based API billing.", sourceUrl: "https://developers.openai.com/api/docs/pricing" },
    ],
  },
  anthropicApi: {
    key: "anthropicApi",
    label: "Anthropic API direct",
    category: "api",
    sourceUrl: "https://platform.claude.com/docs/en/docs/about-claude/pricing",
    defaultPlanId: "sonnet",
    useCaseHint: "Model costs based on direct token usage.",
    plans: [
      { id: "haiku", label: "Haiku 4.5", monthlyPrice: null, pricingKind: "usage", notes: "$1 input / $5 output per MTok.", sourceUrl: "https://platform.claude.com/docs/en/docs/about-claude/pricing" },
      { id: "sonnet", label: "Sonnet 4.5", monthlyPrice: null, pricingKind: "usage", notes: "$3 input / $15 output per MTok.", sourceUrl: "https://platform.claude.com/docs/en/docs/about-claude/pricing" },
      { id: "opus", label: "Opus 4.7", monthlyPrice: null, pricingKind: "usage", notes: "$5 input / $25 output per MTok.", sourceUrl: "https://platform.claude.com/docs/en/docs/about-claude/pricing" },
    ],
  },
  openaiApi: {
    key: "openaiApi",
    label: "OpenAI API direct",
    category: "api",
    sourceUrl: "https://developers.openai.com/api/docs/pricing",
    defaultPlanId: "mini",
    useCaseHint: "Model costs based on direct token usage.",
    plans: [
      { id: "mini", label: "GPT-5.4-mini", monthlyPrice: null, pricingKind: "usage", notes: "$0.75 input / $4.50 output per MTok.", sourceUrl: "https://developers.openai.com/api/docs/pricing" },
      { id: "standard", label: "GPT-5.4", monthlyPrice: null, pricingKind: "usage", notes: "$2.50 input / $15 output per MTok.", sourceUrl: "https://developers.openai.com/api/docs/pricing" },
      { id: "pro", label: "GPT-5.4-pro", monthlyPrice: null, pricingKind: "usage", notes: "$30 input / $180 output per MTok.", sourceUrl: "https://developers.openai.com/api/docs/pricing" },
    ],
  },
  gemini: {
    key: "gemini",
    label: "Gemini",
    category: "assistant",
    sourceUrl: "https://ai.google.dev/gemini-api/docs/pricing",
    defaultPlanId: "pro",
    useCaseHint: "Useful when teams want cheaper direct API throughput.",
    plans: [
      { id: "pro", label: "Pro", monthlyPrice: 20, pricingKind: "fixed", notes: "Consumer-facing benchmark tier.", sourceUrl: "https://ai.google.dev/gemini-api/docs/pricing" },
      { id: "ultra", label: "Ultra", monthlyPrice: 250, pricingKind: "fixed", notes: "Premium benchmark tier.", sourceUrl: "https://ai.google.dev/gemini-api/docs/pricing" },
      { id: "api", label: "API", monthlyPrice: null, pricingKind: "usage", notes: "$0.10 input / $0.40 output per MTok for 2.5 Flash-Lite.", sourceUrl: "https://ai.google.dev/gemini-api/docs/pricing" },
    ],
  },
  windsurf: {
    key: "windsurf",
    label: "Windsurf",
    category: "editor",
    sourceUrl: "https://windsurf.com/pricing",
    defaultPlanId: "pro",
    useCaseHint: "Competitive editor plan for coding-heavy teams.",
    plans: [
      { id: "free", label: "Free", monthlyPrice: 0, pricingKind: "fixed", notes: "Starter tier.", sourceUrl: "https://windsurf.com/pricing" },
      { id: "pro", label: "Pro", monthlyPrice: 20, pricingKind: "fixed", notes: "Individual benchmark tier.", sourceUrl: "https://windsurf.com/pricing" },
      { id: "max", label: "Max", monthlyPrice: 200, pricingKind: "fixed", notes: "High-usage individual tier.", sourceUrl: "https://windsurf.com/pricing" },
      { id: "teams", label: "Teams", monthlyPrice: 40, pricingKind: "fixed", notes: "Team benchmark tier.", sourceUrl: "https://windsurf.com/pricing", seatsIncluded: 1 },
      { id: "enterprise", label: "Enterprise", monthlyPrice: null, pricingKind: "custom", notes: "Custom enterprise pricing.", sourceUrl: "https://windsurf.com/pricing" },
    ],
  },
};

export const BENCHMARK_TOKENS: Record<string, { input: number; output: number }> = {
  coding: { input: 240_000, output: 60_000 },
  writing: { input: 120_000, output: 25_000 },
  data: { input: 100_000, output: 20_000 },
  research: { input: 90_000, output: 18_000 },
  mixed: { input: 160_000, output: 35_000 },
};

export const API_RATES = {
  anthropic: {
    haiku: { input: 1, output: 5 },
    sonnet: { input: 3, output: 15 },
    opus: { input: 5, output: 25 },
  },
  openai: {
    mini: { input: 0.75, output: 4.5 },
    standard: { input: 2.5, output: 15 },
    pro: { input: 30, output: 180 },
  },
  gemini: {
    flashLite: { input: 0.1, output: 0.4 },
    flash: { input: 0.3, output: 2.5 },
    pro: { input: 1.25, output: 10 },
  },
} as const;

export function getToolDefinition(toolKey: ToolKey) {
  return TOOL_DEFINITIONS[toolKey];
}

export function getPlan(toolKey: ToolKey, planId: string) {
  return TOOL_DEFINITIONS[toolKey].plans.find((plan) => plan.id === planId) ?? TOOL_DEFINITIONS[toolKey].plans[0];
}