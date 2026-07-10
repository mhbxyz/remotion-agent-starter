import {mkdir, readFile, writeFile} from 'node:fs/promises';
import path from 'node:path';
import {format, resolveConfig} from 'prettier';
import {z} from 'zod';
import {projectSchema} from '../src/timeline/schema';
import {rootDir} from './shared';

const commandResultSchema = z
  .object({
    protocolVersion: z.literal(1),
    ok: z.boolean(),
    command: z.string(),
    data: z.unknown().optional(),
    error: z
      .object({
        code: z.string(),
        message: z.string(),
        instancePath: z.string().optional(),
      })
      .strict()
      .optional(),
    diagnostics: z.array(z.string()),
  })
  .strict();

const outputs = [
  [
    'video-project.schema.json',
    z.toJSONSchema(projectSchema, {target: 'draft-2020-12'}),
  ],
  [
    'command-result.schema.json',
    z.toJSONSchema(commandResultSchema, {target: 'draft-2020-12'}),
  ],
] as const;

const check = process.argv.includes('--check');
const schemaDir = path.join(rootDir, 'schemas');
const prettierConfig = await resolveConfig(path.join(rootDir, 'package.json'));
await mkdir(schemaDir, {recursive: true});

for (const [filename, schema] of outputs) {
  const outputPath = path.join(schemaDir, filename);
  const contents = await format(JSON.stringify({...schema, $id: filename}), {
    ...prettierConfig,
    parser: 'json',
  });

  if (check) {
    const existing = await readFile(outputPath, 'utf8').catch(() => '');
    if (existing !== contents) {
      throw new Error(`${filename} is stale. Run npm run schemas:generate.`);
    }
  } else {
    await writeFile(outputPath, contents);
    process.stdout.write(`Generated schemas/${filename}\n`);
  }
}
