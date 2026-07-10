# Agent Instructions

This file is the canonical instruction source for AI coding agents working in this repository.

## Priorities

1. Preserve deterministic rendering: the same manifest, assets, dependency lockfile, and environment should produce the same timeline.
2. Inspect the implementation before relying on a command or format. Do not infer unsupported CLI flags or scene fields.
3. Prefer the smallest manifest-only change when the current schema can express the requested edit.
4. Keep source media immutable. Write derived browser assets under `public/media/` and outputs under `out/`.
5. Never expose secrets through `REMOTION_*` variables; Remotion sends them to browser code.

## Source Of Truth

- `src/timeline/schema.ts`: runtime project and scene contract
- `src/timeline/timing.ts`: total-duration calculation
- `src/Root.tsx`: registered compositions and Studio defaults
- `src/compositions/Edit/Composition.tsx`: scene dispatch and transition behavior
- `src/scenes/`: rendering behavior
- `remotion.config.ts`: codec and renderer defaults
- `package.json`: declared commands and supported Node range
- `projects/example/project.video.json`: manifest example, not the runtime schema
- `docs/cli-contract.md`: known CLI surface and implementation status

When documentation conflicts with code, follow code and update the documentation in the same change.

## Editing Rules

- Use `schemaVersion: 1` and only schema-defined fields. Runtime objects are strict.
- Keep scene IDs unique and use only letters, digits, and hyphens.
- Keep asset IDs unique; the schema rejects duplicates.
- Ensure every media scene references an existing asset.
- Treat `durationInFrames`, transition durations, and `trimBefore` as frames, not seconds.
- Do not put a transition on the final scene; rendering and duration calculation ignore it there.
- Use public-relative asset paths such as `media/clip.mp4`; `MediaScene` passes `asset.src` to `staticFile()`.
- Render audio assets through `audioTracks`; media scenes only accept video and image assets.
- Keep `compositionId`, dimensions, and intended aspect ratio consistent. The schema does not enforce that relationship.
- Keep `$schema` relative to the manifest so editors can validate it offline.

## Workflow

1. Read the relevant manifest, schema, scene components, and docs.
2. Confirm asset rights and provenance before ingesting media.
3. Make a focused change; avoid unrelated formatting or generated-file churn.
4. Validate before rendering when the validation CLI is available.
5. Render a representative still before a full video.
6. Run the narrowest checks first, then `npm run check` when its required tooling is present.
7. Report commands run, outputs created, and any unavailable checks.

## Commands

Use npm argument forwarding for script options:

```sh
npm run video:still -- --project projects/example/project.video.json --frame 45 --out out/smoke.png
npm run video:render -- --project projects/example/project.video.json --out out/example.mp4
npm run media:probe -- --help
```

The wrappers return structured JSON on stdout and write progress to stderr. Do not substitute guessed options; consult `docs/cli-contract.md` and the implementation.

## Generated And Binary Files

- Do not hand-edit `generated/` or generated schemas when a generator is available.
- Do not modify files in `media/originals/` in place.
- Keep outputs in `out/`; do not commit them by default.
- Respect Git LFS rules for `*.mp4`, `*.mov`, `*.wav`, `*.mp3`, and `*.webm`.
- Do not commit credentials, private media, or `.env` files.

## Quality And Licensing

- Follow strict TypeScript and existing Prettier/ESLint conventions.
- Add or update tests for behavioral code changes; documentation-only changes do not need new tests.
- Record third-party asset attribution and license terms outside ignored media directories so provenance is reviewable.
- Do not describe the whole dependency tree as MIT. Remotion has separate licensing terms; see `docs/licensing.md`.
