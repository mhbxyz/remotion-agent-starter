import {TransitionSeries, linearTiming} from '@remotion/transitions';
import {fade} from '@remotion/transitions/fade';
import {slide} from '@remotion/transitions/slide';
import {Audio} from '@remotion/media';
import {Sequence, staticFile} from 'remotion';
import {MediaScene} from '../../scenes/MediaScene';
import {QuoteScene} from '../../scenes/QuoteScene';
import {TitleScene} from '../../scenes/TitleScene';
import type {Scene, VideoProject} from '../../timeline/schema';

const SceneComponent = ({
  scene,
  project,
}: {
  scene: Scene;
  project: VideoProject;
}) => {
  if (scene.type === 'title') {
    return <TitleScene {...scene} theme={project.theme} />;
  }

  if (scene.type === 'quote') {
    return <QuoteScene {...scene} theme={project.theme} />;
  }

  const asset = project.assets.find(
    (candidate) => candidate.id === scene.assetId,
  );
  if (!asset) {
    throw new Error(`Asset not found: ${scene.assetId}`);
  }

  return <MediaScene {...scene} asset={asset} />;
};

export const EditComposition = (project: VideoProject) => {
  return (
    <>
      <TransitionSeries>
        {project.scenes.flatMap((scene, index) => {
          const elements = [
            <TransitionSeries.Sequence
              key={scene.id}
              durationInFrames={scene.durationInFrames}
              name={scene.id}
            >
              <SceneComponent project={project} scene={scene} />
            </TransitionSeries.Sequence>,
          ];

          if (scene.transitionOut && index < project.scenes.length - 1) {
            elements.push(
              <TransitionSeries.Transition
                key={`${scene.id}-transition`}
                timing={linearTiming({
                  durationInFrames: scene.transitionOut.durationInFrames,
                })}
                presentation={
                  scene.transitionOut.type === 'fade' ? fade() : slide()
                }
              />,
            );
          }

          return elements;
        })}
      </TransitionSeries>
      {project.audioTracks.map((track) => {
        const asset = project.assets.find(
          (candidate) => candidate.id === track.assetId,
        );
        if (!asset) return null;
        return (
          <Sequence
            key={`${track.assetId}-${track.startAt}`}
            from={track.startAt}
            {...(track.durationInFrames
              ? {durationInFrames: track.durationInFrames}
              : {})}
            name={`Audio: ${track.assetId}`}
          >
            <Audio
              src={staticFile(asset.src)}
              trimBefore={track.trimBefore}
              volume={() => track.volume}
            />
          </Sequence>
        );
      })}
    </>
  );
};
