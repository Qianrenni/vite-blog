/**
 * 把 public/assets/md 下的课程内容迁移为 docs/ 下的 VitePress 文档。
 *
 * 迁移规则（与仓库里旧 VitePress 构建产物保持一致）：
 * - 分类 / 课程目录使用英文 slug
 * - 页面 frontmatter title 来自 course.json（去掉反引号与 HTML 标签），
 *   未登记在 course.json 里的页面使用去数字前缀后的文件名
 * - 侧边栏由 course.json 生成，失效条目过滤，未登记文件归入“其他内容”
 * - 同时生成课程概览页、笔记索引、文章索引和 docs/.vitepress/sidebar.json
 *
 * 用法：node scripts/migrate-to-vitepress.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const legacyMdRoot = path.join(root, "public", "assets", "md");
const legacyArticleRoot = path.join(root, "public", "assets", "articles");
const docsRoot = path.join(root, "docs");

const CATEGORY_SLUGS = {
  编程与算法: "programming",
  计算机系统: "system",
  软件工程与开发实践: "engineering",
  数学与建模: "math",
  框架: "framework",
  八股考察: "interview",
};

const COURSE_SLUGS = {
  TypeScript: "typescript",
  Golang: "golang",
  operatingsystem: "operating-system",
  "wang-luo-gong-cheng": "network-engineering",
  software: "software-engineering",
  Vue: "vue",
  问答题: "qa",
};

const categories = JSON.parse(
  fs.readFileSync(path.join(root, "public", "assets", "categories.json"), "utf8"),
);
const articles = JSON.parse(
  fs.readFileSync(path.join(legacyArticleRoot, "articles.json"), "utf8"),
);

const mkdirp = (dir) => fs.mkdirSync(dir, { recursive: true });

/** 去掉反引号以及 HTML 标签，得到适合放进 frontmatter / 侧边栏的纯标题 */
const cleanTitle = (title) =>
  title
    .replace(/`/g, "")
    .replace(/<\/?[A-Za-z][A-Za-z0-9-]*(?:\s[^<>]*)?\/?>/g, "")
    .trim();

/** 002-11 Go语言概述.md -> 11 Go语言概述 */
const stripNumericPrefix = (file) =>
  file.replace(/\.md$/i, "").replace(/^\d+-/, "");

const naturalCompare = (a, b) =>
  a.localeCompare(b, "en", { numeric: true, sensitivity: "base" });

/** 给 markdown 链接文字做安全转义（保留反引号，让代码片段正常渲染） */
const linkText = (text) =>
  text
    .replace(/\\/g, "\\\\")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\[/g, "\\[")
    .replace(/\]/g, "\\]");

/** 普通行内文本转义 */
const inlineText = (text) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/**
 * 侧边栏文本会以 v-html 渲染，需要转义 HTML；同时去掉反引号，
 * 避免侧边栏出现 `CREATE TABLE` 这样的字面反引号。
 */
const sidebarText = (text) =>
  text
    .replace(/`/g, "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

/** 合并 / 写入 frontmatter */
function withFrontmatter(body, fields) {
  body = body.replace(/^﻿/, "");
  const match = body.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  let dataLines = [];
  if (match) {
    body = body.slice(match[0].length);
    const keys = Object.keys(fields);
    dataLines = match[1]
      .split(/\r?\n/)
      .filter((line) => !keys.some((key) => line.startsWith(`${key}:`)));
  }
  for (const [key, value] of Object.entries(fields)) {
    dataLines.push(`${key}: ${JSON.stringify(value)}`);
  }
  return `---\n${dataLines.join("\n")}\n---\n\n${body.replace(/^\s*\r?\n/, "")}`;
}

function collectTitles(nodes, map = new Map()) {
  for (const node of nodes) {
    if (node.id) map.set(node.id, node.title);
    if (node.children?.length) collectTitles(node.children, map);
  }
  return map;
}

function buildSidebarItems(nodes, files, base, used) {
  const items = [];
  for (const node of nodes) {
    const children = node.children || [];
    if (children.length) {
      const subItems = buildSidebarItems(children, files, base, used);
      if (subItems.length) {
        items.push({
          text: sidebarText(node.title),
          collapsed: true,
          items: subItems,
        });
      }
    } else if (node.id && files.has(node.id)) {
      used.add(node.id);
      items.push({
        text: sidebarText(node.title),
        link: `${base}/${node.id.replace(/\.md$/i, "")}`,
      });
    }
  }
  return items;
}

function buildIndexItems(nodes, files, used, depth, lines) {
  const indent = "  ".repeat(depth);
  for (const node of nodes) {
    const children = node.children || [];
    if (children.length) {
      const before = lines.length;
      lines.push(`${indent}- **${inlineText(node.title)}**`);
      buildIndexItems(children, files, used, depth + 1, lines);
      if (lines.length === before + 1) lines.pop();
    } else if (node.id && files.has(node.id)) {
      used.add(node.id);
      lines.push(
        `${indent}- [${linkText(node.title)}](<./${node.id}>)`,
      );
    }
  }
}

function courseIndexMarkdown(course, courseJson, files) {
  const used = new Set();
  const lines = [];
  buildIndexItems(courseJson, files, used, 0, lines);

  const unlisted = [...files]
    .filter((file) => !used.has(file))
    .sort(naturalCompare);
  if (unlisted.length) {
    lines.push("- **其他内容**");
    for (const file of unlisted) {
      lines.push(
        `  - [${linkText(cleanTitle(stripNumericPrefix(file)))}](<./${file}>)`,
      );
    }
  }

  return withFrontmatter(
    `# ${inlineText(course.name)}\n\n本课程共 ${files.size} 篇笔记。\n\n## 章节目录\n\n${lines.join("\n")}\n`,
    { title: course.name },
  );
}

const sidebar = {};
const stats = { categories: categories.length, courses: 0, notes: 0 };

for (const category of categories) {
  const categorySlug =
    CATEGORY_SLUGS[category.name] ?? category.name.toLowerCase();
  for (const course of category.courses) {
    const courseSlug = COURSE_SLUGS[course.dir] ?? course.dir.toLowerCase();
    const srcDir = path.join(legacyMdRoot, course.dir);
    const contentDir = path.join(srcDir, "content");
    const destDir = path.join(docsRoot, "notes", categorySlug, courseSlug);
    const base = `/notes/${categorySlug}/${courseSlug}`;

    const files = fs
      .readdirSync(contentDir)
      .filter((file) => file.toLowerCase().endsWith(".md"))
      .sort(naturalCompare);
    const courseJson = JSON.parse(
      fs.readFileSync(path.join(srcDir, "course.json"), "utf8"),
    );
    const titleById = collectTitles(courseJson);

    mkdirp(destDir);
    for (const file of files) {
      const title = titleById.has(file)
        ? cleanTitle(titleById.get(file))
        : cleanTitle(stripNumericPrefix(file));
      const body = fs.readFileSync(path.join(contentDir, file), "utf8");
      fs.writeFileSync(
        path.join(destDir, file),
        withFrontmatter(body, { title }),
      );
    }
    fs.copyFileSync(
      path.join(srcDir, "course.json"),
      path.join(destDir, "course.json"),
    );
    fs.writeFileSync(
      path.join(destDir, "index.md"),
      courseIndexMarkdown(course, courseJson, new Set(files)),
    );

    const used = new Set();
    const items = buildSidebarItems(courseJson, new Set(files), base, used);
    const unlisted = [...files]
      .filter((file) => !used.has(file))
      .sort(naturalCompare);
    if (unlisted.length) {
      items.push({
        text: "其他内容",
        collapsed: true,
        items: unlisted.map((file) => ({
          text: sidebarText(stripNumericPrefix(file)),
          link: `${base}/${file.replace(/\.md$/i, "")}`,
        })),
      });
    }
    sidebar[`${base}/`] = [
      {
        text: sidebarText(course.name),
        items: [{ text: "课程概览", link: `${base}/` }, ...items],
      },
    ];

    stats.courses += 1;
    stats.notes += files.length;
    console.log(
      `[notes] ${category.name} / ${course.name}: ${files.length} 篇`,
    );
  }
}

sidebar["/articles/"] = [
  {
    text: "技术文章",
    items: [
      { text: "全部文章", link: "/articles/" },
      ...articles.map((article) => ({
        text: sidebarText(article.title),
        link: `/articles/${article.dirName}`,
      })),
    ],
  },
];

mkdirp(path.join(docsRoot, ".vitepress"));
fs.writeFileSync(
  path.join(docsRoot, ".vitepress", "sidebar.json"),
  `${JSON.stringify(sidebar, null, 2)}\n`,
);

const notesIndexLines = [
  "---",
  'title: "课程笔记"',
  "---",
  "",
  "# 课程笔记",
  "",
  `共 ${stats.categories} 个分类、${stats.courses} 门课程、${stats.notes} 篇笔记。`,
  "",
];
for (const category of categories) {
  const categorySlug =
    CATEGORY_SLUGS[category.name] ?? category.name.toLowerCase();
  notesIndexLines.push(`## ${inlineText(category.name)}`, "");
  for (const course of category.courses) {
    const courseSlug = COURSE_SLUGS[course.dir] ?? course.dir.toLowerCase();
    const count = fs
      .readdirSync(path.join(legacyMdRoot, course.dir, "content"))
      .filter((file) => file.toLowerCase().endsWith(".md")).length;
    notesIndexLines.push(
      `- [${linkText(course.name)}](/notes/${categorySlug}/${courseSlug}/)（${count} 篇）`,
    );
  }
  notesIndexLines.push("");
}
mkdirp(path.join(docsRoot, "notes"));
fs.writeFileSync(
  path.join(docsRoot, "notes", "index.md"),
  `${notesIndexLines.join("\n").trimEnd()}\n`,
);

mkdirp(path.join(docsRoot, "articles"));
for (const article of articles) {
  const srcFile = path.join(legacyArticleRoot, article.dirName, "article.md");
  let body = fs.readFileSync(srcFile, "utf8").replace(/^﻿/, "");
  body = body.replace(
    /!\[([^\]]*)\]\((?!https?:|\/)([^)]+)\)/g,
    "![$1](/images/$2)",
  );
  for (const match of body.matchAll(/!\[[^\]]*\]\(\/images\/([^)]+)\)/g)) {
    const image = match[1];
    const srcImage = path.join(root, "public", "images", image);
    if (fs.existsSync(srcImage)) {
      mkdirp(path.join(docsRoot, "public", "images"));
      fs.copyFileSync(
        srcImage,
        path.join(docsRoot, "public", "images", image),
      );
    } else {
      console.warn(`[article] 图片不存在：${srcImage}`);
    }
  }
  fs.writeFileSync(
    path.join(docsRoot, "articles", `${article.dirName}.md`),
    withFrontmatter(body, { title: article.title, date: article.date }),
  );
}

fs.writeFileSync(
  path.join(docsRoot, "articles", "index.md"),
  withFrontmatter(
    `# 技术文章\n\n共 ${articles.length} 篇。\n\n${articles
      .map(
        (article) =>
          `- [${linkText(article.title)}](/articles/${article.dirName}) — ${article.date}`,
      )
      .join("\n")}\n`,
    { title: "技术文章" },
  ),
);

mkdirp(path.join(docsRoot, "public"));
fs.copyFileSync(
  path.join(root, "public", "assets", "logo.png"),
  path.join(docsRoot, "public", "logo.png"),
);

fs.writeFileSync(
  path.join(docsRoot, "index.md"),
  `---
layout: home
hero:
  name: 星阑小筑
  text: 学习札记
  tagline: 技术笔记 · 课程总结 · 技术文章
  image:
    src: /logo.png
    alt: 星阑小筑
  actions:
    - theme: brand
      text: 开始学习
      link: /notes/
    - theme: alt
      text: 技术文章
      link: /articles/
features:
  - title: 课程笔记
    details: 覆盖编程语言、计算机系统、软件工程、数学与框架等 16 门课程，共 900 余篇笔记。
  - title: 技术文章
    details: 记录学习过程中的技术总结、实验与思考。
  - title: 全文搜索
    details: 内置本地搜索，快速定位课程与文章中的知识点。
---
`,
);

console.log(
  `\n完成：${stats.courses} 门课程、${stats.notes} 篇笔记、${articles.length} 篇文章。`,
);
console.log(`侧边栏：docs/.vitepress/sidebar.json`);
