# Wiki

个人 wiki：Markdown 博客和浏览器小工具。

## 使用

```bash
npm install
npm run dev
```

```bash
cp .env.example .env
docker compose up -d --build
```

用环境变量指向内容目录，或在 Compose 里挂载：

```yaml
volumes:
  - ../wiki-content:/app/content
```

| | 环境变量 | 默认 | 地址 |
| --- | --- | --- | --- |
| 文章 | `POSTS_DIR` | `./posts` | `/blog/<slug>` |
| 工具 | `TOOLS_DIR` | `./tools` | `/tools/<slug>` |

## 文章

`POSTS_DIR/<slug>.md`：

```markdown
---
title: 标题
date: 2026-09-23
---

正文。
```

也可以写成 `POSTS_DIR/<slug>.html`，frontmatter 相同，正文按 HTML 原样嵌入。内联 `<script>` 会执行。同名的 `.md` 优先。

```html
---
title: 标题
date: 2026-09-23
---
<p>正文。</p>
```

整篇 HTML 文档（`<!DOCTYPE html>` 开头）会用 iframe 原样展示，适合自带样式和脚本的独立页面。

## 工具

`TOOLS_DIR/<slug>.html`。脚本只在访问者浏览器里执行。

```html
---
title: 名称
description: 一句话
---
<div class="tool">...</div>
<script>
</script>
```

## 站点

站名在 `src/site.ts`。`SITE_URL` 写进 RSS 和规范链接。改网站本身时才需要 `--build`。

## License

MIT
