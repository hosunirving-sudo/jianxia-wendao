# 剑匣问道

互动仙侠小说：现已连载六章，含剑匣养成、断魂谷证据簿与第五章双结局。应用完全在浏览器运行，无账号或后端。

## 开发与验证

需要 Node.js 20.19+（20.x）或 22.12+，使用 npm 和已提交的 lockfile：

```sh
npm ci
npm run dev
npx tsc --noEmit
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

浏览器测试默认启用本地开发服务器（也可复用端口 5173 上已运行的服务）。已有服务可用 `PLAYWRIGHT_BASE_URL` 指定；不支持下载 Playwright 浏览器的机器可用 `PLAYWRIGHT_CHROMIUM_EXECUTABLE` 指定可运行的 Chromium 二进制文件。

## 结构与发布

- `src/content/chapters/`：一章一个模块；正文、剧情节点、抉择及奖励均在这里。`catalog.ts` 保存人物、物品、境界、剑诀与成就设定。
- `src/engine/`：无 DOM／React 依赖的状态转换；`src/storage/`：本地保存、设置及旧档校验。
- `src/ui/`：React 书架、阅读器、抽屉和弹层；`src/styles/`：主题、分区样式与无障碍处理。
- `src/assets/`：独立 JPEG 与 SVG 生成模块；立绘仅在对应页面或面板展示时请求。

`npm run build` 生成 `dist/`；将目录内容部署到任意静态服务器，支持子路径，不依赖路由回退。请通过 HTTP 访问，不要双击 `dist/index.html`。

使用 GitHub Pages 时，在仓库 **Settings → Pages → Build and deployment → Source** 中选择 **GitHub Actions**。推送（包括合并）到 `main` 会触发 `.github/workflows/deploy-pages.yml`，构建并发布 `dist/`；也可从 Actions 页面手动运行。不要使用 **Deploy from a branch → main / (root)**：根目录的 `index.html` 现在是 Vite 源码入口，不能直接作为静态站点发布。

存档保持 `xianxia_rpg_save_v3` 和版本 3；主题、字号继续使用 `xianxia_reader_theme_v2`、`xianxia_reader_fontsize_v2`。在相同协议、域名／IP 和端口下，旧档可直接读；不同地址（包括旧的 `8080` 与 `5173`）各用各的浏览器存储。旧死局快照没保存境界和装备，无法还原升级前历史；首次读取采用当前境界和仍存在于快照背包的装备作为旧档基线。新快照可精确回溯。目录选择当前章会续读；重读不会重复结算修为、灵石、好感和路线倾向，但能补录遗漏的证据、功法、装备和立绘。第五章通关后可以直接返回结局分岔，也可沿当前结局进入第六章；从书架或目录跳读第六章则有独立开场。已停在第五章结局的旧档无需重读。

自定义立绘的文件名、尺寸及裁切安全区见 [立绘替换指南](src/assets/portraits/README.md)。
