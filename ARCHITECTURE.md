# Architecture

## Why React / Next.js

I chose Next.js with the App Router because this product needs both a polished client-side audit flow and server-side capabilities for persistence, public share URLs, metadata, and transactional email. React gives the interactive form and results experience, while Next.js gives routing, metadata, and API handlers in one codebase with no separate backend required for the MVP.

## System Diagram

```mermaid
flowchart TD
  A[Visitor lands on home page] --> B[Persistent intake form]
  B --> C[POST /api/audit]
  C --> D[Deterministic audit engine]
  D --> E[Optional Anthropic summary]
  E --> F[Store audit snapshot]
  F --> G[Public URL /r/:slug]
  F --> H[OG image /api/og/:slug]
  G --> I[Email capture form after value shown]
  I --> J[POST /api/leads]
  J --> K[Persist lead record]
  J --> L[Send transactional email]
```

## Data Flow

User input is captured in the client form and persisted in `localStorage` so reloads do not lose state. When the user runs the audit, the full intake payload is sent to `/api/audit`, where the deterministic audit engine computes recommendations, savings, and the public snapshot. The API optionally calls Anthropic to produce a concise summary, then writes the audit to disk-backed storage. The client receives the public URL and can share the result immediately.

After value is shown, the lead form posts email and optional company details to `/api/leads`. That handler stores the lead, and if Resend is configured it sends a confirmation email. Public result pages intentionally strip company and email fields and only render the anonymized audit data.

## Stack Choice

- Next.js App Router for routing, metadata, and server handlers.
- TypeScript for defensible audit logic and safer data handling.
- Tailwind CSS for fast, intentional visual design without a heavy component framework.
- File-backed storage for the MVP so the project works locally without provisioning secrets.
- Anthropic only for the personalized summary; the audit math stays deterministic.

## Scaling To 10k Audits/Day

- Move storage from JSON files to Supabase or Postgres with proper indexing.
- Cache repeated pricing lookups and store pricing snapshots by submission week.
- Run audit generation in a background job if summary latency becomes a problem.
- Replace file-based lead storage with an append-only event table and queue transactional emails.
- Serve the OG image route from a cached CDN asset or a serverless image function.