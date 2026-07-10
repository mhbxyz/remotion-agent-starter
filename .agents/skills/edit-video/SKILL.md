---
name: edit-video
description: Use when editing a `*.video.json` manifest, scene order, copy, frame timing, theme, media placement, or transitions in this Remotion project.
license: MIT
---

# Edit Video

1. Read `AGENTS.md`, `docs/editing-guide.md`, and `src/timeline/schema.ts`.
2. Inspect the target manifest and the scene components affected by the request.
3. Prefer a manifest-only edit for supported fields; do not add a React abstraction unless the schema cannot express the request.
4. Keep IDs and media references valid, calculate time in frames, and account for transition overlap.
5. If editing `projects/example/project.video.json`, remember that Studio uses `src/example-project.ts` separately.
6. Run `npm run video:validate -- --project <manifest>` after the edit.
7. Review a representative still before a full render when rendering tools are available.

Follow `docs/cli-contract.md` for commands and do not infer undocumented flags.
