# myblog

星阑小筑·学习札记，基于 Vue 3 + Vite 的个人博客。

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

构建产物位于 `dist/`。

## 内容目录

- `src/`：Vue 应用源码
- `public/assets/md/`：课程笔记
- `public/assets/articles/`：技术文章
- `public/assets/categories.json`：课程分类

## VitePress 版本（legacy）

VitePress 迁移版本保留在 `docs/` 下，可通过以下命令启动：

```bash
pnpm legacy:dev
pnpm legacy:build
pnpm legacy:preview
```

构建产物位于 `docs/.vitepress/dist`。
