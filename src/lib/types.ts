export type ToolKey =
  | "cursor"
  | "githubCopilot"
  | "claude"
  | "chatgpt"
  | "anthropicApi"
  | "openaiApi"
  | "gemini"
  | "windsurf";

export type UseCase = "coding" | "writing" | "data" | "research" | "mixed";

export type PricingKind = "fixed" | "usage" | "custom";

export type PlanOption = {
  id: string;
  label: string;
  monthlyPrice: number | null;
  pricingKind: PricingKind;
  seatsIncluded?: number;
  notes: string;
  sourceUrl: string;
};

export type ToolDefinition = {
  key: ToolKey;
  label: string;
  category: "editor" | "assistant" | "api";
  sourceUrl: string;
  defaultPlanId: string;
  useCaseHint: string;
  plans: PlanOption[];
};

export type ToolInput = {
  enabled: boolean;
  planId: string;
  currentMonthlySpend: number;
  seats: number;
};

export type Intake = {
  teamSize: number;
  primaryUseCase: UseCase;
  companyName: string;
  role: string;
  email: string;
  tools: Record<ToolKey, ToolInput>;
};

export type Recommendation = {
  toolKey: ToolKey;
  toolLabel: string;
  currentPlanLabel: string;
  action: string;
  reason: string;
  monthlySavings: number;
  annualSavings: number;
  confidence: "high" | "medium" | "low";
  sourceUrls: string[];
};

export type AuditResult = {
  slug: string;
  createdAt: string;
  publicUrl: string;
  heroSummary: string;
  monthlySavings: number;
  annualSavings: number;
  recommendations: Recommendation[];
  publicSnapshot: PublicAuditSnapshot;
};

export type PublicAuditSnapshot = {
  slug: string;
  createdAt: string;
  heroSummary: string;
  monthlySavings: number;
  annualSavings: number;
  recommendations: Recommendation[];
  teamSize: number;
  primaryUseCase: UseCase;
};

export type StoredAudit = AuditResult & {
  intake: Omit<Intake, "email" | "companyName" | "role">;
};

export type LeadRecord = {
  slug: string;
  email: string;
  companyName: string;
  role: string;
  teamSize: number;
  createdAt: string;
  monthlySavings: number;
};