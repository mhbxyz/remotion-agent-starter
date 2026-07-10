import {describe, expect, it} from 'vitest';
import {projectSchema} from '../src/timeline/schema';
import {getDurationInFrames} from '../src/timeline/timing';

describe('getDurationInFrames', () => {
  it('subtracts transition overlaps between scenes', () => {
    const project = projectSchema.parse({
      schemaVersion: 1,
      id: 'timing-test',
      compositionId: 'Edit-Landscape',
      format: {width: 1920, height: 1080, fps: 30},
      scenes: [
        {
          id: 'one',
          type: 'title',
          title: 'One',
          durationInFrames: 120,
          transitionOut: {type: 'fade', durationInFrames: 15},
        },
        {
          id: 'two',
          type: 'quote',
          quote: 'Two',
          durationInFrames: 90,
          transitionOut: {type: 'slide', durationInFrames: 12},
        },
        {
          id: 'three',
          type: 'title',
          title: 'Three',
          durationInFrames: 60,
        },
      ],
    });

    expect(getDurationInFrames(project)).toBe(243);
  });

  it('does not subtract a transition on the final scene', () => {
    const project = projectSchema.parse({
      schemaVersion: 1,
      id: 'last-transition',
      compositionId: 'Edit-Landscape',
      format: {width: 1080, height: 1080, fps: 30},
      scenes: [
        {
          id: 'only',
          type: 'title',
          title: 'Only scene',
          durationInFrames: 45,
          transitionOut: {type: 'fade', durationInFrames: 10},
        },
      ],
    });

    expect(getDurationInFrames(project)).toBe(45);
  });
});
