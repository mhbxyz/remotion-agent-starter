# AI Agents

## Operating Model

The repository is AI-harness agnostic. `AGENTS.md` is the canonical instruction file; `CLAUDE.md` imports it rather than maintaining a second policy. Portable workflow hints live as standard Agent Skills under `.agents/skills/`.

Agents should treat the manifest as an edit decision list and React as an escape hatch. A request to reorder scenes, change copy, adjust frame timing, select media, or change a supported transition should normally remain a manifest edit.

## Available Skills

| Skill          | Use                                                                             |
| -------------- | ------------------------------------------------------------------------------- |
| `edit-video`   | Plan and apply schema-valid manifest edits.                                     |
| `ingest-media` | Prepare media references through the repository's ingestion boundary.           |
| `render-video` | Validate, render a still, and render the final video through declared commands. |

Skills contain instructions only. They call the same versioned CLI used by humans and CI and contain no hidden business logic.

## Safe Workflow

1. Read `AGENTS.md`, the selected Skill, and the relevant guide.
2. Inspect `src/timeline/schema.ts` and rendering components before changing a manifest.
3. State assumptions about FPS, duration, aspect ratio, crop, audio, and output.
4. Confirm media rights and avoid sending private assets to external services without authorization.
5. Make focused, reviewable edits and preserve source files.
6. Validate and render a still before a full render.
7. Report exact commands, generated paths, and failures. Never imply a render succeeded merely because a manifest parses.

## Determinism

Do not introduce network-dependent assets, random values, current-time behavior, or unpinned external generation into the render path. If AI-generated media is used, retain provenance, model/service terms, prompt or job metadata where permitted, and the exact accepted derivative's hash.

## Repository Constraints

- Studio defaults come from `src/example-project.ts`; CLI renders use a JSON manifest.
- Audio assets must be referenced by `audioTracks`, not media scenes.
- Local assets must live below `public/` and use public-relative paths.
- Network-dependent assets are intentionally unsupported by the manifest renderer.
