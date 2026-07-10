# Remotion Agent Starter

A small, harness-agnostic workspace for deterministic video editing with Remotion, React, TypeScript, and a JSON project manifest.

The current composition supports title, quote, and media scenes; landscape, portrait, and square composition IDs; and fade or slide transitions.

## Requirements

- Node.js 24, 25, or 26
- npm
- FFmpeg and FFprobe for setup and media ingestion
- A Chromium-compatible Remotion environment
- Git LFS when committing video or audio files covered by `.gitattributes`

## Start the Studio

```sh
npm ci
npm run setup
npm run dev
```

The Studio reads default props from `src/example-project.ts`. The JSON manifest at `projects/example/project.video.json` is a separate CLI-oriented representation and is not loaded by the Studio entry point automatically.

## Commands

| Command                          | Purpose                                               |
| -------------------------------- | ----------------------------------------------------- |
| `npm run dev`                    | Open Remotion Studio from `src/index.ts`.             |
| `npm run bundle`                 | Bundle the Remotion entry point.                      |
| `npm run lint`                   | Run ESLint.                                           |
| `npm run typecheck`              | Type-check without emitting files.                    |
| `npm run test`                   | Run Vitest tests matching `tests/**/*.test.ts`.       |
| `npm run format:check`           | Check formatting with Prettier.                       |
| `npm run check`                  | Run formatting, lint, types, schema check, and tests. |
| `npm run video -- <command>`     | Invoke the declared project video CLI.                |
| `npm run media:ingest -- <args>` | Invoke the declared media ingestion CLI.              |

Run `npm run setup` once to verify FFmpeg, generate JSON Schemas, and create a synthetic media fixture. See [the CLI contract](docs/cli-contract.md) for structured automation commands.

## Project Map

- `src/`: Remotion compositions, scenes, design tokens, and the runtime Zod schema
- `projects/`: JSON edit manifests
- `media/originals/`: ignored source media, intended to remain unmodified
- `public/media/`: ignored browser-readable media consumed through `staticFile()`
- `generated/`: ignored probe reports and generated media metadata
- `schemas/`: tracked JSON Schema contracts generated from Zod
- `out/`: ignored stills and rendered videos
- `docs/`: architecture and operating guides
- `.agents/skills/`: portable Agent Skills for editing, ingesting, and rendering

## Editing Model

Prefer manifest edits for supported scene types. Add or change React components only when the manifest cannot express the desired result. Durations and trims are frame-based; effective duration is the sum of scene durations minus transitions between scenes.

Start with [the editing guide](docs/editing-guide.md), then read [the media pipeline](docs/media-pipeline.md) before adding assets. Agent users should also read [the agent guide](docs/ai-agents.md).

## Licensing

This starter's original material is MIT licensed. Remotion packages have separate terms and may require a company license. Review [the licensing guide](docs/licensing.md) and [third-party notices](THIRD_PARTY_NOTICES.md) before commercial use.
