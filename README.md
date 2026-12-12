# 王浩 · FAE 个人网站

[中文首页](https://onewh.github.io/) · [技能星图](https://onewh.github.io/#skills) · [简历](https://onewh.github.io/#resume) · [English](https://onewh.github.io/en)

主页、工作经历、项目、技能星图和关于通过页内导航切换。首页三个星点与技能星图同步，选择项目或简历会在当前页打开详情。按 Esc 关闭，按 / 或 ⌘K、Ctrl+K 搜索。旧版技能、简历链接仍可用。

## 更新内容

1. 在 Mac 上双击仓库里的 **打开编辑器.command**。也可在项目目录运行 `npm run editor`，打开 [本机编辑器](http://127.0.0.1:4387/)。使用期间保持终端窗口开启。
2. 在左侧选择记录并编辑，右侧可切换首页、技能页、简历，以及桌面和手机预览。编辑器只监听本机回环地址，公开网站不提供编辑入口。
3. 修改中英文文本后，打开 **核对译文**，按条对照、输入另一种语言并确认。网站没有接入外部翻译服务。新增记录时要填写两种语言的必填项。需要暂停可以直接保留草稿。
4. **保存到项目** 会校验并写入 `data/zh.json` 和 `data/en.json`，线上内容保持原样。**发布上线** 会先保存，再构建并将这两个文件的变更提交到 `source`。请先检查个人信息、译文和技术案例能否公开。
5. 在 [GitHub Actions](https://github.com/onewh/onewh.github.io/actions) 查看构建和部署结果。需要仓库推送权限。已登录 GitHub CLI 时，编辑器通过 GitHub API 校验文件和提交编号后发布。其他环境使用 Git 推送。仓库中存在其他已跟踪的源码改动或远端有新提交时，先处理这些改动再发布。

草稿自动留在当前浏览器的本地存储中。使用撤销和重做调整当前编辑，或在 **历史版本** 中手动保留和恢复最近 10 个版本。恢复只会覆盖当前草稿。清除浏览器数据可能丢失草稿和本机历史，请及时保存到项目。多个窗口同时保存时，过期的版本会被拦截。

### 常见修改

- **换工作**　新增经历并填写公司、职位、任职时间和职责，第一条显示为当前工作。首页、经历和简历共用这条记录。标签及简历补充要点可按行填写。
- **补技能**　在技能星图中点新增，选择方向、经历和关联节点。节点按分区自动排布，可为长名称设置图上简称。手机版按方向展示技能。每个节点可用独立链接分享，例如 [Flutter](https://onewh.github.io/#skill-flutter)。
- **写案例**　选择技术案例，填写标题与概述，再按应用背景、问题、行动和验证结果填写。请省略客户名称、内部资料和未经确认的数据。没有案例时网站不显示该分组。
- **导出简历**　打开[中文](https://onewh.github.io/resume)或[英文简历](https://onewh.github.io/en/resume)，选择打印并保存为 PDF。纸张选择 A4，关闭浏览器页眉与页脚。

## 开发和验证

使用 Node.js 22.13.0 或更新版本。

```sh
npm ci
npm run dev -- --host 127.0.0.1
npm run editor
```

在单独的终端运行各项检查。

```sh
npm test
npm run lint
npx tsc --noEmit
npm run build -- --prerender-all
```

- `app/` 提供中文 `/`、`/skills`、`/resume` 和带 `/en` 前缀的对应英文页面。旧地址在浏览器中定位到对应分栏或简历弹窗。
- `components/portfolio/` 包含首页、星图和简历。`nebula.ts` 绘制首页星云，`sky.ts` 绘制技能星图背景，`skill-graph.tsx` 根据分组及连线计算坐标。`route.ts` 管理语言、锚点和弹窗历史。Inter 字体及其 SIL OFL 许可存放在 `app/fonts/`。
- `lib/i18n.tsx` 定义字典结构。`home.experience.jobs` 关联 `graph.skills`、`home.projects.items` 和 `home.cases.items`。双语的记录编号、顺序、分组和关联须一致。要点使用 `bullets`，技能关联使用 `links`。
- `editor/` 提供本地双栏编辑和实时预览。`scripts/editor.mjs` 仅在本机提供服务。`scripts/content.mjs` 负责校验、内容指纹和保存。`scripts/publish.mjs` 限定目标仓库、分支和提交文件。
- `lib/seo.ts` 提供 canonical、hreflang 和社交卡片。`app/layout.tsx` 提供 Person 结构化数据。`public/` 保存图标、分享图、404 页和站点地图。新增页面时同步更新路由和站点地图。

## 部署

工作分支为 `source`，默认分支 `master` 存放构建产物。`.github/workflows/deploy.yml` 在推送 `source` 或手动触发后运行。它安装锁定的依赖，校验内容并预渲染六个页面。`scripts/fix-static-html.mjs` 在构建后修正英文页面的语言属性。随后工作流合并 `dist/client/` 与 `dist/server/prerendered-routes/`，加入 `.nojekyll` 并推送至 `master`。GitHub Pages 从该分支根目录发布。

当前资料沿用原始简历与本人已确认内容。请勿将原始简历、未公开客户资料或本地草稿提交到公开仓库。
