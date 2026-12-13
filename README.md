# myblog

星阑小筑·学习札记，基于 [VitePress](https://vitepress.dev/) 的静态博客。

## 本地开发

```bash
pnpm install
pnpm dev
```

默认地址：http://localhost:8080/

## 生产构建

```bash
pnpm build
pnpm preview
```

构建产物位于 `docs/.vitepress/dist`。

## 内容目录

- `docs/notes/`：课程笔记，按「分类 / 课程」组织
- `docs/articles/`：技术文章
- `docs/index.md`：首页
- `docs/.vitepress/config.mts`：站点配置
- `docs/.vitepress/sidebar.json`：侧边栏配置

## 旧版 Vite 应用

旧版应用仍保留在 `src/` 下，可回退使用：

```bash
pnpm dev:legacy
pnpm build:legacy
pnpm preview:legacy
```
