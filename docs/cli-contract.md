# CLI Contract

The CLI under `tools/` is the stable automation boundary for humans, agents, and CI. Successful commands exit with code 0; failures emit a structured error and exit non-zero. JSON results go to stdout and progress goes to stderr.

## Declared Commands

| npm command                        | Declared target                                 |
| ---------------------------------- | ----------------------------------------------- |
| `npm run setup`                    | `tsx tools/setup.ts`                            |
| `npm run fixtures:generate`        | `tsx tools/generate-fixtures.ts`                |
| `npm run schemas:generate`         | `tsx tools/generate-schemas.ts`                 |
| `npm run schemas:check`            | `tsx tools/generate-schemas.ts --check`         |
| `npm run video -- <args>`          | `tsx tools/video-cli.ts <args>`                 |
| `npm run video:inspect -- <args>`  | `tsx tools/video-cli.ts inspect <args>`         |
| `npm run video:validate -- <args>` | `tsx tools/video-cli.ts validate <args>`        |
| `npm run video:still -- <args>`    | `tsx tools/video-cli.ts still <args>`           |
| `npm run video:render -- <args>`   | `tsx tools/video-cli.ts render <args>`          |
| `npm run media:ingest -- <args>`   | `tsx tools/ingest-media.ts <args>`              |
| `npm run media:probe -- <args>`    | `tsx tools/ingest-media.ts --probe-only <args>` |

Always include `--` before arguments passed through an npm script.

## Video Commands

```sh
npm run video:inspect -- --project projects/example/project.video.json
npm run video:validate -- --project projects/example/project.video.json
npm run video:still -- --project projects/example/project.video.json --frame 45 --out out/smoke.png
npm run video:render -- --project projects/example/project.video.json --out out/example.mp4
```

`--project` is required. A still defaults to frame 0 and `out/<project-id>-<frame>.png`. A video defaults to `out/<project-id>.mp4`. Still frames must fall inside the resolved composition duration.

Results conform to `schemas/command-result.schema.json`. Errors use `INVALID_MANIFEST` for Zod failures and `COMMAND_FAILED` for runtime, asset, bundle, or render failures.

## Manifest Contract

The stable data contract lives in `src/timeline/schema.ts`. It accepts strict `schemaVersion: 1` project objects and an optional `$schema` editor hint. See `editing-guide.md` for field constraints.

## Environment And Outputs

Output paths are explicit CLI arguments or deterministic defaults under `out/`. Never use a `REMOTION_*` variable for secrets because such values are exposed to browser code.

The repository conventions are `generated/` for generated metadata/schema artifacts, `public/media/` for renderable assets, and `out/` for stills and video. All three directories are ignored except for `.gitkeep` files.

Before bundling, all asset paths are checked for traversal and existence under `public/`. Rendering never downloads or rewrites source assets implicitly.
