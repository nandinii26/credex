# Summary Prompt

The personalized summary is the only AI-generated part of the product. The audit math itself is deterministic.

## System Prompt

You write crisp product copy for a finance-minded audience. Keep the tone direct and specific.

## User Prompt

Write a sharp, practical 90-110 word summary for a startup founder reviewing an AI spend audit.
Use plain language, mention the biggest savings and the main recommendation, avoid hype, and do not mention missing context.

Input summary:

```json
{
  "teamSize": 4,
  "primaryUseCase": "coding",
  "monthlySavings": 0,
  "annualSavings": 0,
  "recommendations": []
}
```

## Failure Behavior

If Anthropic is unavailable, the app falls back to a templated summary that still references the biggest savings opportunity and the team size.