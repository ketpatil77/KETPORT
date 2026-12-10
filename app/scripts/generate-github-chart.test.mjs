import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { refreshChart } from './generate-github-chart.mjs';

test('invalid or timed-out responses leave the bundled chart untouched', async (t) => {
  const dir = await mkdtemp(join(tmpdir(), 'contribution-chart-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const target = join(dir, 'chart.svg');
  const bundled = '<svg><rect data-score="0"/></svg>';
  await writeFile(target, bundled);

  assert.equal(await refreshChart({
    target,
    fetchChart: async () => new Response('<html>Temporarily unavailable</html>'),
  }), false);
  assert.equal(await readFile(target, 'utf8'), bundled);

  const signal = AbortSignal.abort();
  assert.equal(await refreshChart({
    target,
    signal,
    fetchChart: async (_, options) => options.signal.throwIfAborted(),
  }), false);
  assert.equal(await readFile(target, 'utf8'), bundled);
});

test('a valid chart still replaces the bundled copy and uses the dark palette', async (t) => {
  const dir = await mkdtemp(join(tmpdir(), 'contribution-chart-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const target = join(dir, 'chart.svg');
  assert.equal(await refreshChart({
    target,
    fetchChart: async () => new Response('<svg><rect data-score="4"/></svg>'),
  }), true);
  assert.match(await readFile(target, 'utf8'), /fill:#39d353/);
});
