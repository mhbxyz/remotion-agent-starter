---
name: ingest-media
description: Use when adding, probing, hashing, or preparing video, image, or audio assets for a Remotion project manifest.
license: MIT
---

# Ingest Media

1. Read `AGENTS.md`, `docs/media-pipeline.md`, and `docs/licensing.md`.
2. Confirm rights, attribution, privacy, and source provenance before processing media.
3. Preserve originals under `media/originals/`; place browser-ready derivatives under `public/media/`.
4. Use public-relative manifest paths such as `media/clip.mp4` and unique asset IDs. Record a lowercase SHA-256 digest when available.
5. Use `npm run media:probe -- <args>` and `npm run media:ingest -- <args>` only after verifying `tools/ingest-media.ts` and its accepted flags.
6. Report missing tooling instead of implementing ingestion or probing logic in this Skill.
7. Validate the asset reference and inspect a media-scene still before rendering the full edit.

Remember that the current renderer handles video and image assets, not audio-only assets.
