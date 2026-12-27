# 更新日志

版本从新到旧。

## 3.0.0

- **字体中心卡片化界面**：顶部角色卡片直接显示字体预览（DeepSeek / 探索未至之境）与当前字体。检测到 Claude Style 时显示「正文 / 界面 / 代码」三张卡片，其他环境显示「正文 / 界面」与「代码块」两张；点击整张卡片切换目标角色，不带下拉箭头。标题、卡片、更多设置与字体库共用同一居中内容宽度（最宽 1120px），三张卡片固定同一排、窄屏才堆叠；字体列表随整页滚动，无嵌套滚动条。字号、自定义预览文字与排版方案收进默认折叠的「更多设置」。
- **Claude Style 三字体集成**：直接读写 Claude Style 的 `fontProse` / `fontUi` / `fontCode`（正文 / 界面 / 代码），并同步 DSH 原生回退与终端字体；终端字体优先跟随界面，界面为默认时跟随正文。移除无效的独立终端字体选项，终端字号仍由 DSH 管理；未检测到 Claude Style 时回退到 DSH 原生「正文 / 界面」与「代码块」。
- **字号调节**：正文（10–22px）与代码（10–16px）字号滑块改为不受控的原生 range 输入——拖动时只移动原生滑块并即时刷新数值，不会在拖动中被重置，也不会重绘字体库；按住期间不写入，松手立即提交最终值，键盘调整停顿约 100ms 后提交；写入失败会还原并提示。支持单角色重置与全部恢复默认。提示区固定高度、常规写入不再切换全局忙碌态、选中态不改变字重，消除操作时的页面跳动与闪灰。
- **配色与动效**：四套带名称的配色（跟随 DSH / 青瓷 / 暖陶 / 莓果）在色点旁显示名称并高亮当前项；保留选中 / 悬停 / 提示过渡、面板入场动画与骨架闪烁动画，并尊重「减少动态效果」偏好。
- **字体库与发现体验**：当前角色使用中的字体自动置顶并标记，其余字体保持原顺序；支持搜索、来源筛选（全部 / 收藏 / 系统 / 用户 / 自定义）、字体收藏、最近使用、按角色区分的预览示例、本地化字族名（如 `LXGW WenKai（霞鹜文楷）`）、字重与来源显示，以及失效字体告警与一键恢复默认。中 / 英 / 日三语界面、键盘与读屏无障碍、窄屏适配。
- **排版方案 / 预设**：内置「默认 / 阅读 / 编程 / 紧凑」，每套标注正文 / 代码字号与选择依据；阅读方案在 Claude Style 模式下分别设置衬线正文、无衬线界面与等宽代码。字体按 Windows / macOS / Linux 常见字体顺序匹配，最后用通用字族兜底，缺少字体不会写入设置或清空当前选择。支持保存、应用、删除自定义方案与 JSON 导出 / 导入（保存在浏览器本地）。
- **Host 与兼容性**：`POST /dsh-font-picker/apply` 支持批量 patch（三个字体字段 + 三个字号字段）、单角色 `size` 与 Claude Style 的 `style` 补丁；校验字号范围、字段名、字体是否安装（含通用字族）及 Claude Style 名称字符。`GET /state` 返回 `fontSizes` 与 `style`，无原生字体设置时正确返回 503；`/fonts` 并发解析字体文件（最多 8 个，缓存 2 分钟）。Windows / macOS / Linux 字体目录跨平台扫描，Windows 额外读取字体注册表；在 DSH 0.4.0-rc.1 上验证，引擎范围保持 `>=0.2.2-rc.5`。
- **工程与测试**：三语 README、包描述与 locale 元数据同步更新；新增三字体状态 / 写入、原生回退、滑块防抖与松手提交、角色和预设同步等测试，共 53 项；CI 覆盖 Windows / macOS / Linux（Node 22/24），macOS 测试串行运行。

## 2.4.2

- Host 测试不再假设“非空字体列表一定伴随可读目录”，并把 Windows 字体注册表断言限定在 win32 平台；macOS 的 CI 失败由这些平台差异断言引起，现在测试只验证响应契约。
- 本地 27 项测试通过，Windows / macOS / Linux 三平台 CI 恢复全绿。

## 2.4.1

- 修复 `/dsh-font-picker/apply` 的处理顺序：现在先检查 settings 服务与 `ui-theme` 条目，再校验字体是否安装。没有原生字体设置的环境会正确返回 503，而不是因为字体不在本机而误报 422。
- CI 在 Windows / macOS / Linux 三平台恢复全绿（此前 macOS/Linux 的降级测试因处理顺序失败）。

## 2.4.0

- **跨平台字体发现**：Windows、macOS、Linux 分别扫描各自字体目录；Linux 递归扫描字体子目录；Windows 字体注册表兜底仍仅在 Windows 生效。
- **测试可移植**：Host 测试不再依赖特定本机字体；新增开源包检查（npm 元数据、LICENSE、CI、三语 README、机器路径隐私扫描）；GitHub Actions 矩阵覆盖 Windows / macOS / Linux × Node 22/24。
- **开源发布工程**：移除 `private`，加入 MIT `LICENSE`、npm 元数据与 `publishConfig`、`.gitignore`，README 提供中文（主）、英文、日文三版。
- npm 包名 `dsh-font-picker` 可用；包元数据指向 `github.com/Yukipedio/dsh-font-picker`，并发布到官方 npm registry。

## 2.3.0

- 测试移入包内（`test/`，`node --test "test/*.test.mjs"`），覆盖 Host 路由、原生设置往返、校验、跨域防护、Client 注册/渲染、筛选、最近使用与静态检查。
- 插件详情页：`meta.detail` + `docs/DETAIL.md` / `docs/DETAIL.zh.md`，配无文字的 640×300 `preview.svg`。
- 清单加固：`engines.dsh`、`scripts.test`，`files` 增加 `docs`、`CHANGELOG.md`。
- README 补充维护流程与详情资源说明。

## 2.2.1

- 修复角色页签显示 `role.undefined`、点页签后再点字体报 `role must be one of text, code, terminal` 的回归（角色 id 改为字符串数组后仍按对象读取）。
- 可用性判断增加 Windows 字体注册表兜底：canvas 探测不到但注册表已安装的字体（如 `Arial Rounded MT Bold`）不再被误标「本机不可用」。

## 2.2.0

- P2：中英双语客户端字典与跟随语言的侧栏标签、键盘焦点环与 ARIA 状态、来源筛选（全部/系统/用户/自定义）、最近使用、加载骨架屏，以及 ≤767px 窄屏布局。

## 2.1.0

- P1：基于 canvas 的可用性校验与本地化名回退、失效字体告警与一键恢复、写入时字族校验（422）、跨域写入拒绝（403）、`.ttc` 全部 face 解析、扫描诊断信息（`errors`、`scanned`、`faces`）。

## 2.0.0

- P0：原生设置架构。枚举本机已安装字体，并通过 Host `settings` 服务写入 `textFontFamily` / `codeFontFamily` / `terminalFontFamily`；移除 CSS `!important` 覆盖、localStorage 选择与字体文件服务。v1 选择在启动时一次性迁移。
