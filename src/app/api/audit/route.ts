import { NextResponse } from "next/server";
import { createAuditResult } from "@/lib/audit";
import { generatePersonalizedSummary } from "@/lib/summary";
import { storeAudit } from "@/lib/storage";
import type { Intake } from "@/lib/types";

function isIntake(value: unknown): value is Intake {
  return Boolean(value && typeof value === "object" && "tools" in value && "teamSize" in value && "primaryUseCase" in value);
}

export async function POST(request: Request) {
  const body = (await request.json()) as unknown;
  if (!isIntake(body)) {
    return NextResponse.json({ error: "Invalid audit payload." }, { status: 400 });
  }

  const result = createAuditResult(body);
  const summary = await generatePersonalizedSummary(body, result);

  const enrichedResult = { ...result, heroSummary: summary, publicSnapshot: { ...result.publicSnapshot, heroSummary: summary } };

  await storeAudit({
    ...enrichedResult,
    intake: {
      teamSize: body.teamSize,
      primaryUseCase: body.primaryUseCase,
      tools: body.tools,
    },
  });

  return NextResponse.json({ result: enrichedResult });
}