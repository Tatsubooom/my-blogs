// _posts/ の全記事を検査する。ビルドや本番表示を壊す書き忘れ・画像パスの間違いを公開前に見つけるためのもの。
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import matter from "gray-matter";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const postsDir = path.join(root, "_posts");
const publicDir = path.join(root, "public");

// 本番 (Linux) では大文字小文字が区別されるので、パスの各階層を実ファイル名と完全一致で照合する
function existsExactCase(absPath) {
  const rel = path.relative(publicDir, absPath);
  if (rel.startsWith("..")) return false;
  let dir = publicDir;
  for (const part of rel.split(path.sep)) {
    if (!fs.existsSync(dir) || !fs.readdirSync(dir).includes(part)) return false;
    dir = path.join(dir, part);
  }
  return true;
}

function checkLocalPath(errors, label, url) {
  if (typeof url !== "string" || !url.startsWith("/")) return;
  const clean = decodeURI(url.split(/[?#]/)[0]);
  if (!existsExactCase(path.join(publicDir, clean))) {
    errors.push(`${label}: public${clean} が見つかりません（ファイル名の大文字小文字も確認）`);
  }
}

export function checkPosts() {
  const problems = {};

  for (const file of fs.readdirSync(postsDir)) {
    const errors = [];
    if (!file.endsWith(".md")) {
      problems[file] = [".md 以外のファイルは _posts/ に置けません（ビルドが失敗します）"];
      continue;
    }

    const { data, content } = matter(fs.readFileSync(path.join(postsDir, file), "utf8"));

    for (const key of ["title", "excerpt", "coverImage"]) {
      if (typeof data[key] !== "string" || !data[key].trim()) errors.push(`${key} がありません`);
    }
    if (data.date instanceof Date) {
      errors.push(`date は "2026-01-01" のようにダブルクォートで囲んでください`);
    } else if (typeof data.date !== "string" || !/^\d{4}-\d{2}-\d{2}/.test(data.date)) {
      errors.push(`date は "YYYY-MM-DD" 形式で書いてください`);
    }
    if (!data.author?.name || !data.author?.picture) errors.push("author.name / author.picture がありません");
    if (!data.ogImage?.url) errors.push("ogImage.url がありません");

    checkLocalPath(errors, "coverImage", data.coverImage);
    checkLocalPath(errors, "author.picture", data.author?.picture);
    checkLocalPath(errors, "ogImage.url", data.ogImage?.url);
    for (const m of content.matchAll(/!\[[^\]]*\]\((\/[^)\s]+)/g)) checkLocalPath(errors, "本文の画像", m[1]);
    for (const m of content.matchAll(/src=["'](\/[^"']+)["']/g)) checkLocalPath(errors, "本文の画像", m[1]);

    if (errors.length) problems[file] = errors;
  }

  return problems;
}

export function reportProblems(problems) {
  const files = Object.keys(problems);
  if (!files.length) {
    console.log("✅ 記事チェック OK");
    return true;
  }
  console.error("❌ 記事に問題があります:");
  for (const file of files) {
    console.error(`\n  _posts/${file}`);
    for (const e of problems[file]) console.error(`    - ${e}`);
  }
  console.error("");
  return false;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  process.exit(reportProblems(checkPosts()) ? 0 : 1);
}
