// Parses an approved submission issue and appends it to videos.json.
// Usage: node scripts/add-entry.js <issue-number>   (issue body read from env ISSUE_BODY)
const fs = require("fs");
const num = process.argv[2];
const body = process.env.ISSUE_BODY || "";
const TAGS = ["多指怪手","融脸变形","肢体乱飞","物理崩坏","吃东西翻车","恐怖谷","诡异广告","文字乱码","代码动画翻车","其他"];

// Issue forms render as "### Label\n\nvalue" blocks
const sections = {};
for (const part of body.split(/^### /m).slice(1)) {
  const nl = part.indexOf("\n");
  const value = part.slice(nl + 1).trim();
  sections[part.slice(0, nl).trim()] = value === "_No response_" ? "" : value;
}
const pick = key => Object.entries(sections).find(([k]) => k.includes(key))?.[1] || "";

const url = pick("视频链接").split(/\s/)[0];
// Only accept links the site can embed and play in place
function embeddable(u) {
  let x; try { x = new URL(u); } catch (e) { return false; }
  if (x.protocol !== "https:") return false;
  const h = x.hostname.replace(/^www\.|^m\./, "");
  if (h === "youtu.be") return /^\/[\w-]{11}$/.test(x.pathname);
  if (h.endsWith("youtube.com")) return /^[\w-]{11}$/.test(x.searchParams.get("v") || "") || /\/(shorts|embed|live)\/[\w-]{11}/.test(x.pathname);
  if (h === "x.com" || h === "twitter.com") return /\/status\/\d+/.test(x.pathname);
  if (h.endsWith("tiktok.com")) return /\/video\/\d+/.test(x.pathname);
  if (h.endsWith("bilibili.com")) return /\/video\/BV\w+/.test(x.pathname);
  if (h === "vimeo.com") return /^\/\d+/.test(x.pathname);
  return false;
}
if (!embeddable(url)) {
  console.error("Not an embeddable video link: " + url);
  fs.writeFileSync("rejected.txt", url);
  process.exit(0);
}
const tags = TAGS.filter(t => new RegExp("- \\[[xX]\\] .*" + t).test(pick("翻车方式")));
const other = pick("其他翻车方式").replace(/\s+/g, " ").trim().slice(0, 30);
if (other && !tags.includes("其他")) tags.push("其他");
const year = parseInt(pick("年份"), 10);
const entry = {
  id: "issue-" + num,
  title: pick("标题").slice(0, 80) || "无题烂片",
  url,
  src: "",
  model: pick("用的什么模型").slice(0, 40),
  year: year >= 2015 && year <= 2100 ? year : null,
  score: Math.min(5, Math.max(1, parseInt(pick("烂度"), 10) || 3)),
  tags,
  note: pick("烂在哪").slice(0, 300),
  other,
  added: new Date().toISOString().slice(0, 10),
};
const file = "videos.json";
const list = JSON.parse(fs.readFileSync(file, "utf8"));
if (list.some(e => e.id === entry.id || e.url === entry.url)) { console.log("Already in list, skipping"); process.exit(0); }
list.push(entry);
fs.writeFileSync(file, JSON.stringify(list, null, 1) + "\n");
console.log("Added", entry.title);
