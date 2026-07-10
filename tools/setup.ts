import {spawnSync} from 'node:child_process';

const required = ['ffmpeg', 'ffprobe'];
for (const command of required) {
  const result = spawnSync(command, ['-version'], {stdio: 'ignore'});
  if (result.error || result.status !== 0) {
    throw new Error(`${command} is required but was not found in PATH`);
  }
}

for (const [script, args] of [
  ['tools/generate-schemas.ts', []],
  ['tools/generate-fixtures.ts', []],
] as const) {
  const result = spawnSync(
    process.execPath,
    ['--import', 'tsx', script, ...args],
    {stdio: 'inherit'},
  );
  if (result.error || result.status !== 0) throw new Error(`${script} failed`);
}

process.stdout.write(
  'Setup complete. Run npm run dev to open Remotion Studio.\n',
);
