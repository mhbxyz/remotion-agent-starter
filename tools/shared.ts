import {createHash} from 'node:crypto';
import {access, mkdir, readFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {projectSchema, type VideoProject} from '../src/timeline/schema';

export const rootDir = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '..',
);

export type CommandResult = {
  protocolVersion: 1;
  ok: boolean;
  command: string;
  data?: unknown;
  error?: {code: string; message: string; instancePath?: string};
  diagnostics: string[];
};

export const readProject = async (
  projectPath: string,
): Promise<VideoProject> => {
  const absolutePath = path.resolve(rootDir, projectPath);
  const contents = await readFile(absolutePath, 'utf8');
  return projectSchema.parse(JSON.parse(contents));
};

export const validateAssetPaths = async (
  project: VideoProject,
): Promise<string[]> => {
  const diagnostics: string[] = [];

  for (const asset of project.assets) {
    if (path.isAbsolute(asset.src) || asset.src.split(/[\\/]/).includes('..')) {
      throw new Error(
        `Asset '${asset.id}' must use a path relative to public/`,
      );
    }

    const absolutePath = path.resolve(rootDir, 'public', asset.src);
    try {
      await access(absolutePath);
      if (asset.sha256) {
        const digest = createHash('sha256')
          .update(await readFile(absolutePath))
          .digest('hex');
        if (digest !== asset.sha256) {
          diagnostics.push(`Checksum mismatch for asset '${asset.id}'`);
        }
      }
    } catch {
      diagnostics.push(`Missing asset '${asset.id}': public/${asset.src}`);
    }
  }

  return diagnostics;
};

export const ensureParentDirectory = async (
  filePath: string,
): Promise<void> => {
  await mkdir(path.dirname(filePath), {recursive: true});
};

export const getFlag = (args: string[], name: string): string | undefined => {
  const index = args.indexOf(name);
  return index === -1 ? undefined : args[index + 1];
};

export const requiredFlag = (args: string[], name: string): string => {
  const value = getFlag(args, name);
  if (!value || value.startsWith('--')) {
    throw new Error(`Missing required flag: ${name}`);
  }
  return value;
};

export const printResult = (result: CommandResult): void => {
  process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
};
