import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

test('Container startup never invokes the demo seeder, even with a legacy AUTO_SEED setting', (): void => {
  const script: string = readFileSync('deploy/docker-entrypoint.sh', 'utf8');
  assert.doesNotMatch(script, /AUTO_SEED|seed\.ts|db:seed/);
  assert.doesNotMatch(readFileSync('render.yaml', 'utf8'), /AUTO_SEED/);
});

test('Demo seeding has no destructive reset and explicitly rejects production', (): void => {
  const seed: string = readFileSync('src/infrastructure/database/prisma/seed.ts', 'utf8');
  assert.doesNotMatch(seed, /\.delete(Many)?\s*\(|\bTRUNCATE\b/i);
  assert.match(seed, /NODE_ENV === 'production'/);
});
