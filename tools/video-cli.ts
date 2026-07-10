#!/usr/bin/env node
import path from 'node:path';
import {bundle} from '@remotion/bundler';
import {renderMedia, renderStill, selectComposition} from '@remotion/renderer';
import {ZodError} from 'zod';
import {getDurationInFrames} from '../src/timeline/timing';
import {
  ensureParentDirectory,
  getFlag,
  printResult,
  readProject,
  requiredFlag,
  rootDir,
  validateAssetPaths,
  type CommandResult,
} from './shared';

const args = process.argv.slice(2);
const command = args[0];

const usage = `Usage:
  npm run video:inspect -- --project <file>
  npm run video:validate -- --project <file>
  npm run video:still -- --project <file> [--frame <number>] [--out <file>]
  npm run video:render -- --project <file> [--out <file>]`;

const resolveProject = async () => {
  const projectFile = requiredFlag(args, '--project');
  const project = await readProject(projectFile);
  const diagnostics = await validateAssetPaths(project);
  if (diagnostics.length > 0) {
    throw new Error(diagnostics.join('; '));
  }
  return {project, projectFile};
};

const createBundle = async (): Promise<string> => {
  process.stderr.write('Bundling Remotion project...\n');
  return bundle({
    entryPoint: path.join(rootDir, 'src/index.ts'),
    onProgress: (progress) => {
      if (progress % 25 === 0) process.stderr.write(`Bundle: ${progress}%\n`);
    },
  });
};

const run = async (): Promise<CommandResult> => {
  if (
    !command ||
    !['inspect', 'validate', 'still', 'render'].includes(command)
  ) {
    throw new Error(usage);
  }

  const {project, projectFile} = await resolveProject();
  const metadata = {
    project: projectFile,
    compositionId: project.compositionId,
    durationInFrames: getDurationInFrames(project),
    fps: project.format.fps,
    width: project.format.width,
    height: project.format.height,
    assetCount: project.assets.length,
    sceneCount: project.scenes.length,
  };

  if (command === 'inspect' || command === 'validate') {
    return {
      protocolVersion: 1,
      ok: true,
      command,
      data: metadata,
      diagnostics: [],
    };
  }

  const serveUrl = await createBundle();
  const composition = await selectComposition({
    serveUrl,
    id: project.compositionId,
    inputProps: project,
  });

  if (command === 'still') {
    const frameValue = getFlag(args, '--frame') ?? '0';
    const frame = Number.parseInt(frameValue, 10);
    if (
      !Number.isInteger(frame) ||
      frame < 0 ||
      frame >= composition.durationInFrames
    ) {
      throw new Error(
        `--frame must be between 0 and ${composition.durationInFrames - 1}`,
      );
    }
    const output = path.resolve(
      rootDir,
      getFlag(args, '--out') ?? `out/${project.id}-${frame}.png`,
    );
    await ensureParentDirectory(output);
    await renderStill({
      composition,
      serveUrl,
      inputProps: project,
      frame,
      output,
      imageFormat: 'png',
      chromiumOptions: {enableMultiProcessOnLinux: true},
    });
    return {
      protocolVersion: 1,
      ok: true,
      command,
      data: {...metadata, frame, output},
      diagnostics: [],
    };
  }

  const output = path.resolve(
    rootDir,
    getFlag(args, '--out') ?? `out/${project.id}.mp4`,
  );
  await ensureParentDirectory(output);
  await renderMedia({
    codec: 'h264',
    pixelFormat: 'yuv420p',
    composition,
    serveUrl,
    inputProps: project,
    outputLocation: output,
    chromiumOptions: {enableMultiProcessOnLinux: true},
    onProgress: ({progress}) => {
      process.stderr.write(`Render: ${Math.round(progress * 100)}%\r`);
    },
  });
  process.stderr.write('\n');

  return {
    protocolVersion: 1,
    ok: true,
    command,
    data: {...metadata, output},
    diagnostics: [],
  };
};

try {
  printResult(await run());
} catch (error) {
  const isZodError = error instanceof ZodError;
  const message = error instanceof Error ? error.message : String(error);
  const instancePath = isZodError
    ? `/${error.issues[0]?.path.map(String).join('/') ?? ''}`
    : undefined;
  printResult({
    protocolVersion: 1,
    ok: false,
    command: command ?? 'unknown',
    error: {
      code: isZodError ? 'INVALID_MANIFEST' : 'COMMAND_FAILED',
      message,
      ...(instancePath ? {instancePath} : {}),
    },
    diagnostics: [],
  });
  process.exitCode = 1;
}
