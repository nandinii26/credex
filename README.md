# Credex AI Spend Audit

Free audit tool for AI spend across editor subscriptions, chat assistants, and direct API usage.

## Run

```bash
npm install
npm run dev
```

## What it does

- Persistent intake form for Cursor, Copilot, Claude, ChatGPT, Anthropic API, OpenAI API, Gemini, and Windsurf.
- Deterministic audit engine with per-tool recommendations and monthly / annual savings.
- Shareable public result URLs with Open Graph previews.
- Lead capture after value is shown, with optional transactional email.

## Environment Variables

- `ANTHROPIC_API_KEY` - enables personalized summary generation.
- `ANTHROPIC_API_VERSION` - optional Anthropic API version header.
- `ANTHROPIC_MODEL` - optional Anthropic model override.
- `RESEND_API_KEY` - optional transactional email provider key.
- `RESEND_FROM_EMAIL` - sender address for confirmation mail.

## Notes

- Audit math is deterministic.
- The AI summary is best-effort and falls back cleanly if the API is unavailable.
- Public audit pages strip company and email data.This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
