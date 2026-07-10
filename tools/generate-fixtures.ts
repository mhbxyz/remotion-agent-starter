import {access, mkdir} from 'node:fs/promises';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {rootDir} from './shared';

const output = path.join(rootDir, 'public', 'media', 'example.mp4');
await mkdir(path.dirname(output), {recursive: true});

try {
  await access(output);
  process.stdout.write('Fixture already exists: public/media/example.mp4\n');
} catch {
  const result = spawnSync(
    'ffmpeg',
    [
      '-hide_banner',
      '-loglevel',
      'error',
      '-f',
      'lavfi',
      '-i',
      'testsrc2=size=1280x720:rate=30:duration=2',
      '-f',
      'lavfi',
      '-i',
      'sine=frequency=440:sample_rate=48000:duration=2',
      '-c:v',
      'libx264',
      '-pix_fmt',
      'yuv420p',
      '-c:a',
      'aac',
      '-shortest',
      '-y',
      output,
    ],
    {stdio: 'inherit'},
  );
  if (result.error || result.status !== 0)
    throw new Error(result.error?.message ?? 'ffmpeg failed');
  process.stdout.write('Generated public/media/example.mp4\n');
}
