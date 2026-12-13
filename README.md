# AI 烂片博物馆

收集网上那些一眼就能看出是 AI 做的、做得很烂的视频。纯静态网站，部署在 GitHub Pages，视频嵌入原平台播放器，不转存。

## 文件
- `index.html`：网站页面
- `videos.json`：全部馆藏，网站从这里读取
- `.github/ISSUE_TEMPLATE/submit.yml`：访客投稿表单
- `.github/workflows/approve.yml`：馆长给投稿 issue 打上 `通过` 标签后，自动写入 `videos.json`、关闭 issue
- `scripts/add-entry.js`：解析投稿表单

## 审核投稿
1. 打开 Issues 里带 `投稿` 标签的条目，看视频是不是真·AI 烂片。
2. 通过：打上 `通过` 标签，几分钟后自动上墙。
3. 不通过：直接关闭 issue。

只有仓库所有者打的 `通过` 标签才会生效。

## 手动改馆藏
直接编辑 `videos.json`。支持直接播放的链接：YouTube、X/Twitter、TikTok、B站、Vimeo；其他链接会显示为跳转卡片。
