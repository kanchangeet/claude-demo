# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run setup          # First-time setup: install deps, generate Prisma client, run migrations
npm run dev            # Start dev server (Turbopack) at http://localhost:3000
npm run build          # Production build
npm run lint           # ESLint
npm run test           # Run all tests with Vitest
npx vitest run src/path/to/test.test.ts  # Run a single test file
npm run db:reset       # Reset database (destructive)
```

The app works without an Anthropic API key — it falls back to a mock generator. Add `ANTHROPIC_API_KEY` to `.env` for real AI generation.

## Architecture

UIGen is an AI-powered React component generator with live preview. Users describe components in a chat interface; Claude generates code into a **virtual file system** (in-memory, never written to disk) that renders in a live preview.

### Request Flow

1. User sends a message → `POST /api/chat` (`src/app/api/chat/route.ts`)
2. Server streams a response using Vercel AI SDK's `streamText()` with Claude
3. Claude calls two tools to modify the virtual file system:
   - `str_replace_editor` (`src/lib/tools/str-replace.ts`) — create/view/edit files
   - `file_manager` (`src/lib/tools/file-manager.ts`) — rename/delete files
4. Tool calls stream back to the client and are applied to `FileSystemContext`
5. Preview re-renders by executing the virtual files in a sandboxed iframe

### Key Abstractions

- **Virtual File System** (`src/lib/file-system.ts`): In-memory map of `filename → content`. Serialized as JSON into the `Project.data` DB column. `App.jsx` is the required entry point for previews.
- **FileSystemContext** (`src/lib/contexts/FileSystemContext.tsx`): Client-side React context holding the virtual FS state, wiring tool call results to UI updates.
- **ChatContext** (`src/lib/contexts/ChatContext.tsx`): Wraps Vercel AI SDK's `useChat` hook; manages message history and streaming state.
- **AI Provider** (`src/lib/provider.ts`): Returns Claude (`claude-haiku-4-5`) or a `MockLanguageModel` when no API key is set.
- **System Prompt** (`src/lib/prompts/generation.tsx`): Instructs Claude to use Tailwind CSS, `@/` import aliases, and always produce `App.jsx` as the entry point.

### Data Persistence

SQLite via Prisma (`prisma/schema.prisma`). Two models:
- **User**: email + bcrypt-hashed password; JWT sessions stored in httpOnly cookies (7-day expiry).
- **Project**: stores `messages` (chat history) and `data` (file system snapshot) as JSON columns. Projects work for anonymous users (`userId` is optional).

Prisma client is generated to `src/generated/prisma/` (not the default location).

### Path Aliases

`@/*` maps to `./src/*` (configured in `tsconfig.json`).

## Code Style

Only add comments to non-obvious or complex logic. Self-explanatory code should not have comments.

### Testing

Tests use Vitest + jsdom + `@testing-library/react`. Test files sit in `__tests__/` directories alongside source. Key test areas: chat components, editor file tree, file system logic, JSX transformer, and context providers.
