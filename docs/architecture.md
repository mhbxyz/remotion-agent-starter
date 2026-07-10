# Architecture

## Overview

The project separates a declarative edit model from React rendering:

```text
project manifest
  -> Zod validation
  -> composition metadata and timeline timing
  -> scene dispatch
  -> Remotion frames
  -> still or H.264 video output
```

The JSON manifest is intended to describe routine editorial choices. React components handle visual behavior that is not represented by the manifest.

## Runtime Layers

1. `src/index.ts` registers `Root` with Remotion.
2. `src/Root.tsx` registers `Edit-Landscape`, `Edit-Portrait`, and `Edit-Square` with defaults copied from `src/example-project.ts`.
3. `calculateEditMetadata()` parses props with `projectSchema`, calculates duration, applies manifest dimensions and FPS, and defaults the output name to `<project.id>.mp4`.
4. `EditComposition` maps scenes into `TransitionSeries.Sequence` entries and inserts fade or slide transitions between scenes.
5. `TitleScene`, `QuoteScene`, and `MediaScene` render frames. `SafeArea` and design tokens provide shared presentation.

## Data Boundaries

`src/timeline/schema.ts` is the runtime contract. Objects are strict, defaults are applied during parsing, media references are checked, and duplicate scene IDs are rejected. Asset ID uniqueness and composition/aspect-ratio consistency are conventions rather than schema invariants.

`projects/example/project.video.json` mirrors the TypeScript example but is not imported by `Root`. Its optional `$schema` key enables offline editor validation and is accepted by the runtime schema.

## Timeline

Each scene contributes `durationInFrames`. A transition overlaps adjacent scenes, so total duration is:

```text
sum(scene durations) - sum(non-final transition durations)
```

Transitions use linear timing. A final scene's `transitionOut` is ignored. The current schema does not ensure that a transition is shorter than adjacent scenes.

## Media

`MediaScene` resolves `asset.src` with Remotion's `staticFile()`, making `public/` the runtime media boundary. It renders videos through `@remotion/media`, images through `<Img>`, and inline captions. Composition-level audio tracks use `@remotion/media`'s `<Audio>`. See `media-pipeline.md`.

## Outputs And Configuration

`remotion.config.ts` selects JPEG frames, H.264, `yuv420p`, 50% concurrency, overwrite mode, and Chromium's `angle` OpenGL renderer. Generated artifacts belong in `generated/`; rendered files belong in `out/`.

## Tooling Status

`tools/` implements setup, schema generation, content-addressed media ingestion, validation, still rendering, and video rendering. All automation returns structured command results defined by `schemas/command-result.schema.json`.
