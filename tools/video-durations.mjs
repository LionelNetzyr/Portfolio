/**
 * Cache mp4 durations for the video sitemap (<video:duration> is required and
 * ffprobe on 185 files is far too slow to run on every build). Re-run only when
 * a video file is replaced.
 *
 * Usage: node scripts/video-durations.mjs [--force]
 */
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import fs from 'node:fs/promises';
import path from 'node:path';
import { loadSeed } from './load-seed.mjs';

const run = promisify(execFile);
const root = path.resolve(import.meta.dirname, '..');
const OUT = path.join(root, 'src/data/video-durations.json');
const force = process.argv.includes('--force');

async function pool(items, limit, worker) {
  const queue = [...items.entries()];
  await Promise.all(
    Array.from({ length: Math.min(limit, queue.length) }, async () => {
      while (queue.length) {
        const [i, item] = queue.shift();
        await worker(item, i);
      }
    }),
  );
}

async function main() {
  const { projects } = await loadSeed(root);
  let cache = {};
  if (!force) cache = JSON.parse(await fs.readFile(OUT, 'utf8').catch(() => '{}'));

  const jobs = [];
  for (const project of projects) {
    for (const work of project.works) {
      if (!work.src || !work.src.endsWith('.mp4')) continue;
      jobs.push({ key: `${project.id}/${work.id}`, src: work.src });
    }
  }

  let probed = 0;
  let missing = 0;
  await pool(jobs, 6, async (job) => {
    if (cache[job.key]?.seconds) return;
    const file = path.join(root, 'public', job.src.replace(/^\//, ''));
    try {
      const { stdout } = await run('ffprobe', [
        '-v',
        'error',
        '-show_entries',
        'format=duration',
        '-of',
        'default=noprint_wrappers=1:nokey=1',
        file,
      ]);
      const seconds = Math.round(Number.parseFloat(stdout.trim()));
      if (Number.isFinite(seconds) && seconds > 0) {
        cache[job.key] = { src: job.src, seconds };
        probed++;
      }
    } catch {
      missing++;
    }
  });

  await fs.mkdir(path.dirname(OUT), { recursive: true });
  await fs.writeFile(OUT, `${JSON.stringify(cache, null, 2)}\n`);
  console.log(`durasi: ${Object.keys(cache).length} video | ${probed} baru di-probe | ${missing} gagal`);
}

main().catch((e) => {
  console.error('durasi gagal:', e.message);
  process.exit(1);
});
