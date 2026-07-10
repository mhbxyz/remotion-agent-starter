# Media Pipeline

## Directory Model

```text
media/originals/  -> source masters, ignored and immutable
public/media/     -> render-ready derivatives, ignored and browser-readable
generated/        -> probe results, schemas, or other generated metadata
projects/         -> tracked edit manifests and asset references
out/              -> ignored stills and final renders
```

The current renderer calls `staticFile(asset.src)`, so manifest paths must be relative to `public/`. For `public/media/interview.mp4`, use `"src": "media/interview.mp4"`.

## Ingestion Procedure

1. Verify that the source may legally be used and record its origin, owner, license, attribution, and restrictions.
2. Place or link the untouched source under `media/originals/`. Never overwrite it during transcoding.
3. Probe the source with `npm run media:probe -- media/originals/clip.mov`.
4. Ingest it with `npm run media:ingest -- media/originals/clip.mov --id interview-a`. The command copies it to a content-addressed path under `public/media/` and writes the full probe report under `generated/metadata/`.
5. Calculate a SHA-256 digest when reproducibility matters and store its 64-character lowercase hex value in the asset record.
6. Add a unique asset ID and public-relative path to the manifest.
7. Validate, inspect a still, and only then render the full timeline.

Ingestion validates readability and records metadata but does not silently transcode. Normalize incompatible, HDR, or variable-frame-rate inputs explicitly before ingestion.

## Runtime Behavior

- `video`: rendered with `@remotion/media`'s `Video`; `trimBefore` is in frames and `muted` controls audio.
- `image`: rendered with Remotion's `<Img>` component.
- `audio`: rendered through project-level `audioTracks` with start, trim, duration, and volume controls.
- `fit: "cover"`: fills the frame and may crop.
- `fit: "contain"`: preserves the full image and may letterbox.

Media-scene backgrounds are black. An optional title appears over a dark panel in the safe area.

## Reproducibility And Storage

Keep the lockfile pinned, avoid remote runtime URLs, and prefer content hashes over filenames as integrity evidence. The repository configures Git LFS for common video and audio extensions, but media directories are ignored by default. If a project chooses to commit media, confirm both Git LFS setup and redistribution rights first.

Do not commit private footage, credentials, temporary transcodes, or final outputs by default.
