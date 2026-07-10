# Editing Guide

## Choose The Editing Surface

Use a project manifest for sequencing, copy, durations, transitions, themes, asset selection, fitting, trimming, and muting. Change React only for new scene types or visual behavior the schema cannot represent.

The Studio currently uses `src/example-project.ts`; it does not automatically read `projects/example/project.video.json`. Keep the two synchronized only when both examples are intentionally being changed.

## Project Fields

| Field           | Contract                                                                    |
| --------------- | --------------------------------------------------------------------------- |
| `schemaVersion` | Must be `1`.                                                                |
| `id`            | Letters, digits, and hyphens; used for the default MP4 name.                |
| `compositionId` | `Edit-Landscape`, `Edit-Portrait`, or `Edit-Square`.                        |
| `format`        | Integer `width` and `height` from 240 to 7680; integer `fps` from 1 to 120. |
| `theme`         | `midnight` or `paper`; defaults to `midnight` during Zod parsing.           |
| `assets`        | Array of video, audio, or image records; defaults to empty.                 |
| `audioTracks`   | Timeline-level audio placements; defaults to empty.                         |
| `scenes`        | At least one title, quote, or media scene.                                  |

The runtime schema is strict. `$schema` is the only optional editor-oriented project field.

## Assets

```json
{
  "id": "interview-01",
  "type": "video",
  "src": "media/interview-01.mp4",
  "sha256": "64-lowercase-hex-characters"
}
```

IDs allow letters, digits, and hyphens. `src` is public-relative because rendering calls `staticFile(asset.src)`. `sha256` is optional but, when present, must be exactly 64 lowercase hexadecimal characters. Keep IDs unique; duplicate asset IDs are not currently rejected and the first match is used.

## Scenes

All scenes require a unique ID and a positive integer `durationInFrames` up to 216,000.

### Title

Required: `type: "title"`, `title` (1-240 characters). Optional: `eyebrow` (100), `subtitle` (500), and six-digit `accentColor` such as `#ff5c35`.

### Quote

Required: `type: "quote"`, `quote` (1-600 characters). Optional: `attribution` (160).

### Media

Required: `type: "media"` and an existing `assetId`. Optional fields receive these parse defaults: `fit: "cover"`, `trimBefore: 0`, and `muted: false`. `fit` may be `cover` or `contain`; `trimBefore` is a non-negative frame count; `title` is limited to 240 characters.

Video and image assets are rendered by media scenes. Audio assets are placed through `audioTracks`, with `startAt`, `trimBefore`, optional `durationInFrames`, and `volume`. Media scenes can include frame-based inline `captions`.

## Transitions And Duration

An optional `transitionOut` has type `fade` or `slide` and a positive duration of at most 120 frames. Put it on every scene that should transition into its successor, never on the final scene.

At 30 FPS, 90 frames are 3 seconds. Because transitions overlap scenes, a 90-frame scene followed by another scene with an 18-frame transition contributes 72 non-overlapped frames to the total.

## Review Loop

1. Validate the manifest when the CLI implementation is available.
2. Open `npm run dev` for interactive review when working with Studio defaults.
3. Render a still at a meaningful frame before a full render.
4. Check copy bounds, safe areas, fit mode, transition cuts, and audio intent.
5. Run formatting, lint, type checks, and tests relevant to the change.

See `cli-contract.md` before invoking tool-backed commands in this snapshot.
