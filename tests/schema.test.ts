import {describe, expect, it} from 'vitest';
import {projectSchema} from '../src/timeline/schema';

const validProject = {
  schemaVersion: 1,
  id: 'test-project',
  compositionId: 'Edit-Landscape',
  format: {width: 1920, height: 1080, fps: 30},
  assets: [
    {
      id: 'hero-image',
      type: 'image',
      src: 'media/hero.png',
    },
  ],
  scenes: [
    {
      id: 'intro',
      type: 'media',
      durationInFrames: 90,
      assetId: 'hero-image',
    },
  ],
} as const;

describe('projectSchema', () => {
  it('parses a valid project and applies defaults', () => {
    const project = projectSchema.parse(validProject);

    expect(project.theme).toBe('midnight');
    expect(project.scenes[0]).toMatchObject({
      fit: 'cover',
      trimBefore: 0,
      muted: false,
    });
  });

  it('rejects duplicate scene ids', () => {
    const result = projectSchema.safeParse({
      ...validProject,
      scenes: [validProject.scenes[0], {...validProject.scenes[0]}],
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues).toContainEqual(
        expect.objectContaining({
          message: 'Duplicate scene id: intro',
          path: ['scenes', 1, 'id'],
        }),
      );
    }
  });

  it('rejects media scenes that reference an unknown asset', () => {
    const result = projectSchema.safeParse({
      ...validProject,
      scenes: [{...validProject.scenes[0], assetId: 'missing'}],
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues).toContainEqual(
        expect.objectContaining({
          message: 'Unknown asset: missing',
          path: ['scenes', 0, 'assetId'],
        }),
      );
    }
  });

  it('rejects unknown fields', () => {
    expect(
      projectSchema.safeParse({...validProject, unexpected: true}).success,
    ).toBe(false);
  });

  it('rejects duplicate asset ids', () => {
    const result = projectSchema.safeParse({
      ...validProject,
      assets: [validProject.assets[0], {...validProject.assets[0]}],
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues).toContainEqual(
        expect.objectContaining({
          message: 'Duplicate asset id: hero-image',
          path: ['assets', 1, 'id'],
        }),
      );
    }
  });

  it('requires audio tracks to reference audio assets', () => {
    const result = projectSchema.safeParse({
      ...validProject,
      audioTracks: [{assetId: 'hero-image'}],
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues).toContainEqual(
        expect.objectContaining({
          message: 'Audio track must reference an audio asset: hero-image',
          path: ['audioTracks', 0, 'assetId'],
        }),
      );
    }
  });
});
