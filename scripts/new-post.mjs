// 使い方: npm run new-post -- <slug> ["記事タイトル"]
// _posts/<slug>.md と public/assets/blog/<slug>/ を作り、VS Code で開く。
import fs from "fs";
import path from "path";
import { spawnSync } from "child_process";
import { fileURLToPath } from "url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const [slug, title = ""] = process.argv.slice(2);

if (!slug || !/^[a-z0-9][a-z0-9_-]*$/.test(slug)) {
  console.error('使い方: npm run new-post -- <slug> ["記事タイトル"]');
  console.error("slug は URL になるので、半角小文字・数字・- _ だけにしてください（例: my_new_article）");
  process.exit(1);
}

const postPath = path.join(root, "_posts", `${slug}.md`);
const assetDir = path.join(root, "public", "assets", "blog", slug);

if (fs.existsSync(postPath)) {
  console.error(`_posts/${slug}.md はすでに存在します`);
  process.exit(1);
}

const now = new Date();
const today = [now.getFullYear(), now.getMonth() + 1, now.getDate()]
  .map((n) => String(n).padStart(2, "0"))
  .join("-");

const template = `---
title: "${title.replace(/"/g, '\\"')}"
excerpt: ""
coverImage: "/assets/blog/${slug}/cover.jpg"
date: "${today}"
author:
  name: tatsubon
  picture: "/assets/blog/authors/20250618_165925.png"
ogImage:
  url: "/assets/blog/${slug}/cover.jpg"
---
## 目次

1. [前書き](#前書き)

---

## 前書き

`;

fs.mkdirSync(assetDir, { recursive: true });
fs.writeFileSync(postPath, template);

console.log(`✅ 作成しました
  記事: _posts/${slug}.md
  画像: public/assets/blog/${slug}/   ← ここに cover.jpg（カバー画像）を置いてください
  本文の画像は ![説明](/assets/blog/${slug}/ファイル名.jpg) で参照できます
  プレビュー: npm run dev → http://localhost:3000/posts/${slug}`);

spawnSync("code", [postPath], { stdio: "ignore", shell: process.platform === "win32" });
