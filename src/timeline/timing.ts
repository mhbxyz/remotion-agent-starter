import type {VideoProject} from './schema';

export const getDurationInFrames = (project: VideoProject): number => {
  const sceneDuration = project.scenes.reduce(
    (total, scene) => total + scene.durationInFrames,
    0,
  );
  const transitions = project.scenes.slice(0, -1).reduce((total, scene) => {
    return total + (scene.transitionOut?.durationInFrames ?? 0);
  }, 0);

  return sceneDuration - transitions;
};
