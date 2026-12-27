# dsh-font-picker

[![npm version](https://img.shields.io/npm/v/dsh-font-picker.svg)](https://www.npmjs.com/package/dsh-font-picker) [![npm downloads](https://img.shields.io/npm/dm/dsh-font-picker.svg)](https://www.npmjs.com/package/dsh-font-picker)

[English](README.en.md) | 简体中文 | [日本語](README.ja.md)

DeepSeek Harness（DSH）的**字体中心**：左侧栏 `Aa` → 浏览本机已安装字体，统一管理正文 / 代码 / 终端的**字体与字号**，保存可复用的排版方案。所有修改写入 DSH **原生字体设置**（设置 → 通用 → 字体），不覆盖 CSS、不注入字体文件、不收集任何数据。

## 特性

- **字体与字号**：三个角色独立设置字体与字号（正文 10–22px、代码 10–16px、终端 10–20px），与原生设置完全同步。
- **排版方案 / 预设**：内置「默认 / 阅读 / 编程 / 紧凑」方案，一键应用三种角色的字体与字号；也可以把当前组合保存为自定义方案，支持命名、删除、JSON 导出与导入。
- **本机字体枚举**：解析 TTF / OTF / TTC 的 `name` 表与 OS/2 字重，显示真实字族名、本地化名（如 `LXGW WenKai（霞鹜文楷）`）、字重与来源；并发扫描，结果缓存 2 分钟。
- **可用性校验**：canvas 度量 + Windows 字体注册表兜底，避免写进无效字体名；当前字体失效时告警并可一键恢复默认。
- **好用的小功能**：搜索、来源筛选（全部 / 收藏 / 系统 / 用户 / 自定义）、字体收藏（☆）、最近使用、自定义预览文本与实时预览、中 / 英 / 日三语界面、键盘与读屏无障碍、窄屏适配。
- **跨平台**：Windows / macOS / Linux 的字体目录均会扫描；Windows 额外读取字体注册表。
- **兼容 DSH 0.4**：在 DSH 0.4.0-rc.1 上验证；原生字体设置字段与主题服务保持兼容。

## 环境要求

- DSH ≥ 0.2.2（自带原生字体设置；包内已声明 `engines.dsh`）
- Web profile（桌面版内置 Web UI）
- Windows / macOS / Linux；CI 会在三平台运行测试

## 安装

### 方式一：本地目录（推荐）

1. 从 GitHub Release 下载源码包，或 `git clone` 后解压；
2. 打开 DSH → **Plugins → Add plugin**，选择插件目录（含 `package.json`）；
3. 刷新页面，左侧栏出现 `Aa`。

### 方式二：npm

包名 `dsh-font-picker`。若你的 DSH 插件安装器支持 npm 安装 spec，可直接安装 `dsh-font-picker@latest`；否则先 `npm pack`，解压 tarball 后按方式一安装本地目录。

## 使用

1. 点左侧栏 `Aa` 打开「字体中心」；
2. 顶部三张角色卡（正文 / 界面、代码块、终端）显示当前字体与字号：点卡片切换当前角色，拖滑块调整字号，「恢复默认」重置该角色的字体与字号；
3. 在「排版方案」里点内置方案一键应用，或输入名称后「保存当前为方案」；自定义方案支持应用、删除、导出 JSON、导入 JSON；
4. 在「预览」里输入自己的预览文字，列表行和预览区实时用对应字体显示；
5. 在字体列表里搜索 / 筛选 / 收藏（☆）/ 点一行应用到当前角色；「最近使用」显示最近点过的 6 个字体；
6. 所有设置也能在「设置 → 通用 → 字体」里查看或修改。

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
- 字体读取只读本机字体目录；写入只修改 DSH 的 `textFontFamily` / `codeFontFamily` / `terminalFontFamily` 与 `fontSize` / `codeFontSize` / `terminalFontSize`。
- 写入接口拒绝跨域请求；字体名必须存在于本机字体列表，字号范围在 Host 与 Client 两端校验。
- 自定义方案、收藏、最近使用与预览文本保存在浏览器 `localStorage`（仅 UI 偏好）。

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

---

[![](https://img.shields.io/badge/powered_by-dsh-4D6BFE?style=flat-square&logo=deepseek&logoColor=white)](https://github.com/deepseek-ai/deepseek-harness)
