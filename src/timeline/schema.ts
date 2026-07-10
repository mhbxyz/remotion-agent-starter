import {z} from 'zod';

export const formatSchema = z
  .object({
    width: z.number().int().min(240).max(7680).default(1920),
    height: z.number().int().min(240).max(7680).default(1080),
    fps: z.number().int().min(1).max(120).default(30),
  })
  .strict();

export const assetSchema = z
  .object({
    id: z.string().regex(/^[a-zA-Z0-9-]+$/),
    type: z.enum(['video', 'audio', 'image']),
    src: z.string().min(1),
    sha256: z
      .string()
      .regex(/^[a-f0-9]{64}$/)
      .optional(),
  })
  .strict();

export const captionSchema = z
  .object({
    text: z.string().min(1).max(500),
    startFrame: z.number().int().nonnegative(),
    endFrame: z.number().int().positive(),
  })
  .strict()
  .refine((caption) => caption.endFrame > caption.startFrame, {
    message: 'endFrame must be greater than startFrame',
    path: ['endFrame'],
  });

export const audioTrackSchema = z
  .object({
    assetId: z.string(),
    startAt: z.number().int().nonnegative().default(0),
    trimBefore: z.number().int().nonnegative().default(0),
    volume: z.number().min(0).max(1).default(1),
    durationInFrames: z.number().int().positive().optional(),
  })
  .strict();

const transitionSchema = z
  .object({
    type: z.enum(['fade', 'slide']),
    durationInFrames: z.number().int().positive().max(120),
  })
  .strict();

const sceneBase = {
  id: z.string().regex(/^[a-zA-Z0-9-]+$/),
  durationInFrames: z.number().int().positive().max(216000),
  transitionOut: transitionSchema.optional(),
};

export const titleSceneSchema = z
  .object({
    ...sceneBase,
    type: z.literal('title'),
    eyebrow: z.string().max(100).optional(),
    title: z.string().min(1).max(240),
    subtitle: z.string().max(500).optional(),
    accentColor: z
      .string()
      .regex(/^#[0-9a-fA-F]{6}$/)
      .optional(),
  })
  .strict();

export const quoteSceneSchema = z
  .object({
    ...sceneBase,
    type: z.literal('quote'),
    quote: z.string().min(1).max(600),
    attribution: z.string().max(160).optional(),
  })
  .strict();

export const mediaSceneSchema = z
  .object({
    ...sceneBase,
    type: z.literal('media'),
    assetId: z.string(),
    fit: z.enum(['cover', 'contain']).default('cover'),
    trimBefore: z.number().int().nonnegative().default(0),
    muted: z.boolean().default(false),
    title: z.string().max(240).optional(),
    captions: z.array(captionSchema).default([]),
  })
  .strict();

export const sceneSchema = z.discriminatedUnion('type', [
  titleSceneSchema,
  quoteSceneSchema,
  mediaSceneSchema,
]);

export const projectSchema = z
  .object({
    $schema: z.string().optional(),
    schemaVersion: z.literal(1),
    id: z.string().regex(/^[a-zA-Z0-9-]+$/),
    compositionId: z.enum(['Edit-Landscape', 'Edit-Portrait', 'Edit-Square']),
    format: formatSchema,
    theme: z.enum(['midnight', 'paper']).default('midnight'),
    assets: z.array(assetSchema).default([]),
    audioTracks: z.array(audioTrackSchema).default([]),
    scenes: z.array(sceneSchema).min(1),
  })
  .strict()
  .superRefine((project, context) => {
    const assetIds = new Set(project.assets.map((asset) => asset.id));
    const seenAssetIds = new Set<string>();
    const sceneIds = new Set<string>();

    for (const [index, asset] of project.assets.entries()) {
      if (seenAssetIds.has(asset.id)) {
        context.addIssue({
          code: 'custom',
          message: `Duplicate asset id: ${asset.id}`,
          path: ['assets', index, 'id'],
        });
      }
      seenAssetIds.add(asset.id);
    }

    for (const [index, scene] of project.scenes.entries()) {
      if (sceneIds.has(scene.id)) {
        context.addIssue({
          code: 'custom',
          message: `Duplicate scene id: ${scene.id}`,
          path: ['scenes', index, 'id'],
        });
      }
      sceneIds.add(scene.id);

      if (scene.type === 'media' && !assetIds.has(scene.assetId)) {
        context.addIssue({
          code: 'custom',
          message: `Unknown asset: ${scene.assetId}`,
          path: ['scenes', index, 'assetId'],
        });
      }

      if (scene.type === 'media') {
        const asset = project.assets.find(
          (candidate) => candidate.id === scene.assetId,
        );
        if (asset?.type === 'audio') {
          context.addIssue({
            code: 'custom',
            message: `Media scene asset must be video or image: ${scene.assetId}`,
            path: ['scenes', index, 'assetId'],
          });
        }
      }
    }

    for (const [index, track] of project.audioTracks.entries()) {
      const asset = project.assets.find(
        (candidate) => candidate.id === track.assetId,
      );
      if (!asset) {
        context.addIssue({
          code: 'custom',
          message: `Unknown audio asset: ${track.assetId}`,
          path: ['audioTracks', index, 'assetId'],
        });
      } else if (asset.type !== 'audio') {
        context.addIssue({
          code: 'custom',
          message: `Audio track must reference an audio asset: ${track.assetId}`,
          path: ['audioTracks', index, 'assetId'],
        });
      }
    }
  });

export type VideoProject = z.infer<typeof projectSchema>;
export type Scene = z.infer<typeof sceneSchema>;
export type Asset = z.infer<typeof assetSchema>;
