// 使い方: npm run publish-post [-- <slug>] [-- --dry-run]
// 記事チェック → 本番ビルド → 記事と画像だけを commit → push（main なら GitHub Actions が Firebase に自動デプロイ）
// slug を省略すると _posts/ と public/assets/blog/ の変更をすべて対象にする。
import fs from "fs";
import path from "path";
import { spawnSync } from "child_process";
import { fileURLToPath } from "url";
import { checkPosts, reportProblems } from "./check-posts.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const slug = args.find((a) => !a.startsWith("--"));

function run(cmd, cmdArgs, opts = {}) {
  const r = spawnSync(cmd, cmdArgs, { cwd: root, encoding: "utf8", ...opts });
  if (r.status !== 0) {
    if (r.stderr) console.error(r.stderr);
    console.error(`❌ 失敗: ${cmd} ${cmdArgs.join(" ")}`);
    process.exit(1);
  }
  return (r.stdout || "").trim();
}

if (slug && !fs.existsSync(path.join(root, "_posts", `${slug}.md`))) {
  console.error(`_posts/${slug}.md がありません`);
  process.exit(1);
}

// 1. 記事チェック
if (!reportProblems(checkPosts())) process.exit(1);

// 2. 本番と同じ静的ビルドが通るか
console.log("🔨 ビルド中 (next build)...");
run("npx", ["next", "build"], { stdio: "inherit" });
console.log("✅ ビルド OK");

// 3. 記事と画像だけをステージ（他の作業中の変更は巻き込まない）
const targets = (slug ? [`_posts/${slug}.md`, `public/assets/blog/${slug}`] : ["_posts", "public/assets/blog"])
  .filter((p) => fs.existsSync(path.join(root, p)));
run("git", ["add", "-A", "--", ...targets]);

const changes = run("git", ["diff", "--cached", "--name-status", "--", ...targets]);
if (!changes) {
  console.log("公開する変更はありません");
  process.exit(0);
}

const added = [];
const updated = [];
for (const line of changes.split("\n")) {
  const [status, file] = line.split("\t");
  const m = file?.match(/^_posts\/(.+)\.md$/);
  if (!m) continue;
  (status === "A" ? added : updated).push(m[1]);
}
const message =
  [added.length && `Add post: ${added.join(", ")}`, updated.length && `Update post: ${updated.join(", ")}`]
    .filter(Boolean)
    .join(" / ") || "Update blog assets";

console.log(`\n📝 コミット内容: ${message}\n${changes}\n`);

if (dryRun) {
  run("git", ["reset", "-q", "--", ...targets]);
  console.log("(--dry-run のため commit / push はしていません)");
  process.exit(0);
}

// 4. commit & push
run("git", ["commit", "-m", message, "--", ...targets]);
const branch = run("git", ["rev-parse", "--abbrev-ref", "HEAD"]);
run("git", ["push", "origin", "HEAD"], { stdio: "inherit" });

if (branch === "main") {
  console.log("🚀 push しました。GitHub Actions が数分で https://test-blog-a29a5.web.app に反映します");
} else {
  console.log(`🚀 ${branch} に push しました。本番に出すには main にマージしてください（PR を作るとプレビューURLが発行されます）`);
}
