# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
# Install dependencies and set up the database
npm run setup

# Development server (uses Turbopack)
npm run dev

# Build for production
npm run build

# Run tests
npm run test

# Lint
npm run lint

# Reset database
npm run db:reset
```

The dev server requires `NODE_OPTIONS='--require ./node-compat.cjs'` (handled by the npm script). Use `@/*` as a path alias for `./src/*`.

## Environment

Copy `.env.example` to `.env` (or edit `src/.env` directly). Key variables:
- `ANTHROPIC_API_KEY` — if missing, the app falls back to a `MockLanguageModel` that generates demo components
- `JWT_SECRET` — defaults to `"development-secret-key"` if absent
- `DATABASE_URL` — SQLite path for Prisma

## Architecture

### AI-Powered Code Generation Flow

1. User sends a prompt via `ChatInterface` → POST `/api/chat`
2. The API route streams a response from `claude-haiku-4-5` (via Vercel AI SDK)
3. Claude calls two tools during generation:
   - **`str_replace_editor`** — view/create/edit files (defined in `src/lib/tools/str-replace.ts`)
   - **`file_manager`** — rename/delete/move files (defined in `src/lib/tools/file-manager.ts`)
4. Tool calls are intercepted by `FileSystemProvider` (`src/lib/contexts/file-system-context.tsx`) which applies them to the **in-memory virtual filesystem**
5. The preview iframe in `PreviewFrame` re-renders on filesystem changes using Babel Standalone to transform JSX at runtime

### Virtual Filesystem

`VirtualFileSystem` (`src/lib/file-system.ts`) is an in-memory tree — files are **never written to disk**. The filesystem state is serialized to JSON and stored in the `Project.data` column (SQLite via Prisma) when a conversation completes.

### State Management

- **`ChatContext`** (`src/lib/contexts/chat-context.tsx`) — wraps Vercel AI SDK's `useChat`, holds messages and streaming state
- **`FileSystemContext`** (`src/lib/contexts/file-system-context.tsx`) — holds the VirtualFileSystem instance, selected file, and handles incoming AI tool calls

Both contexts are provided in `src/app/[projectId]/page.tsx`.

### Authentication

JWT-based sessions stored in an `auth-token` httpOnly cookie (7-day TTL). Core logic in `src/lib/auth.ts`. Server actions in `src/actions/index.ts` handle sign-up/sign-in/sign-out. Anonymous users can use the app but projects are only persisted for authenticated users.

### Database

Prisma with SQLite (`prisma/dev.db`). Two models:
- `User` — email + bcrypt-hashed password
- `Project` — stores conversation `messages` and filesystem `data` as JSON blobs; `userId` is nullable for anonymous projects

### Mock Provider

When `ANTHROPIC_API_KEY` is not set, `src/lib/provider.ts` exports a `MockLanguageModel` that returns hardcoded demo components (Counter, ContactForm, Card). This allows local development without an API key.

### Live Preview

`PreviewFrame` renders components inside an `<iframe>` using `@babel/standalone` to transpile JSX/TSX in the browser. The system prompt (`src/lib/prompts/generation.tsx`) instructs Claude to generate self-contained React components compatible with this in-browser transform.
