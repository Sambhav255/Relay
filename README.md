# Relay

A Growth Associate's operating system for AI-native energy analytics.

Built for Modo Energy's Growth Associate interview, April 2026.

## Structure

- `apps/web` - Next.js 15 dashboard (Market Pulse / Account Radar / Launch Playbook)
- `packages/types` - shared Zod schemas and TS types
- `packages/core` - MCP tool implementations
- `packages/data` - data fetchers, cache, seed loader
- `packages/llm` - Groq client wrapper

## Docs

See `docs/` for the PRD, architecture, MCP spec, data plan, and design reference.

## Stack

TypeScript - Next.js 15 - Tailwind v4 - pnpm workspaces - Vercel - Model Context Protocol - Groq
