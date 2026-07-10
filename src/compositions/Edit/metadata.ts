import type {CalculateMetadataFunction} from 'remotion';
import type {VideoProject} from '../../timeline/schema';
import {projectSchema} from '../../timeline/schema';
import {getDurationInFrames} from '../../timeline/timing';

export const calculateEditMetadata: CalculateMetadataFunction<
  VideoProject
> = async ({props}) => {
  const project = projectSchema.parse(props);

  return {
    durationInFrames: getDurationInFrames(project),
    fps: project.format.fps,
    width: project.format.width,
    height: project.format.height,
    props: project,
    defaultOutName: `${project.id}.mp4`,
  };
};
