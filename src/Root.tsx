import {Composition, Folder} from 'remotion';
import {EditComposition} from './compositions/Edit/Composition';
import {calculateEditMetadata} from './compositions/Edit/metadata';
import {exampleProject} from './example-project';
import {projectSchema} from './timeline/schema';
import {getDurationInFrames} from './timeline/timing';

const presets = [
  {id: 'Edit-Landscape', width: 1920, height: 1080},
  {id: 'Edit-Portrait', width: 1080, height: 1920},
  {id: 'Edit-Square', width: 1080, height: 1080},
] as const;

export const Root = () => {
  return (
    <Folder name="Starter">
      {presets.map((preset) => {
        const project = {
          ...exampleProject,
          compositionId: preset.id,
          format: {
            ...exampleProject.format,
            width: preset.width,
            height: preset.height,
          },
        };

        return (
          <Composition
            key={preset.id}
            id={preset.id}
            component={EditComposition}
            schema={projectSchema}
            defaultProps={project}
            calculateMetadata={calculateEditMetadata}
            durationInFrames={getDurationInFrames(project)}
            fps={project.format.fps}
            width={preset.width}
            height={preset.height}
          />
        );
      })}
    </Folder>
  );
};
