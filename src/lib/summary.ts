import type { AuditResult, Intake } from "@/lib/types";

function fallbackSummary(intake: Intake, audit: AuditResult) {
  const mainRecommendation = audit.recommendations[0];
  const focus = mainRecommendation
    ? `${mainRecommendation.toolLabel} is the biggest lever here.`
    : "Your stack looks tight already.";

  return `This audit shows ${intake.primaryUseCase} work across ${intake.teamSize} people, with a monthly savings opportunity of $${audit.monthlySavings.toFixed(0)}. ${focus} The cleanest move is to follow the highest-confidence recommendation first, then revisit the rest of the stack before adding more seats or higher tiers. Credex should only reach out if you want help turning that savings into discounted credits.`;
}

export async function generatePersonalizedSummary(intake: Intake, audit: AuditResult) {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return fallbackSummary(intake, audit);
  }

  const prompt = `Write a sharp, practical 90-110 word summary for a startup founder reviewing an AI spend audit.
Use plain language, mention the biggest savings and the main recommendation, avoid hype, and do not mention missing context.
Input summary:
${JSON.stringify({
  teamSize: intake.teamSize,
  primaryUseCase: intake.primaryUseCase,
  monthlySavings: audit.monthlySavings,
  annualSavings: audit.annualSavings,
  recommendations: audit.recommendations.map((item) => ({ tool: item.toolLabel, action: item.action, reason: item.reason })),
})}`;

  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": process.env.ANTHROPIC_API_VERSION ?? "2023-06-01",
      },
      body: JSON.stringify({
        model: process.env.ANTHROPIC_MODEL ?? "claude-sonnet-4-5-20250929",
        max_tokens: 220,
        temperature: 0.35,
        system:
          "You write crisp product copy for a finance-minded audience. Keep the tone direct and specific.",
        messages: [{ role: "user", content: prompt }],
      }),
    });

    if (!response.ok) {
      throw new Error(`Anthropic error: ${response.status}`);
    }

    const data = (await response.json()) as {
      content?: Array<{ type: string; text?: string }>;
    };
    const text = data.content?.find((block) => block.type === "text")?.text?.trim();
    return text && text.length > 40 ? text : fallbackSummary(intake, audit);
  } catch {
    return fallbackSummary(intake, audit);
  }
}