/**
 * Build video-sitemap thumbnails.
 *
 * Google rejects <video:thumbnail_loc> that is not .jpg/.png, so every local
 * .webp poster is transcoded to .jpg. Works that ship no poster at all get a
 * frame pulled out of their own mp4. Output manifest is committed so the
 * sitemap generator never has to touch ffmpeg again.
 *
 * Usage: node scripts/thumbnails.mjs
 */
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import fs from 'node:fs/promises';
import path from 'node:path';
import { loadSeed } from './load-seed.mjs';

const run = promisify(execFile);
const root = path.resolve(import.meta.dirname, '..');
const OUT_DIR = path.join(root, 'public/thumbs-jpg');
const POSTER_DIR = path.join(OUT_DIR, 'posters');
const MANIFEST = path.join(root, 'src/data/thumb-manifest.json');

const exists = async (p) => !!(await fs.stat(p).catch(() => null));

async function pool(items, limit, worker) {
  const queue = [...items.entries()];
  const runners = Array.from({ length: Math.min(limit, queue.length) }, async () => {
    while (queue.length) {
      const [i, item] = queue.shift();
      await worker(item, i);
    }
  });
  await Promise.all(runners);
}

function ffmpeg(args) {
  return run('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...args], { maxBuffer: 1 << 26 });
}

/** ffmpeg will not create missing output folders, so every target dir must exist. */
async function writeVia(to, args) {
  await fs.mkdir(path.dirname(to), { recursive: true });
  return ffmpeg([...args, to]);
}

async function main() {
  const { projects } = await loadSeed(root);
  await fs.mkdir(POSTER_DIR, { recursive: true });

  const jobs = [];
  for (const project of projects) {
    for (const work of project.works) {
      jobs.push({ key: `${project.id}/${work.id}`, projectId: project.id, workId: work.id, thumb: work.thumb, src: work.src });
    }
  }

  const manifest = {};
  const errors = [];
  let converted = 0;
  let posters = 0;
  let failed = 0;

  const note = (job, err) => {
    if (errors.length < 5) errors.push(`${job.key}: ${String(err.message).split('\n')[0]}`);
  };

  await pool(jobs, 4, async (job) => {
    if (job.thumb) {
      const from = path.join(root, 'public', job.thumb.replace(/^\//, ''));
      if (await exists(from)) {
        const rel = path.posix.join(
          'thumbs-jpg',
          job.thumb.replace(/^\//, '').replace(/\.webp$/i, '.jpg'),
        );
        const to = path.join(root, 'public', rel);
        if (!(await exists(to))) {
          try {
            await writeVia(to, ['-i', from, '-q:v', '4']);
            converted++;
          } catch (e) {
            failed++;
            note(job, e);
          }
        }
        if (await exists(to)) {
          manifest[job.key] = rel;
          return;
        }
      }
    }

    // No usable poster: grab a representative frame from the video itself.
    if (job.src && job.src.endsWith('.mp4')) {
      const video = path.join(root, 'public', job.src.replace(/^\//, ''));
      if (!(await exists(video))) return;
      const rel = path.posix.join('thumbs-jpg/posters', `${job.projectId}__${job.workId}.jpg`);
      const to = path.join(root, 'public', rel);
      if (!(await exists(to))) {
        // 1s in skips fade-ins/black first frames on short social cuts.
        try {
          await writeVia(to, ['-ss', '1', '-i', video, '-frames:v', '1', '-q:v', '4']);
          posters++;
        } catch (e) {
          failed++;
          note(job, e);
        }
      }
      if (await exists(to)) manifest[job.key] = rel;
    }
  });

  await fs.mkdir(path.dirname(MANIFEST), { recursive: true });
  await fs.writeFile(MANIFEST, `${JSON.stringify(manifest, null, 2)}\n`);

  console.log(
    `thumbs: ${Object.keys(manifest).length} work tercakup | ${converted} .webp→.jpg | ${posters} poster dari video | ${failed} gagal`,
  );
  for (const e of errors) console.error('  !', e);
}

main().catch((e) => {
  console.error('thumbnails gagal:', e.message);
  process.exit(1);
});
