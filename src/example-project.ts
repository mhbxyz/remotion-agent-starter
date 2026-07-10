import type {VideoProject} from './timeline/schema';

export const exampleProject: VideoProject = {
  schemaVersion: 1,
  id: 'example',
  compositionId: 'Edit-Landscape',
  format: {width: 1920, height: 1080, fps: 30},
  theme: 'midnight',
  assets: [],
  audioTracks: [],
  scenes: [
    {
      id: 'intro',
      type: 'title',
      durationInFrames: 120,
      eyebrow: 'REMOTION AGENT STARTER',
      title: 'Add assets. Shape the story. Render anywhere.',
      subtitle: 'A deterministic video workspace for humans and AI agents.',
      accentColor: '#ff5c35',
      transitionOut: {type: 'slide', durationInFrames: 18},
    },
    {
      id: 'principle',
      type: 'quote',
      durationInFrames: 120,
      quote:
        'The manifest handles the edit. React handles everything exceptional.',
      attribution: 'Project principle',
      transitionOut: {type: 'fade', durationInFrames: 15},
    },
    {
      id: 'outro',
      type: 'title',
      durationInFrames: 90,
      eyebrow: 'READY TO RENDER',
      title: 'npm run dev',
      subtitle: 'Open the Studio and start creating.',
    },
  ],
};
