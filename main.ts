// main.ts — copies POSTS.json from the repository root to the output
// directory, after validating it. Node 22, standard library only:
// no network, no wall clock, no files outside the repository.
// Two runs write byte-identical output.

import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const botDir = process.env.MAKEFUN_BOT_DIR ?? "/bot";
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

const POST_URL =
  /^https:\/\/(www\.|mobile\.)?(x\.com|twitter\.com)\/(i\/web\/status\/\d+|[^/]+\/status\/\d+)$/;

function fail(message: string): never {
  console.error(`main.ts: ${message}`);
  process.exit(1);
}

const raw = readFileSync(join(botDir, "POSTS.json"), "utf8");

let data: unknown;
try {
  data = JSON.parse(raw);
} catch {
  fail("POSTS.json is not valid JSON");
}

if (typeof data !== "object" || data === null || Array.isArray(data)) {
  fail('POSTS.json must be an object like {"posts": [...]}');
}

const posts = (data as { posts?: unknown }).posts;
if (!Array.isArray(posts)) {
  fail('POSTS.json must have a "posts" array');
}
if (posts.length > 4) {
  fail(`POSTS.json lists ${posts.length} posts, at most 4 are allowed`);
}
for (let i = 0; i < posts.length; i++) {
  const post = posts[i];
  if (typeof post !== "string" || !POST_URL.test(post)) {
    fail(`bad post URL at index ${i} in POSTS.json: ${JSON.stringify(post)}`);
  }
}

mkdirSync(outDir, { recursive: true });
copyFileSync(join(botDir, "POSTS.json"), join(outDir, "POSTS.json"));
