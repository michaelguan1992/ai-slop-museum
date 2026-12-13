// Parses an approved submission issue and appends it to videos.json.
// Usage: node scripts/add-entry.js <issue-number>   (issue body read from env ISSUE_BODY)
const fs = require("fs");
const num = process.argv[2];
const body = process.env.ISSUE_BODY || "";
const TAGS = ["多指怪手","融脸变形","肢体乱飞","物理崩坏","吃东西翻车","恐怖谷","诡异广告","文字乱码"];

// Issue forms render as "### Label\n\nvalue" blocks
const sections = {};
for (const part of body.split(/^### /m).slice(1)) {
  const nl = part.indexOf("\n");
  const value = part.slice(nl + 1).trim();
  sections[part.slice(0, nl).trim()] = value === "_No response_" ? "" : value;
}
const pick = prefix => Object.entries(sections).find(([k]) => k.startsWith(prefix))?.[1] || "";

const url = pick("视频链接").split(/\s/)[0];
if (!/^https:\/\//i.test(url)) { console.error("Invalid url: " + url); process.exit(1); }
const tags = TAGS.filter(t => new RegExp("- \\[[xX]\\] " + t).test(pick("翻车方式")));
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
  added: new Date().toISOString().slice(0, 10),
};
const file = "videos.json";
const list = JSON.parse(fs.readFileSync(file, "utf8"));
if (list.some(e => e.id === entry.id || e.url === entry.url)) { console.log("Already in list, skipping"); process.exit(0); }
list.push(entry);
fs.writeFileSync(file, JSON.stringify(list, null, 1) + "\n");
console.log("Added", entry.title);
