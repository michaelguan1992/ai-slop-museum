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

## 投票和实时排行榜
投票存在 Supabase（免费版）。设置一次即可：
1. 在 supabase.com 新建项目。
2. 打开 SQL Editor，把 `supabase/setup.sql` 全部粘贴进去运行。
3. 在 Project Settings → API 里复制 Project URL 和 anon public key，填进 `index.html` 顶部的 `supabase-url` 和 `supabase-key` 两个 meta 标签。

没填这两项时，网站照常显示，只是不出现投票按钮和排行榜。

防刷票：同一网络（按 IP 的加盐哈希，不保存原始 IP）每部视频只能投一票，再点一次撤回；每个网络每小时最多投 60 票。
