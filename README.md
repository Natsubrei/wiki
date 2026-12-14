# Wiki

个人 wiki：按时间排列的 Markdown 博客和纯浏览器端小工具。

基于 [Astro](https://astro.build/) 构建，以 SSR（server）模式运行，文章和工具在请求时从内容目录现场读取。改内容文件刷新浏览器即可生效，不必重启或重建；只有改动网站本身的代码时才需要重新构建。

## 快速开始

```bash
npm install
BLOG_DIR=/path/to/content/blog TOOLS_DIR=/path/to/content/tools npm run dev
```

开发服务器默认在 <http://localhost:4321>。

> 注意：`astro dev` 不会把 `.env` 里的变量注入 `process.env`（实测 Astro 7.3.4），开发时要用命令行传入环境变量，或先 `set -a; . ./.env; set +a` 再启动。构建出的 SSR 服务同理，运行时环境变量需自行传入；Docker 部署由 compose 注入，不受此影响。

## 部署（Docker）

```bash
cp .env.example .env   # 按需修改 SITE_URL、PORT（默认 10088）
docker compose up -d --build
```

默认监听 <http://localhost:10088>。compose 把并排目录 `../wiki-content` 挂载到容器的 `/app/content`，文章和工具分别取自其中的 `blog/` 与 `tools/`。内容目录变化即时生效，不需要重建镜像；改动网站代码后重新执行 `docker compose up -d --build`。

## 内容

文章和工具都放在独立的内容目录里，由环境变量指定：

| 内容 | 环境变量 | 默认值 | 访问地址 |
| --- | --- | --- | --- |
| 文章 | `BLOG_DIR` | `./blog` | `/blog/<slug>` |
| 工具 | `TOOLS_DIR` | `./tools` | `/tools/<slug>` |

### 文章

文章是内容目录下的 `<slug>.md` 或 `<slug>.html`，需要 frontmatter 提供 `title` 与 `date`。同名的 `.md` 优先于 `.html`。

```markdown
---
title: 标题
date: 2026-09-23
---

正文，支持 Markdown 与代码高亮。
```

写成 `.html` 时 frontmatter 相同，正文按 HTML 原样嵌入，内联 `<script>` 会执行：

```html
---
title: 标题
date: 2026-09-23
---
<p>正文。</p>
```

以 `<!DOCTYPE html>` 开头的整篇 HTML 文档会用 iframe 原样展示，适合自带样式和脚本的独立页面。

### 工具

工具是内容目录下的 `<slug>.html`，脚本只在访问者浏览器里执行，不在服务端运行。frontmatter 需要 `title` 与 `description`，可选 `wide: true` 加宽版心：

```html
---
title: 名称
description: 一句话
---
<div class="tool">...</div>
<script>
  // 仅浏览器端执行
</script>
```

## 配置

| 环境变量 | 用途 | 默认值 |
| --- | --- | --- |
| `SITE_URL` | 站点地址，写进 RSS 与规范链接，不带末尾斜杠 | `http://localhost:10088` |
| `PORT` | Docker 部署时映射的宿主机端口 | `10088` |
| `BLOG_DIR` | 文章目录 | `./blog` |
| `TOOLS_DIR` | 工具目录 | `./tools` |

站名与站点描述在 `src/site.ts`。

## 项目结构

```
src/
├── pages/            # 路由：首页、/blog、/tools、/rss.xml、404
├── layouts/          # Base、Blog 布局
├── components/       # Header、Footer
├── lib/              # blog.ts、tools.ts、html.ts：内容读取与渲染
└── styles/global.css
```

## License

[MIT](LICENSE)