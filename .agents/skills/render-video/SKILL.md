---
name: render-video
description: Use when validating a video project, rendering a diagnostic still, or producing a final Remotion video in this repository.
license: MIT
---

# Render Video

1. Read `AGENTS.md`, `docs/cli-contract.md`, and the target manifest.
2. Verify composition ID, dimensions, FPS, media availability, output path, and licensing before rendering.
3. Validate first, then render a representative still, then render the full video.
4. Pass script arguments after `--`. The confirmed smoke shape is `npm run video:still -- --project projects/example/project.video.json --frame 45 --out out/smoke.png`.
5. Read the structured stdout result and treat a non-zero exit as failure. Do not parse progress from stderr as command data.
6. Keep artifacts in `out/` and report the exact command, output path, and any failure.

This Skill orchestrates documented commands only; it does not contain rendering or validation logic.
