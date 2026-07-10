#!/usr/bin/env node
import {createHash} from 'node:crypto';
import {copyFile, mkdir, readFile, writeFile} from 'node:fs/promises';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {getFlag, printResult, rootDir} from './shared';

const args = process.argv.slice(2);
const probeOnly = args.includes('--probe-only');
const sourceArg = args.find(
  (argument) =>
    !argument.startsWith('--') && argument !== getFlag(args, '--id'),
);

try {
  if (!sourceArg)
    throw new Error('Usage: npm run media:ingest -- <file> [--id <asset-id>]');
  const source = path.resolve(process.cwd(), sourceArg);
  const bytes = await readFile(source);
  const sha256 = createHash('sha256').update(bytes).digest('hex');
  const probe = spawnSync(
    'ffprobe',
    [
      '-v',
      'error',
      '-show_error',
      '-show_format',
      '-show_streams',
      '-of',
      'json',
      source,
    ],
    {encoding: 'utf8'},
  );
  if (probe.error || probe.status !== 0) {
    throw new Error(probe.stderr || probe.error?.message || 'ffprobe failed');
  }

  const metadata = JSON.parse(probe.stdout) as {
    streams?: Array<{codec_type?: string}>;
    format?: {duration?: string; format_name?: string};
  };
  if (!probeOnly) {
    const decode = spawnSync(
      'ffmpeg',
      [
        '-v',
        'error',
        '-xerror',
        '-i',
        source,
        '-map',
        '0:v?',
        '-map',
        '0:a?',
        '-f',
        'null',
        '-',
      ],
      {encoding: 'utf8'},
    );
    if (decode.error || decode.status !== 0) {
      throw new Error(
        decode.stderr || decode.error?.message || 'Media decode failed',
      );
    }
  }
  const streamTypes = new Set(
    metadata.streams?.map((stream) => stream.codec_type),
  );
  const type = streamTypes.has('video')
    ? 'video'
    : streamTypes.has('audio')
      ? 'audio'
      : 'image';
  const extension = path.extname(source).toLowerCase();
  const id = getFlag(args, '--id') ?? `${type}-${sha256.slice(0, 10)}`;
  if (!/^[a-zA-Z0-9-]+$/.test(id))
    throw new Error('--id may only contain letters, numbers and dashes');

  const metadataDir = path.join(rootDir, 'generated', 'metadata');
  await mkdir(metadataDir, {recursive: true});
  await writeFile(
    path.join(metadataDir, `${sha256}.json`),
    `${JSON.stringify({sha256, source: path.basename(source), probe: metadata}, null, 2)}\n`,
  );

  let src: string | undefined;
  if (!probeOnly) {
    const filename = `${sha256.slice(0, 16)}${extension}`;
    const destination = path.join(rootDir, 'public', 'media', filename);
    await mkdir(path.dirname(destination), {recursive: true});
    await copyFile(source, destination);
    src = `media/${filename}`;
  }

  printResult({
    protocolVersion: 1,
    ok: true,
    command: probeOnly ? 'probe' : 'ingest',
    data: {
      id,
      type,
      ...(src ? {src} : {}),
      sha256,
      durationSeconds: metadata.format?.duration
        ? Number(metadata.format.duration)
        : null,
      format: metadata.format?.format_name ?? null,
    },
    diagnostics: [],
  });
} catch (error) {
  printResult({
    protocolVersion: 1,
    ok: false,
    command: probeOnly ? 'probe' : 'ingest',
    error: {
      code: 'INGEST_FAILED',
      message: error instanceof Error ? error.message : String(error),
    },
    diagnostics: [],
  });
  process.exitCode = 1;
}
