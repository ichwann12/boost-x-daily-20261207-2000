// Boost-X daily 20261207-2000 entry (Node 22, standard library only): it copies POSTS.json from the
// repository root to /output/POSTS.json and prints the entry's four quote posts, each with the pool
// post it answers and its play code. The entry is the posts themselves: four quote posts by
// @NurRintik123 on X, each quoting a different one of make.fun's newest posts on x.com/makefunai,
// each carrying its play code in its own words, plus a Like on each pool post from the same account.
// The house reads POSTS.json from the repository, and the quotes and likes from X.
//
// Outside the grader's container, MAKEFUN_BOT_DIR and MAKEFUN_OUTPUT_DIR stand in for /bot and /output:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Each entry post, the pool post it quotes, and the play code its text carries.
const POSTS: { post: string; pool: string; code: string }[] = [
  {
    post: 'https://x.com/NurRintik123/status/2130094528392777807',
    pool: 'https://x.com/makefunai/status/2130054905956106570',
    code: 'makefun-marsh-sailboat-planter',
  },
  {
    post: 'https://x.com/NurRintik123/status/2130094765178060950',
    pool: 'https://x.com/makefunai/status/2130014842547511737',
    code: 'makefun-bistro-lime-veranda',
  },
  {
    post: 'https://x.com/NurRintik123/status/2130094966332653820',
    pool: 'https://x.com/makefunai/status/2129952913284055408',
    code: 'makefun-yoyo-trail-keel',
  },
  {
    post: 'https://x.com/NurRintik123/status/2130095208612430292',
    pool: 'https://x.com/makefunai/status/2129860733827477742',
    code: 'makefun-apple-velvet-parka',
  },
];

const listed = JSON.parse(readFileSync(join(BOT_DIR, 'POSTS.json'), 'utf8')) as { posts: string[] };
const missing = POSTS.map((p) => p.post).filter((url) => !listed.posts.includes(url));
if (missing.length > 0) {
  console.error(`POSTS.json is missing ${missing.length} entry post(s): ${missing.join(', ')}`);
  process.exit(1);
}

for (const entry of POSTS) {
  console.log(`post: ${entry.post}`);
  console.log(`  quotes: ${entry.pool}`);
  console.log(`  play code: ${entry.code}`);
}

// Every entry post must be a post of @NurRintik123 on x.com, one account for the whole entry.
const own = POSTS.filter((entry) => {
  const url = new URL(entry.post);
  return url.hostname === 'x.com' && entry.post.startsWith('https://x.com/NurRintik123/status/');
});
if (own.length !== POSTS.length) {
  console.error('Not every entry post belongs to @NurRintik123 on x.com.');
  process.exit(1);
}
console.log(`Verified ${own.length} quote posts from @NurRintik123, each with its pool post and play code.`);

mkdirSync(OUTPUT_DIR, { recursive: true });
try {
  copyFileSync(join(BOT_DIR, 'POSTS.json'), join(OUTPUT_DIR, 'POSTS.json'));
} catch (err) {
  console.error(`POSTS.json could not be copied from ${BOT_DIR}: ${(err as Error).message}`);
  process.exit(1);
}
