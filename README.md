# Relay

Relay is a Growth Associate operating system for an AI-native energy analytics workflow.
It combines a typed MCP tool layer with a Next.js dashboard for three launch workflows:
Market Pulse, Account Radar, and Launch Playbook.

Built by Sambhav Lamichhane for Modo Energy's Growth Associate interview (April 2026).

## Core Thesis

An AI-native Growth Associate should not be a human manually juggling browser tabs and prompts.
Relay treats growth execution as orchestration: specialist agents with the right tools, context, and voice
that can move from public market signals to account prioritization to personalized outreach in one flow.

## Repository Structure

- `apps/web` - Next.js 15 App Router dashboard and MCP API routes
- `packages/types` - shared Zod schemas and inferred TypeScript contracts
- `packages/data` - seed loading plus cache helpers
- `packages/core` - deterministic tool logic (`get_market_signals`, `get_public_content`, `score_account_fit`, `draft_outreach`)
- `packages/llm` - Groq clients for outreach and scoring rationale
- `data/seed` - NYISO demo data pack used for local and fallback execution

## Local Development

### Prerequisites

- Node.js 20+
- Corepack enabled (`corepack enable`)
- pnpm 10+

### Setup

1. Install dependencies:
   - `corepack pnpm install`
2. Configure environment:
   - Copy `.env.example` to `apps/web/.env.local`
   - Set `GROQ_API_KEY=...` (no spaces around `=`)
3. Start the app:
   - `corepack pnpm --filter @relay/web dev`

The app runs at `http://localhost:3000`.

## Validation Commands

- Typecheck: `corepack pnpm -r typecheck`
- Build workspace packages: `corepack pnpm -r --if-present build`
- Unit tests: `corepack pnpm test`

## Deploying To Vercel

1. Import the repository into Vercel.
2. Set project root to repo root and framework to Next.js.
3. Configure env vars used by the app (`GROQ_API_KEY`, optional KV vars).
4. Deploy; MCP endpoint is served at `/api/mcp`.

## Sources and Constraints

- Data uses public, cited sources only.
- Scope is intentionally fixed to NYISO for the interview build.
- See `docs/` for PRD, architecture, MCP spec, and design references.
