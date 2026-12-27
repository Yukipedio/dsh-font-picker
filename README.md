# dsh-font-picker

[![](https://img.shields.io/badge/powered_by-dsh-4D6BFE?style=flat-square&logo=deepseek&logoColor=white)](https://github.com/deepseek-ai/deepseek-harness) [![npm version](https://img.shields.io/npm/v/dsh-font-picker.svg)](https://www.npmjs.com/package/dsh-font-picker) [![npm downloads](https://img.shields.io/npm/dm/dsh-font-picker.svg)](https://www.npmjs.com/package/dsh-font-picker)

[English](README.en.md) | 简体中文 | [日本語](README.ja.md)

DeepSeek Harness（DSH）的**字体中心**：左侧栏 `Aa` → 浏览本机已安装字体，选择字体并保存可复用的排版方案。检测到 Claude Style 时直接管理**正文字体 / 界面字体 / 代码字体**三套字体；其他环境使用 DSH 原生的**正文 / 界面**与**代码块**字体。终端字体跟随界面字体（界面为默认时跟随正文）。所有修改写入原生 / 主题字体设置，不覆盖 CSS、不注入字体文件、不收集任何数据。

## 特性

- **正文 / 界面 / 代码三字体**：检测到 Claude Style 时提供三张字体卡片，分别读写其 `fontProse` / `fontUi` / `fontCode`；未检测到时使用 DSH 原生的「正文 / 界面」与「代码块」两个角色。正文 10–22px、代码 10–16px，字号写入 DSH 原生设置；终端字体优先跟随界面，界面为默认时跟随正文。
- **简洁的三卡片界面**：顶部角色卡片直接显示字体预览（DeepSeek / 探索未至之境）与当前字体，点击卡片后在下方字体库选字体；标题、卡片、更多设置与字体库共用同一居中内容宽度，字体列表随整页滚动，不再有嵌套滚动条。字号、自定义预览文字与排版方案收进默认折叠的「更多设置」。字号滑块拖动时只移动原生滑块并即时刷新数值，不会在拖动中重置滑块或重绘字体库；松手立即写入，键盘调整停顿约 100ms 后写入。角色卡片不带下拉箭头，点击整张卡切换目标角色；当前角色使用中的字体会自动排在字体库首位。
- **排版方案 / 预设**：内置「默认 / 阅读 / 编程 / 紧凑」，标注正文 / 代码字号与选择依据；Claude Style 模式下，阅读方案会分别设置衬线正文、无衬线界面与等宽代码。字体按 Windows / macOS / Linux 常见字体顺序匹配，最后用通用字族兜底，缺少字体不会写进设置或清空当前选择。可保存自定义方案、命名、删除、JSON 导出导入。
- **配色与动效**：四套带名称的配色（跟随 DSH / 青瓷 / 暖陶 / 莓果）会显示在色点旁并高亮当前项；同时保留细腻的选中 / 悬停 / 提示过渡、面板入场动画、骨架闪烁动画，并尊重「减少动态效果」偏好。
- **本机字体枚举**：解析 TTF / OTF / TTC 的 `name` 表与 OS/2 字重，显示真实字族名、本地化名（如 `LXGW WenKai（霞鹜文楷）`）、字重与来源；并发扫描，结果缓存 2 分钟。
- **可用性校验**：canvas 度量 + Windows 字体注册表兜底，避免写进无效字体名；当前字体失效时告警并可一键恢复默认。
- **好用的小功能**：搜索、来源筛选（全部 / 收藏 / 系统 / 用户 / 自定义）、字体收藏（☆）、最近使用、角色字体卡片预览与自定义预览文本、中 / 英 / 日三语界面、键盘与读屏无障碍、窄屏适配。
- **跨平台**：Windows / macOS / Linux 的字体目录均会扫描；Windows 额外读取字体注册表。
- **兼容 DSH 0.4**：在 DSH 0.4.0-rc.1 上验证；原生字体设置字段与主题服务保持兼容。

## 环境要求

- DSH ≥ 0.2.2（自带原生字体设置；包内已声明 `engines.dsh`）
- Web profile（桌面版内置 Web UI）
- Windows / macOS / Linux；CI 会在三平台运行测试
- 可选：[dsh-claude-style](https://github.com/Nwflower/dsh-claude-style) 主题；启用后可直接管理正文 / 界面 / 代码三套字体

## 安装

### 方式一：本地目录（推荐）

1. 从 GitHub Release 下载源码包，或 `git clone` 后解压；
2. 打开 DSH → **Plugins → Add plugin**，选择插件目录（含 `package.json`）；
3. 刷新页面，左侧栏出现 `Aa`。

### 方式二：npm

包名 `dsh-font-picker`。若你的 DSH 插件安装器支持 npm 安装 spec，可直接安装 `dsh-font-picker@latest`；否则先 `npm pack`，解压 tarball 后按方式一安装本地目录。

## 使用

1. 点左侧栏 `Aa` 打开「字体中心」；顶部根据环境显示三张（正文、界面、代码）或两张（正文 / 界面、代码块）字体卡片，卡片里直接预览该角色字体并显示当前字体；
2. 点击卡片切换当前角色，再到下方字体库搜索 / 筛选 / 收藏并点击字体应用；蓝色提示和「恢复默认」针对当前角色；
3. 展开默认折叠的「更多设置」可调整正文字号 / 代码字号（拖动即时反馈）、输入自定义预览文字、应用或保存排版方案、查看「方案依据」以及保存 / 导入导出方案 JSON；
4. 终端字体：Claude Style 三字体模式下优先跟随界面字体，界面为默认时跟随正文；原生模式下跟随「正文 / 界面」。终端字号保留 DSH 原设置；
5. 右上角「配色」可切换主题色；「全部恢复默认」会恢复当前环境管理的字体和字号。

## Claude Style 与其他主题

- 未检测到 Claude Style 时，插件写入 DSH 原生的 `ui-theme` 字体设置（`textFontFamily` / `codeFontFamily` / `terminalFontFamily`）。
- 检测到 Claude Style 的设置条目时，插件会读取并写入它的 `fontProse` / `fontUi` / `fontCode`，让正文、界面与代码三套字体各自独立生效；同时清理原生文字回退并按界面优先同步终端字体。
- 其他会覆盖字体变量的第三方主题可能隐藏这些设置；请在该主题中选择跟随宿主的模式或在其内部另行调整。

## 配置

编辑插件包内的 `cordis.patch.yml`（改完重载 DSH 生效）：

```yaml
- insert:
    - id: font-picker
      name: dsh-font-picker
      config:
        scanSystemFonts: true   # 扫描平台字体目录
        extraFontDirs: []       # 额外字体目录（绝对路径）
```

## 平台字体目录

| 平台 | 扫描目录 |
| --- | --- |
| Windows | `%WINDIR%\Fonts`、`%LOCALAPPDATA%\Microsoft\Windows\Fonts` |
| macOS | `/System/Library/Fonts`、`/System/Library/Fonts/Supplemental`、`/Library/Fonts`、`~/Library/Fonts` |
| Linux | `~/.fonts`、`~/.local/share/fonts`、`/usr/local/share/fonts`、`/usr/share/fonts`（递归子目录） |

## 安全与隐私

- 仅在本机回环 HTTP 暴露三个 `/dsh-font-picker/*` 接口；不联网、无遥测。
- 字体读取只读本机字体目录。写入会修改 DSH 的 `textFontFamily` / `codeFontFamily` / `fontSize` / `codeFontSize` 并同步 `terminalFontFamily`；检测到 Claude Style 时还会写入其 `fontProse` / `fontUi` / `fontCode` 字体列表。终端字号由 DSH 原生设置管理，不由插件界面修改。
- 写入接口拒绝跨域请求；字体名必须存在于本机字体列表，内置方案兜底的通用字族（`serif` / `sans-serif` / `monospace`）除外；字号范围在 Host 与 Client 两端校验。
- 自定义方案、收藏、最近使用、预览文本与配色主题保存在浏览器 `localStorage`（仅 UI 偏好）。

## 开发

```bash
npm test
# 等价于
node --test "test/*.test.mjs"
```

结构：Host 半 `index.js`（字体扫描 / 设置写入 / 路由），Client 半 `client.js`（侧栏入口与字体中心页面）；`test/` 覆盖接口契约、页面渲染与包完整性；CI 见 [.github/workflows/ci.yml](.github/workflows/ci.yml)，发版流程见 [docs/RELEASING.md](docs/RELEASING.md)，贡献指南见 [CONTRIBUTING.md](CONTRIBUTING.md)，安全策略见 [SECURITY.md](SECURITY.md)。

## 文档

- [CHANGELOG](CHANGELOG.md)
- 插件详情文档：[docs/DETAIL.md](docs/DETAIL.md)

## 许可证

[MIT](LICENSE)
