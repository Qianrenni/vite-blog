import { defineConfig } from "vitepress";
import sidebar from "./sidebar.json";

// 笔记里大量出现 TypeScript 泛型（如 <T>、<reference ... />）和用于排版的
// HTML 标签（如 <p>、<br>）。markdown-it 会把前者也当成内联 HTML 原样输出，
// 导致 Vue 模板编译失败。这里只放行真正的 HTML 标签，其余转义为纯文本。
const HTML_TAGS = new Set(
  [
    "a abbr address area article aside audio b base bdi bdo blockquote body br",
    "button canvas caption cite code col colgroup data datalist dd del details",
    "dfn dialog div dl dt em embed fieldset figcaption figure footer form",
    "h1 h2 h3 h4 h5 h6 head header hgroup hr html i iframe img input ins kbd",
    "label legend li link main map mark menu meta meter nav noscript object ol",
    "optgroup option output p param picture pre progress q rp rt ruby s samp",
    "script search section select slot small source span strong style sub",
    "summary sup table tbody td template textarea tfoot th thead time title tr",
    "track u ul var video wbr svg path circle rect line polyline polygon g",
    "ellipse defs use symbol text tspan math mrow mi mn mo ms mtext mfrac",
    "msqrt mroot mstyle mspace mtable mtr mtd",
  ]
    .join(" ")
    .split(" "),
);

const shouldEscapeHtml = (content: string) => {
  const name = content.match(/^<\/?\s*([A-Za-z][A-Za-z0-9-]*)/)?.[1];
  if (!name) return false;
  // <T>/<U>/<K> 这类单字母大写泛型即使与 <u>/<s> 等标签重名，也按文本处理
  if (/^[A-Z]$/.test(name)) return true;
  return !HTML_TAGS.has(name.toLowerCase());
};

export default defineConfig({
  lang: "zh-CN",
  title: "星阑小筑·学习札记",
  description:
    "星阑小筑·学习札记 - 技术博客、课程笔记、技术文章与个人成长记录。",
  head: [
    ["link", { rel: "icon", type: "image/png", href: "/logo.png" }],
    ["meta", { name: "author", content: "QIANRENNI" }],
    [
      "meta",
      {
        name: "keywords",
        content:
          "技术博客, 学习笔记, 课程总结, Vue, JavaScript, TypeScript, 编程学习",
      },
    ],
  ],
  cleanUrls: false,
  // 笔记里存在少量指向外部仓库文件的相对链接，迁移时保持原样
  ignoreDeadLinks: true,
  markdown: {
    config(md: any) {
      const renderInlineHtml = md.renderer.rules.html_inline;
      md.renderer.rules.html_inline = (
        tokens: any[],
        idx: number,
        options: any,
        env: any,
        self: any,
      ) => {
        const token = tokens[idx];
        if (shouldEscapeHtml(token.content)) {
          return md.utils.escapeHtml(token.content);
        }
        return renderInlineHtml
          ? renderInlineHtml(tokens, idx, options, env, self)
          : token.content;
      };
    },
  },
  themeConfig: {
    logo: "/logo.png",
    nav: [
      { text: "课程笔记", link: "/notes/", activeMatch: "/notes/" },
      { text: "技术文章", link: "/articles/", activeMatch: "/articles/" },
      { text: "项目实验", link: "http://1.95.141.194/" },
    ],
    sidebar,
    search: {
      provider: "local",
    },
    outline: {
      level: [2, 3],
      label: "本页目录",
    },
    docFooter: {
      prev: "上一篇",
      next: "下一篇",
    },
    returnToTopLabel: "回到顶部",
    sidebarMenuLabel: "目录",
    darkModeSwitchLabel: "主题",
    lightModeSwitchTitle: "切换到浅色模式",
    darkModeSwitchTitle: "切换到深色模式",
    socialLinks: [
      { icon: "github", link: "https://github.com/Qianrenni/vite-blog" },
    ],
    footer: {
      message: "记录学习，持续整理。",
      copyright: "Copyright © 2026 QIANRENNI",
    },
  },
  vite: {
    server: {
      port: 8080,
      host: "0.0.0.0",
    },
  },
});
