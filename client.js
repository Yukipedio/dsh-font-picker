/**
 * dsh-font-picker — Client half (v3.0, Font Center).
 *
 * Lists installed fonts, edits native font families AND sizes for text / code /
 * terminal, keeps favorites, recent picks, presets (built-in + user-defined,
 * import/export) and a custom preview text. All writes go through the native
 * DSH ui-theme settings; nothing overrides CSS.
 */
window.__ModuleLoader__.load({
  id: 'dsh-font-picker',
  factory: (require) => {
    const React = require('react')
    const h = React.createElement

    const API = '/dsh-font-picker'
    const LOCALE_NS = 'dsh-font-picker'
    const OLD_STORAGE_KEY = 'dsh-font-picker.selection.v1'
    const RECENT_KEY = 'dsh-font-picker.recent.v1'
    const FAVORITES_KEY = 'dsh-font-picker.favorites.v1'
    const PRESETS_KEY = 'dsh-font-picker.presets.v1'
    const PREVIEW_KEY = 'dsh-font-picker.preview.v1'
    const ROLES = ['text', 'code', 'terminal']
    const UI_ROLES = ['text', 'code']
    const STYLE_CARD_ROLES = ['text', 'ui', 'code']
    const STYLE_ROLE_MAP = { text: 'prose', ui: 'ui', code: 'code' }
    const ACCENT_KEY = 'dsh-font-picker.accent.v1'
    const ACCENTS = [
      { id: 'native', nameKey: 'accent.native', color: 'var(--dsw-alias-brand-primary)' },
      { id: 'jade', nameKey: 'accent.jade', color: '#17877a' },
      { id: 'amber', nameKey: 'accent.amber', color: '#a8641a' },
      { id: 'berry', nameKey: 'accent.berry', color: '#b34b78' },
    ]
    const FAMILY_FIELDS = { text: 'textFontFamily', code: 'codeFontFamily', terminal: 'terminalFontFamily' }
    const SIZE_FIELDS = { text: 'fontSize', code: 'codeFontSize', terminal: 'terminalFontSize' }
    const SIZE_SPECS = {
      text: { min: 10, max: 22, default: 14 },
      code: { min: 10, max: 16, default: 11 },
      terminal: { min: 10, max: 20, default: 13 },
    }
    const FALLBACK_BASES = ['monospace', 'serif', 'sans-serif']
    const SAMPLE_TEXT = 'mmmmmmmmmmlli 中文字体测试'
    const DEFAULT_PREVIEW = 'Aa 字 123'
    const GENERIC_FAMILIES = new Set(['serif', 'sans-serif', 'monospace', 'cursive', 'fantasy', 'system-ui', 'ui-serif', 'ui-sans-serif', 'ui-monospace', 'ui-rounded', 'emoji', 'math', 'fangsong', '-apple-system', 'blinkmacsystemfont'])

    /* ------------------------------------------------------------ locale */

    const DICT = {
      zh: {
        'title': '字体中心',
        'current.title': '当前排版',
        'current.family': '当前字体',
        'subtitle': "管理正文 / 界面与代码块的字体和字号，保存可复用的排版方案；终端字体会跟随正文 / 界面字体。",
        'role.group': '应用范围',
        'role.text': '正文 / 界面',
        'role.text.hint': "界面、会话正文与终端字体",
        'role.code': '代码块',
        'role.code.hint': '代码块、行内代码',
        'role.terminal': '终端',
        'role.terminal.hint': '侧栏终端',
        'size.label': '字号',
        'role.reset': '恢复默认',
        'tab.default': '默认字体',
        'search.placeholder': '搜索字体名称…',
        'search.label': '搜索字体',
        'library.title': '字体库',
        'library.target': '正在为「{role}」选择字体',
        'toolbar.count': '{shown} / {total} 款',
        'toolbar.refresh': '刷新列表',
        'toolbar.resetAll': '全部恢复默认',
        'filter.all': '全部',
        'filter.system': '系统',
        'filter.user': '用户',
        'filter.custom': '自定义',
        'filter.favorites': '收藏',
        'filter.label': '字体来源',
        'recents.label': '最近使用',
        'preview.title': '预览',
        'preview.label': '预览文本',
        'preview.placeholder': "输入预览文字，留空显示示例…",
        'presets.title': '排版方案',
        'presets.builtin': '内置方案',
        'presets.manage': '保存与导入导出',
        'presets.custom': '我的方案',
        'presets.apply': '应用',
        'presets.save': '保存当前为方案',
        'presets.namePlaceholder': '给当前组合起个名字…',
        'presets.delete': '删除',
        'presets.export': '导出方案',
        'presets.import': '导入方案',
        'presets.applied': '已应用方案：{name}',
        'presets.saved': '已保存方案：{name}',
        'presets.deleted': '已删除方案',
        'presets.exported': '方案已导出',
        'presets.imported': '已导入 {count} 个方案',
        'presets.importFailed': '导入失败：{error}',
        'presets.needName': '请先输入方案名称',
        'presets.missing': "部分字体未安装，已保留这些角色当前的字体",
        'presets.empty': '还没有自定义方案。调整好字体和字号后，展开「保存与导入导出」保存当前方案。',
        'preset.default': '默认',
        'preset.default.desc': "DSH 原生字体栈与默认字号",
        'preset.reading': '阅读',
        'preset.reading.desc': "衬线优先 · 正文 16px · 代码 12px",
        'preset.coding': '编程',
        'preset.coding.desc': "清晰无衬线 · 正文 14px · 代码 12px",
        'preset.compact': '紧凑',
        'preset.compact.desc': "系统无衬线 · 正文 13px · 代码 11px",
        'count.reading': '正在读取…',
        'list.label': '已安装字体列表',
        'row.unavailable': '本机不可用',
        'row.current': '使用中',
        'warning.missing': '当前「{role}」设置的字体「{family}」在本机未找到或无法解析，页面会回退到默认字体。',
        'notice.applied': '已写入「{role}」：{family}',
        'notice.resetRole': '「{role}」已恢复默认字体和字号',
        'notice.sizeApplied': '「{role}」字号已设为 {size}px',
        'notice.resetAll': "已全部恢复默认字体与字号",
        'notice.failed': '写入失败：{error}',
        'notice.refreshed': '字体列表已刷新',
        'notice.refreshFailed': '刷新失败：{error}',
        'error.load': '读取字体列表失败：{error}',
        'error.retry': '重试',
        'empty.noFonts': '没有找到已安装字体。',
        'empty.noMatch': '没有匹配「{query}」的字体。',
        'empty.noFilter': '当前筛选下没有字体。',
        'stats.base': '已扫描 {scanned} 个字体文件 · {count} 个字体族',
        'stats.errors': ' · {count} 个目录不可读',
        'note': "只列出本机已安装字体；所有修改写入 DSH 原生设置（设置 → 通用 → 字体），跨窗口共享并持久保存。代码建议选择等宽字体。",
        'weight.light': 'Light',
        'weight.regular': 'Regular',
        'weight.medium': 'Medium',
        'weight.semibold': 'SemiBold',
        'weight.bold': 'Bold',
        'weight.black': 'Black',
        'source.system': '系统',
        'source.user': '用户',
        'source.custom': '自定义目录',
        'aria.favorite': '收藏 {family}',
        'aria.unfavorite': '取消收藏 {family}',
        'aria.size': '{role}字号',
        'aria.presetApply': '应用方案 {name}',
        'aria.presetDelete': '删除方案 {name}',
        'sidebar': '字体',
        'role.text.follow': "终端字体会跟随这里的字体设置。",
        'preview.sample.text': "长文阅读，清晰而舒适。Aa Bb 123",
        'preview.sample.code': "const font = \"Aa 字体 123\"; // 0O1lI",
        'accent.label': "配色",
        'accent.native': "跟随 DSH",
        'accent.jade': "青瓷",
        'accent.amber': "暖陶",
        'accent.berry': "莓果",
        'presets.rationale': "方案依据",
        'presets.fallback': "内置方案按跨平台常见字体的顺序查找本机已安装项：Windows、macOS、Linux 的系统字体都会被尝试，最后以通用字族（serif / sans-serif / monospace）兜底；不会把缺少的字体写进设置。若仍无可用项，会保留你当前的字体并在提示中说明。",
        'preset.default.why': "恢复 DSH / 主题默认字体与默认字号（正文 14px、代码 11px），不依赖任何额外安装的字体，作为中性基线。",
        'preset.reading.why': "正文优先选择楷体或衬线字体（如霞鹜文楷、思源宋体、Noto Serif、宋体），字号 16px 比默认大 2px，适合长文连续阅读；界面字体保持清晰的无衬线，避免影响控件识别（DSH 原生模式正文 / 界面共用一个字段）。代码保持等宽并设为 12px，减少细小字符的辨认压力。",
        'preset.coding.why': "正文与界面采用清晰的无衬线字体（Inter、思源黑体、PingFang、微软雅黑等），正文保持默认 14px；代码使用等宽字体并设为 12px（比默认大 1px），便于区分 0/O、1/l/I 等易混字符。",
        'preset.compact.why': "正文与界面采用中性系统无衬线，正文 13px 只比默认小 1px，避免为了紧凑而牺牲可读性；代码回到 DSH 默认 11px，适合侧栏或小窗口等空间有限的环境。",
        'subtitle.styled': "为正文、界面与代码分别选择字体，保存可复用的排版方案；终端字体跟随界面字体（未设置时跟随正文）。",
        'role.prose': "正文字体",
        'role.ui': "界面字体",
        'role.codeStyled': "代码字体",
        'more.summary': "更多设置：字号、预览文字与方案",
        'size.text': "正文字号",
        'size.code': "代码字号",
        'preview.card': "DeepSeek\n探索未至之境",
      },
      en: {
        'title': 'Font Center',
        'current.title': 'Current setup',
        'current.family': 'Current font',
        'subtitle': "Manage the font families and sizes for text/UI and code, save reusable typography presets, and keep terminal fonts in sync with the text/UI font.",
        'role.group': 'Applies to',
        'role.text': 'Text / UI',
        'role.text.hint': "Interface, conversation text and terminal font",
        'role.code': 'Code',
        'role.code.hint': 'Code blocks and inline code',
        'role.terminal': 'Terminal',
        'role.terminal.hint': 'Sidebar terminal',
        'size.label': 'Size',
        'role.reset': 'Reset',
        'tab.default': 'Default font',
        'search.placeholder': 'Search font families…',
        'search.label': 'Search fonts',
        'library.title': 'Font library',
        'library.target': 'Choosing a font for {role}',
        'toolbar.count': '{shown} / {total}',
        'toolbar.refresh': 'Refresh',
        'toolbar.resetAll': 'Reset all',
        'filter.all': 'All',
        'filter.system': 'System',
        'filter.user': 'User',
        'filter.custom': 'Custom',
        'filter.favorites': 'Favorites',
        'filter.label': 'Font source',
        'recents.label': 'Recent',
        'preview.title': 'Preview',
        'preview.label': 'Preview text',
        'preview.placeholder': "Type preview text; leave empty for the sample…",
        'presets.title': 'Typography presets',
        'presets.builtin': 'Built-in',
        'presets.manage': 'Save, import & export',
        'presets.custom': 'My presets',
        'presets.apply': 'Apply',
        'presets.save': 'Save current as preset',
        'presets.namePlaceholder': 'Name this combination…',
        'presets.delete': 'Delete',
        'presets.export': 'Export',
        'presets.import': 'Import',
        'presets.applied': 'Applied preset: {name}',
        'presets.saved': 'Saved preset: {name}',
        'presets.deleted': 'Preset deleted',
        'presets.exported': 'Presets exported',
        'presets.imported': 'Imported {count} preset(s)',
        'presets.importFailed': 'Import failed: {error}',
        'presets.needName': 'Enter a preset name first',
        'presets.missing': "Some fonts are not installed; the current fonts were kept for those roles",
        'presets.empty': 'No custom presets yet. Tune fonts and sizes, then expand “Save, import & export” to save the current setup.',
        'preset.default': 'Default',
        'preset.default.desc': "Native DSH font stacks and default sizes",
        'preset.reading': 'Reading',
        'preset.reading.desc': "Serif first · text 16px · code 12px",
        'preset.coding': 'Coding',
        'preset.coding.desc': "Clean sans · text 14px · code 12px",
        'preset.compact': 'Compact',
        'preset.compact.desc': "System sans · text 13px · code 11px",
        'count.reading': 'Loading…',
        'list.label': 'Installed fonts',
        'row.unavailable': 'Unavailable',
        'row.current': 'In use',
        'warning.missing': 'The font “{family}” set for {role} cannot be found or resolved on this machine; the page falls back to the default font.',
        'notice.applied': 'Applied to {role}: {family}',
        'notice.resetRole': 'Reset the font and size for {role}',
        'notice.sizeApplied': '{role} size set to {size}px',
        'notice.resetAll': "All font families and sizes reset to defaults",
        'notice.failed': 'Write failed: {error}',
        'notice.refreshed': 'Font list refreshed',
        'notice.refreshFailed': 'Refresh failed: {error}',
        'error.load': 'Failed to load the font list: {error}',
        'error.retry': 'Retry',
        'empty.noFonts': 'No installed fonts were found.',
        'empty.noMatch': 'No font matches “{query}”.',
        'empty.noFilter': 'No fonts under the current filter.',
        'stats.base': 'Scanned {scanned} font files · {count} families',
        'stats.errors': ' · {count} unreadable folders',
        'note': "Only installed fonts are listed. All changes are written to DSH native settings (Settings → General → Fonts), shared by every window and persisted. Prefer a monospace font for code.",
        'weight.light': 'Light',
        'weight.regular': 'Regular',
        'weight.medium': 'Medium',
        'weight.semibold': 'SemiBold',
        'weight.bold': 'Bold',
        'weight.black': 'Black',
        'source.system': 'System',
        'source.user': 'User',
        'source.custom': 'Custom folder',
        'aria.favorite': 'Favorite {family}',
        'aria.unfavorite': 'Unfavorite {family}',
        'aria.size': '{role} size',
        'aria.presetApply': 'Apply preset {name}',
        'aria.presetDelete': 'Delete preset {name}',
        'sidebar': 'Fonts',
        'role.text.follow': "The terminal font follows this setting.",
        'preview.sample.text': "Read clearly and comfortably. Aa Bb 123",
        'preview.sample.code': "const font = \"Aa Font 123\"; // 0O1lI",
        'accent.label': "Accent",
        'accent.native': "Match DSH",
        'accent.jade': "Celadon",
        'accent.amber': "Amber",
        'accent.berry': "Berry",
        'presets.rationale': "Why these presets",
        'presets.fallback': "Built-in presets search installed fonts in a cross-platform order (common Windows, macOS and Linux families), then fall back to generic families (serif / sans-serif / monospace). A missing font is never written to settings. If nothing is available, the current font is kept and the notice says so.",
        'preset.default.why': "Restores DSH/theme default fonts and sizes (14px text, 11px code), with no extra fonts required; a neutral baseline.",
        'preset.reading.why': "Prose prefers a kai or serif face (LXGW WenKai, Source Han Serif, Noto Serif, Songti) at 16px, 2px above the default, for continuous long-form reading. Interface text stays a clear sans-serif so controls remain easy to recognise (DSH native mode shares one text/UI field). Code stays monospace at 12px to ease distinguishing small glyphs.",
        'preset.coding.why': "Prose and interface use a clear sans-serif (Inter, Source Han Sans, PingFang, Microsoft YaHei, etc.) at the default 14px. Code uses a monospace face at 12px, 1px above default, for clearer 0/O and 1/l/I distinction.",
        'preset.compact.why': "Prose and interface use a neutral system sans at 13px, only 1px below default, so compactness does not cost legibility. Code returns to the DSH default 11px; suited to narrow sidebars or small windows.",
        'subtitle.styled': "Choose fonts separately for prose, interface and code, and save reusable presets. The terminal follows the interface font, or prose when interface is default.",
        'role.prose': "Prose font",
        'role.ui': "Interface font",
        'role.codeStyled': "Code font",
        'more.summary': "More settings: sizes, preview text & presets",
        'size.text': "Text size",
        'size.code': "Code size",
        'preview.card': "DeepSeek\nExplore the unknown",
      },
      ja: {
        'title': 'フォントセンター',
        'current.title': '現在の設定',
        'current.family': '現在のフォント',
        'subtitle': "本文 / UI とコードのフォントとサイズを管理し、再利用可能なプリセットを保存できます。ターミナルのフォントは本文 / UI のフォントに追従します。",
        'role.group': '適用範囲',
        'role.text': '本文 / UI',
        'role.text.hint': "UI、会話本文、ターミナルのフォント",
        'role.code': 'コード',
        'role.code.hint': 'コードブロックとインラインコード',
        'role.terminal': 'ターミナル',
        'role.terminal.hint': 'サイドバーのターミナル',
        'size.label': 'サイズ',
        'role.reset': 'リセット',
        'tab.default': 'デフォルトフォント',
        'search.placeholder': 'フォント名を検索…',
        'search.label': 'フォントを検索',
        'library.title': 'フォントライブラリ',
        'library.target': '「{role}」に適用するフォントを選択中',
        'toolbar.count': '{shown} / {total} 件',
        'toolbar.refresh': '一覧を更新',
        'toolbar.resetAll': 'すべてリセット',
        'filter.all': 'すべて',
        'filter.system': 'システム',
        'filter.user': 'ユーザー',
        'filter.custom': 'カスタム',
        'filter.favorites': 'お気に入り',
        'filter.label': 'フォントの取得元',
        'recents.label': '最近使用',
        'preview.title': 'プレビュー',
        'preview.label': 'プレビュー文字',
        'preview.placeholder': "プレビュー文字を入力（空欄でサンプル表示）…",
        'presets.title': 'タイポグラフィプリセット',
        'presets.builtin': '組み込み',
        'presets.manage': '保存・インポート・エクスポート',
        'presets.custom': 'マイプリセット',
        'presets.apply': '適用',
        'presets.save': '現在の設定を保存',
        'presets.namePlaceholder': 'この組み合わせに名前を付ける…',
        'presets.delete': '削除',
        'presets.export': 'エクスポート',
        'presets.import': 'インポート',
        'presets.applied': 'プリセットを適用しました：{name}',
        'presets.saved': 'プリセットを保存しました：{name}',
        'presets.deleted': 'プリセットを削除しました',
        'presets.exported': 'プリセットをエクスポートしました',
        'presets.imported': '{count} 件のプリセットをインポートしました',
        'presets.importFailed': 'インポートに失敗しました：{error}',
        'presets.needName': '先にプリセット名を入力してください',
        'presets.missing': "未インストールのフォントがあるため、その役割の現在のフォントを保持しました",
        'presets.empty': 'カスタムプリセットはまだありません。フォントとサイズを調整して「保存・インポート・エクスポート」を開き、現在の設定を保存してください。',
        'preset.default': 'デフォルト',
        'preset.default.desc': "DSH 標準フォントスタックと既定サイズ",
        'preset.reading': '読書',
        'preset.reading.desc': "セリフ優先 · 本文 16px · コード 12px",
        'preset.coding': 'コーディング',
        'preset.coding.desc': "明快なサンセリフ · 本文 14px · コード 12px",
        'preset.compact': 'コンパクト',
        'preset.compact.desc': "システムサンセリフ · 本文 13px · コード 11px",
        'count.reading': '読み込み中…',
        'list.label': 'インストール済みフォント一覧',
        'row.unavailable': '利用不可',
        'row.current': '使用中',
        'warning.missing': '「{role}」に設定されているフォント「{family}」がこのマシンで見つからないか解決できません。デフォルトフォントに戻ります。',
        'notice.applied': '「{role}」に適用しました：{family}',
        'notice.resetRole': '「{role}」のフォントとサイズをリセットしました',
        'notice.sizeApplied': '「{role}」のサイズを {size}px に設定しました',
        'notice.resetAll': "すべてのフォントとサイズをデフォルトに戻しました",
        'notice.failed': '書き込みに失敗しました：{error}',
        'notice.refreshed': 'フォント一覧を更新しました',
        'notice.refreshFailed': '更新に失敗しました：{error}',
        'error.load': 'フォント一覧の読み込みに失敗しました：{error}',
        'error.retry': '再試行',
        'empty.noFonts': 'インストール済みのフォントが見つかりません。',
        'empty.noMatch': '「{query}」に一致するフォントがありません。',
        'empty.noFilter': '現在のフィルターに一致するフォントがありません。',
        'stats.base': 'フォントファイル {scanned} 件を走査 · {count} ファミリー',
        'stats.errors': ' · 読み取れないフォルダー {count} 件',
        'note': "インストール済みフォントのみ表示します。変更はすべて DSH の標準設定（設定 → 一般 → フォント）に書き込まれ、ウィンドウ間で共有され永続化されます。コードには等幅フォントをお勧めします。",
        'weight.light': 'Light',
        'weight.regular': 'Regular',
        'weight.medium': 'Medium',
        'weight.semibold': 'SemiBold',
        'weight.bold': 'Bold',
        'weight.black': 'Black',
        'source.system': 'システム',
        'source.user': 'ユーザー',
        'source.custom': 'カスタムフォルダー',
        'aria.favorite': '{family} をお気に入りに追加',
        'aria.unfavorite': '{family} をお気に入りから削除',
        'aria.size': '{role}のサイズ',
        'aria.presetApply': 'プリセット {name} を適用',
        'aria.presetDelete': 'プリセット {name} を削除',
        'sidebar': 'フォント',
        'role.text.follow': "ターミナルのフォントはこの設定に追従します。",
        'preview.sample.text': "読みやすく、心地よく。Aa Bb 123",
        'preview.sample.code': "const font = \"Aa 書体 123\"; // 0O1lI",
        'accent.label': "配色",
        'accent.native': "DSH に合わせる",
        'accent.jade': "青磁",
        'accent.amber': "琥珀",
        'accent.berry': "ベリー",
        'presets.rationale': "プリセットの根拠",
        'presets.fallback': "組み込みプリセットは、Windows・macOS・Linux で一般的なフォントを優先順に探し、最後に汎用ファミリー（serif / sans-serif / monospace）へフォールバックします。見つからないフォントを設定へ書き込むことはありません。利用できる候補がない場合は現在のフォントを保持し、通知でお知らせします。",
        'preset.default.why': "DSH / テーマ標準のフォントと既定サイズ（本文 14px、コード 11px）に戻します。追加フォントは不要で、中立的な基準になります。",
        'preset.reading.why': "本文には楷書体またはセリフ体（霞鹜文楷、思源宋体、Noto Serif、宋体など）を優先し、既定より 2px 大きい 16px に設定します。長文の連続読書に適しています。UI は読みやすいサンセリフのままにして操作性を保ちます（DSH 標準モードでは本文 / UI が 1 つのフィールドを共有します）。コードは等幅を保ち 12px にして、小さい文字の判別負担を軽減します。",
        'preset.coding.why': "本文と UI には読みやすいサンセリフ（Inter、思源黒体、PingFang、Microsoft YaHei など）を既定の 14px で使用します。コードは等幅フォントを 12px（既定より 1px 大）にし、0/O や 1/l/I の判別を助けます。",
        'preset.compact.why': "本文と UI には中立なシステムサンセリフを 13px（既定より 1px 小さいだけ）で使い、コンパクトさのために可読性を犠牲にしません。コードは DSH 既定の 11px に戻し、狭いサイドバーや小さいウィンドウに向きます。",
        'subtitle.styled': "本文・UI・コードごとにフォントを選択し、再利用可能なプリセットを保存できます。ターミナルのフォントは UI フォントに追従し、UI が既定のときは本文に追従します。",
        'role.prose': "本文フォント",
        'role.ui': "UI フォント",
        'role.codeStyled': "コードフォント",
        'more.summary': "詳細設定：サイズ・プレビュー文字・プリセット",
        'size.text': "本文サイズ",
        'size.code': "コードサイズ",
        'preview.card': "DeepSeek\n未知を探究する",
      },
    }

    let translate = (key) => key
    const format = (template, vars) => String(template).replace(/\{(\w+)\}/gu, (match, name) => {
      const value = vars && vars[name]
      return value === undefined || value === null ? match : String(value)
    })
    const t = (key, vars) => format(translate(key), vars)

    /* ------------------------------------------------------------- state */

    let clientContext = null
    let current = {
      families: { text: '', code: '', terminal: '' },
      sizes: { text: 14, code: 11, terminal: 13 },
    }
    let currentStyle = { available: false, prose: '', ui: '', code: '' }
    const listeners = new Set()
    const emit = () => {
      for (const listener of Array.from(listeners)) {
        try {
          listener()
        } catch {}
      }
    }
    const subscribe = (listener) => {
      listeners.add(listener)
      return () => listeners.delete(listener)
    }
    const snapshotState = () => ({
      families: { ...current.families },
      sizes: { ...current.sizes },
      claude: { ...currentStyle },
    })
    const clampSize = (role, value) => {
      const spec = SIZE_SPECS[role] || SIZE_SPECS.text
      const number = Number(value)
      if (!Number.isFinite(number)) return spec.default
      return Math.min(spec.max, Math.max(spec.min, Math.round(number)))
    }
    const syncFromTheme = () => {
      try {
        const snapshot = clientContext === null ? null : clientContext.theme.getTheme()
        const families = snapshot && snapshot.fontFamilies ? snapshot.fontFamilies : {}
        const sizes = snapshot && snapshot.fontSizes ? snapshot.fontSizes : {}
        current = {
          families: {
            text: typeof families.text === 'string' ? families.text : '',
            code: typeof families.code === 'string' ? families.code : '',
            terminal: typeof families.terminal === 'string' ? families.terminal : '',
          },
          sizes: {
            text: sizes.text === undefined ? SIZE_SPECS.text.default : clampSize('text', sizes.text),
            code: sizes.code === undefined ? SIZE_SPECS.code.default : clampSize('code', sizes.code),
            terminal: sizes.terminal === undefined ? SIZE_SPECS.terminal.default : clampSize('terminal', sizes.terminal),
          },
        }
      } catch {
        current = {
          families: { text: '', code: '', terminal: '' },
          sizes: { text: 14, code: 11, terminal: 13 },
        }
      }
      emit()
    }
    const firstFamily = (list) => {
      if (typeof list !== 'string') return ''
      const first = list.split(',')[0] || ''
      return first.replace(/^[\s"']+|[\s"']+$/gu, '').trim()
    }
    /* -------------------------------------------------------- storage */

    const readRecents = () => {
      try {
        const raw = JSON.parse(localStorage.getItem(RECENT_KEY) || '[]')
        return Array.isArray(raw) ? raw.filter((item) => typeof item === 'string' && item !== '').slice(0, 6) : []
      } catch { return [] }
    }
    const writeRecents = (list) => { try { localStorage.setItem(RECENT_KEY, JSON.stringify(list)) } catch {} }
    const readFavorites = () => {
      try {
        const raw = JSON.parse(localStorage.getItem(FAVORITES_KEY) || '[]')
        return Array.isArray(raw) ? Array.from(new Set(raw.filter((item) => typeof item === 'string' && item !== ''))) : []
      } catch { return [] }
    }
    const writeFavorites = (list) => { try { localStorage.setItem(FAVORITES_KEY, JSON.stringify(list)) } catch {} }
    const normalizePreset = (raw, fallbackIndex) => {
      if (raw === null || typeof raw !== 'object') return null
      const name = typeof raw.name === 'string' ? raw.name.trim() : ''
      if (name === '') return null
      const families = raw.fontFamilies && typeof raw.fontFamilies === 'object' ? raw.fontFamilies : {}
      const sizes = raw.fontSizes && typeof raw.fontSizes === 'object' ? raw.fontSizes : {}
      return {
        id: typeof raw.id === 'string' && raw.id !== '' ? raw.id : 'preset-' + Date.now() + '-' + (fallbackIndex || 0),
        name: name.slice(0, 80),
        fontFamilies: {
          text: typeof families.text === 'string' ? families.text : '',
          ui: typeof families.ui === 'string' ? families.ui : '',
          code: typeof families.code === 'string' ? families.code : '',
          terminal: typeof families.terminal === 'string' ? families.terminal : '',
        },
        fontSizes: {
          text: clampSize('text', sizes.text === undefined ? SIZE_SPECS.text.default : sizes.text),
          code: clampSize('code', sizes.code === undefined ? SIZE_SPECS.code.default : sizes.code),
          terminal: clampSize('terminal', sizes.terminal === undefined ? SIZE_SPECS.terminal.default : sizes.terminal),
        },
      }
    }
    const readPresets = () => {
      try {
        const raw = JSON.parse(localStorage.getItem(PRESETS_KEY) || '[]')
        if (!Array.isArray(raw)) return []
        return raw.map((item, index) => normalizePreset(item, index)).filter(Boolean).slice(0, 50)
      } catch { return [] }
    }
    const writePresets = (list) => { try { localStorage.setItem(PRESETS_KEY, JSON.stringify(list)) } catch {} }
    const readPreviewText = () => {
      try { return typeof localStorage.getItem(PREVIEW_KEY) === 'string' ? localStorage.getItem(PREVIEW_KEY) : '' } catch { return '' }
    }
    const writePreviewText = (value) => { try { localStorage.setItem(PREVIEW_KEY, value) } catch {} }
    const readAccent = () => {
      try { const raw = localStorage.getItem(ACCENT_KEY); return ACCENTS.some((item) => item.id === raw) ? raw : 'native' } catch { return 'native' }
    }
    const writeAccent = (value) => { try { localStorage.setItem(ACCENT_KEY, value) } catch {} }

    const PRESET_TEXT_SERIF = ['LXGW WenKai', 'LXGW WenKai Screen', 'Source Han Serif SC', 'Source Han Serif CN', 'Source Han Serif', 'Noto Serif CJK SC', 'Noto Serif SC', 'Songti SC', 'STSong', 'SimSun', 'NSimSun', 'KaiTi', 'Kaiti SC', 'Georgia', 'serif']
    const PRESET_TEXT_SANS = ['Inter', 'Anthropic Sans', 'Segoe UI', 'SF Pro Text', 'PingFang SC', 'Microsoft YaHei', 'Noto Sans SC', 'Noto Sans CJK SC', 'Source Han Sans SC', 'Roboto', 'Helvetica Neue', 'Arial', 'HarmonyOS Sans SC', 'sans-serif']
    const PRESET_CODE_MONO = ['JetBrains Mono', 'Cascadia Code', 'Cascadia Mono', 'Anthropic Mono', 'SF Mono', 'Menlo', 'Consolas', 'DejaVu Sans Mono', 'Liberation Mono', 'Noto Sans Mono', 'Fira Code', 'Courier New', 'monospace']
    const BUILTIN_PRESETS = [
      { id: 'default', nameKey: 'preset.default', descKey: 'preset.default.desc', whyKey: 'preset.default.why', families: { text: [''], ui: [''], code: [''] }, sizes: { text: 14, code: 11 } },
      { id: 'reading', nameKey: 'preset.reading', descKey: 'preset.reading.desc', whyKey: 'preset.reading.why', families: { text: PRESET_TEXT_SERIF, ui: PRESET_TEXT_SANS, code: PRESET_CODE_MONO }, sizes: { text: 16, code: 12 } },
      { id: 'coding', nameKey: 'preset.coding', descKey: 'preset.coding.desc', whyKey: 'preset.coding.why', families: { text: PRESET_TEXT_SANS, ui: PRESET_TEXT_SANS, code: PRESET_CODE_MONO }, sizes: { text: 14, code: 12 } },
      { id: 'compact', nameKey: 'preset.compact', descKey: 'preset.compact.desc', whyKey: 'preset.compact.why', families: { text: PRESET_TEXT_SANS, ui: PRESET_TEXT_SANS, code: PRESET_CODE_MONO }, sizes: { text: 13, code: 11 } },
    ]

    /* --------------------------------------------------- font availability */

    let measureContext
    const getMeasureContext = () => {
      if (measureContext !== undefined) return measureContext
      measureContext = null
      try {
        if (typeof document !== 'undefined' && typeof document.createElement === 'function') {
          const canvas = document.createElement('canvas')
          const context = canvas && typeof canvas.getContext === 'function' ? canvas.getContext('2d') : null
          if (context && typeof context.measureText === 'function') measureContext = context
        }
      } catch { measureContext = null }
      return measureContext
    }
    const cssFamily = (name) => '"' + String(name).replace(/["'\\]/gu, '') + '"'
    const familyResolves = (family) => {
      const context = getMeasureContext()
      if (context === null) return true
      const quoted = cssFamily(family)
      for (const base of FALLBACK_BASES) {
        try {
          context.font = '16px ' + base
          const plain = context.measureText(SAMPLE_TEXT).width
          context.font = '16px ' + quoted + ', ' + base
          const withFamily = context.measureText(SAMPLE_TEXT).width
          if (Math.abs(withFamily - plain) > 0.01) return true
        } catch { return true }
      }
      return false
    }
    const detectFont = (font) => {
      if (familyResolves(font.family)) return { available: true, use: font.family, fallback: false }
      if (typeof font.zh === 'string' && font.zh !== '' && familyResolves(font.zh)) return { available: true, use: font.zh, fallback: true }
      if (font.registered === true) return { available: true, use: font.family, fallback: false }
      return { available: false, use: font.family, fallback: false }
    }

    const normalizeStyle = (style) => ({
      available: style !== null && typeof style === 'object' && style.available === true,
      prose: style !== null && typeof style === 'object' && typeof style.prose === 'string' ? style.prose : '',
      ui: style !== null && typeof style === 'object' && typeof style.ui === 'string' ? style.ui : '',
      code: style !== null && typeof style === 'object' && typeof style.code === 'string' ? style.code : '',
    })
    const applyFromResponse = (data) => {
      let changed = false
      if (data && data.fontFamilies && typeof data.fontFamilies === 'object') {
        current = {
          ...current,
          families: {
            text: typeof data.fontFamilies.text === 'string' ? data.fontFamilies.text : current.families.text,
            code: typeof data.fontFamilies.code === 'string' ? data.fontFamilies.code : current.families.code,
            terminal: typeof data.fontFamilies.terminal === 'string' ? data.fontFamilies.terminal : current.families.terminal,
          },
          sizes: data.fontSizes && typeof data.fontSizes === 'object' ? {
            text: data.fontSizes.text === undefined ? current.sizes.text : clampSize('text', data.fontSizes.text),
            code: data.fontSizes.code === undefined ? current.sizes.code : clampSize('code', data.fontSizes.code),
            terminal: data.fontSizes.terminal === undefined ? current.sizes.terminal : clampSize('terminal', data.fontSizes.terminal),
          } : current.sizes,
        }
        changed = true
      }
      if (data && data.style && typeof data.style === 'object') {
        currentStyle = normalizeStyle(data.style)
        changed = true
      }
      if (changed) emit()
    }
    const loadStyleState = () => fetch(API + '/state', { cache: 'no-store' })
      .then((response) => response.ok ? response.json() : null)
      .then((data) => {
        if (data !== null && data.style && typeof data.style === 'object') {
          currentStyle = normalizeStyle(data.style)
          emit()
        }
      })
      .catch(() => {})
    const applyPatch = async (patch) => {
      const response = await fetch(API + '/apply', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ patch }),
      })
      let data = {}
      try { data = await response.json() } catch {}
      if (!response.ok || data.ok !== true) throw new Error(data.error || ('HTTP ' + response.status))
      applyFromResponse(data)
      return data
    }
    const migrateFromV1 = async () => {
      let raw = null
      try { raw = localStorage.getItem(OLD_STORAGE_KEY) } catch { return }
      if (raw === null) return
      let old
      try { old = JSON.parse(raw) } catch { try { localStorage.removeItem(OLD_STORAGE_KEY) } catch {}; return }
      if (!old || !Array.isArray(old.roles)) { try { localStorage.removeItem(OLD_STORAGE_KEY) } catch {}; return }
      let installed = []
      try {
        const response = await fetch(API + '/fonts', { cache: 'no-store' })
        if (response.ok) { const data = await response.json(); installed = Array.isArray(data.families) ? data.families : [] }
      } catch {}
      const match = installed.find((font) => Array.isArray(font.files) && font.files.includes(old.file))
      if (match === undefined) { try { localStorage.removeItem(OLD_STORAGE_KEY) } catch {}; return }
      const target = detectFont(match).use
      let attempted = 0
      let failed = 0
      for (const oldRole of old.roles) {
        if (!UI_ROLES.includes(oldRole)) continue
        if (firstFamily(current.families[oldRole]) !== '') continue
        attempted += 1
        const patch = oldRole === 'text'
          ? { [FAMILY_FIELDS.text]: target, [FAMILY_FIELDS.terminal]: target }
          : { [FAMILY_FIELDS.code]: target }
        try { await applyPatch(patch) } catch { failed += 1 }
      }
      if (attempted === 0 || failed === 0) { try { localStorage.removeItem(OLD_STORAGE_KEY) } catch {} }
    }

    /* --------------------------------------------------------------- view */

    const CSS = [
      '.dfp-page{display:flex;flex-direction:column;height:100%;min-height:0;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);--dfp-accent:var(--dsw-alias-brand-primary);--dfp-accent-ink:var(--dsw-alias-label-primary);--dfp-accent-ink:color-mix(in srgb,var(--dfp-accent) 72%,var(--dsw-alias-label-primary));--dfp-accent-soft:var(--dsw-alias-bg-layer-2);--dfp-accent-soft:color-mix(in srgb,var(--dfp-accent) 11%,transparent);--dfp-accent-line:var(--dsw-alias-border-l2);--dfp-accent-line:color-mix(in srgb,var(--dfp-accent) 38%,transparent)}',
      '.dfp-page[data-accent=jade]{--dfp-accent:#17877a}',
      '.dfp-page[data-accent=amber]{--dfp-accent:#a8641a}',
      '.dfp-page[data-accent=berry]{--dfp-accent:#b34b78}',
      '.dfp-header{flex:none;padding:18px 24px 12px;border-bottom:.5px solid var(--dsw-alias-border-l1)}',
      '.dfp-headerRow{display:flex;align-items:flex-start;justify-content:space-between;gap:10px 16px;flex-wrap:wrap;width:100%;max-width:1120px;margin:0 auto;box-sizing:border-box}',
      '.dfp-headerText{min-width:0;flex:1 1 320px}',
      '.dfp-headerActions{display:flex;align-items:center;justify-content:flex-end;gap:8px;flex-wrap:wrap;flex:none}',
      '.dfp-title{margin:0;font-size:20px;line-height:28px;font-weight:600;letter-spacing:-.01em}',
      '.dfp-sub{margin:3px 0 0;font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary)}',
      '.dfp-accentPicker{display:flex;align-items:center;gap:2px;flex-wrap:wrap;justify-content:flex-end}',
      '.dfp-accentLabel{font-size:11px;line-height:16px;color:var(--dsw-alias-label-secondary);margin-right:2px}',
      '.dfp-accentSwatch{display:inline-flex;align-items:center;gap:4px;height:24px;padding:2px 6px;border:0;border-radius:999px;background:transparent;color:var(--dsw-alias-label-secondary);font:inherit;font-size:11px;line-height:16px;font-weight:500;cursor:pointer;white-space:nowrap}',
      '.dfp-accentSwatch:hover{background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary)}',
      '.dfp-accentSwatch[aria-pressed=true]{background:var(--dfp-accent-soft);color:var(--dfp-accent-ink)}',
      '.dfp-accentDot{display:block;flex:none;width:10px;height:10px;border-radius:50%;background:var(--dfp-swatch);box-shadow:inset 0 0 0 1px rgba(0,0,0,.12)}',
      '.dfp-accentName{display:inline}',
      '.dfp-notice{flex:none;font-size:12px;line-height:18px;height:18px;width:100%;max-width:1120px;margin:4px auto 0;box-sizing:border-box;color:var(--dsw-alias-label-secondary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.dfp-notice[data-tone=error]{color:var(--dsw-alias-state-error-primary)}',
      '.dfp-notice[data-tone=warn]{color:var(--dsw-alias-state-warn-primary)}',
      '.dfp-notice:not(:empty){animation:dfp-noticeIn .2s ease-out}',
      '.dfp-body{flex:1;min-height:0;overflow:auto;display:flex;flex-direction:column;gap:14px;padding:16px 24px 28px;max-width:none;box-sizing:border-box;width:100%}',
      '.dfp-body > *{width:100%;max-width:1120px;margin-left:auto;margin-right:auto;box-sizing:border-box}',
      '.dfp-top{display:flex;flex-direction:column;gap:10px;width:100%;box-sizing:border-box;animation:dfp-enter .24s ease-out both}',
      '.dfp-roleCards{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;width:100%}',
      '.dfp-roleCards[data-count="2"]{grid-template-columns:repeat(2,minmax(0,1fr));max-width:760px;margin:0 auto}',
      '.dfp-roleCard{appearance:none;display:flex;flex-direction:column;gap:10px;min-width:0;padding:10px;border:.5px solid var(--dsw-alias-border-l1);border-radius:16px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font:inherit;text-align:left;cursor:pointer;box-sizing:border-box;box-shadow:0 1px 2px rgba(15,23,42,.03)}',
      '.dfp-roleCard:hover{border-color:var(--dfp-accent-line);box-shadow:0 4px 14px rgba(15,23,42,.07);transform:translateY(-1px)}',
      '.dfp-roleCard[aria-pressed=true]{border-color:var(--dfp-accent-line);box-shadow:0 0 0 1.5px var(--dfp-accent-line),0 4px 14px rgba(15,23,42,.06)}',
      '.dfp-roleCard:active{transform:translateY(0)}',
      '.dfp-rolePreviewBox{display:flex;flex-direction:column;justify-content:center;gap:3px;min-height:88px;padding:14px 16px;border:.5px solid var(--dsw-alias-border-l1);border-radius:12px;background:var(--dsw-alias-bg-layer-1);box-sizing:border-box;overflow:hidden}',
      '.dfp-rolePreviewTitle{display:block;font-size:18px;line-height:26px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.dfp-rolePreviewSub{display:block;font-size:15px;line-height:22px;font-weight:400;color:var(--dsw-alias-label-secondary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.dfp-roleMeta{display:flex;flex-direction:column;gap:3px;padding:0 4px 2px;min-width:0}',
      '.dfp-roleName{display:block;font-size:12px;line-height:18px;font-weight:600;color:var(--dsw-alias-label-primary)}',
      '.dfp-roleCurrent{display:flex;align-items:center;justify-content:space-between;gap:8px;min-width:0;font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary)}',
      '.dfp-roleCurrentText{min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.dfp-roleCard[aria-pressed=true] .dfp-roleCurrent{color:var(--dfp-accent-ink)}',
      '.dfp-warning{display:flex;align-items:flex-start;justify-content:space-between;gap:10px;flex:none;border:.5px solid var(--dsw-alias-state-error-primary);border-radius:var(--dsw-radius-md,12px);padding:9px 10px;background:var(--dsw-alias-bg-layer-1);font-size:12px;line-height:18px}',
      '.dfp-warningText{color:var(--dsw-alias-state-error-primary);min-width:0;flex:1}',
      '.dfp-library{display:flex;flex-direction:column;gap:10px;width:100%;min-width:0;box-sizing:border-box;border:.5px solid var(--dsw-alias-border-l1);border-radius:var(--dsw-radius-lg,16px);background:var(--dsw-alias-bg-layer-1);box-shadow:0 1px 2px rgba(15,23,42,.03);padding:14px 16px 12px;flex:none;animation:dfp-enter .26s ease-out both}',
      '.dfp-library > *{flex:none}',
      '.dfp-libraryHead{display:flex;align-items:flex-start;justify-content:space-between;gap:10px;flex-wrap:wrap}',
      '.dfp-libraryHeading{display:flex;align-items:baseline;gap:8px;min-width:0}',
      '.dfp-libraryActions{display:flex;align-items:center;gap:4px;flex-wrap:wrap}',
      '.dfp-sectionTitle{margin:0;font-size:13px;line-height:20px;font-weight:600;color:var(--dsw-alias-label-primary)}',
      '.dfp-toolbarInfo{font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary);white-space:nowrap}',
      '.dfp-target{font-size:12px;line-height:20px;color:var(--dfp-accent-ink);min-width:0}',
      '.dfp-toolbar{display:flex;align-items:center;gap:8px;min-width:0}',
      '.dfp-search{flex:1 1 220px;min-width:0;box-sizing:border-box;height:32px;padding:0 10px;font:inherit;font-size:13px;border:.5px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-sm,8px);background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);outline:none}',
      '.dfp-filters{display:flex;flex-wrap:wrap;align-items:center;gap:2px}',
      '.dfp-filter{font:inherit;font-size:12px;line-height:18px;font-weight:500;padding:4px 10px;border-radius:999px;border:0;background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer}',
      '.dfp-filter:hover{background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary)}',
      '.dfp-filter[aria-pressed=true]{background:var(--dfp-accent-soft);color:var(--dfp-accent-ink)}',
      '.dfp-recents{display:flex;flex-wrap:wrap;align-items:center;gap:2px}',
      '.dfp-recentLabel{font-size:11px;line-height:16px;color:var(--dsw-alias-label-secondary);margin-right:4px}',
      '.dfp-recent{font:inherit;font-size:12px;line-height:18px;padding:3px 7px;border-radius:6px;border:0;background:transparent;color:var(--dsw-alias-label-primary);cursor:pointer}',
      '.dfp-recent:hover{background:var(--dsw-alias-bg-layer-2)}',
      '.dfp-list{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:6px;align-content:start;padding:2px 2px 6px;min-height:0}',
      '.dfp-list > *{min-width:0}',
      '.dfp-rowWrap{position:relative;display:flex;align-items:flex-start;min-width:0;border-radius:var(--dsw-radius-md,12px);flex:none}',
      '.dfp-row{display:flex;flex-direction:column;align-items:flex-start;gap:3px;width:100%;min-width:0;padding:10px 34px 9px 11px;border:0;border-radius:var(--dsw-radius-md,12px);background:transparent;color:inherit;text-align:left;cursor:pointer;font:inherit;box-sizing:border-box}',
      '.dfp-row:hover:not(:disabled){background:var(--dsw-alias-bg-layer-2)}',
      '.dfp-row:disabled{cursor:default;opacity:.55}',
      '.dfp-rowWrap[data-current=true]{background:var(--dfp-accent-soft);box-shadow:inset 0 0 0 .5px var(--dfp-accent-line)}',
      '.dfp-star{position:absolute;top:4px;right:4px;flex:none;border:0;background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer;font-size:15px;line-height:20px;padding:3px 5px;border-radius:var(--dsw-radius-sm,8px)}',
      '.dfp-star:hover{background:var(--dsw-alias-bg-layer-2)}',
      '.dfp-star[aria-pressed=true]{color:var(--dsw-alias-state-warn-primary)}',
      '.dfp-preview{display:block;max-width:100%;width:100%;font-size:20px;line-height:28px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--dsw-alias-label-primary)}',
      '.dfp-rowText{display:flex;flex-direction:column;gap:1px;min-width:0;width:100%}',
      '.dfp-rowName{font-size:12px;line-height:18px;font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.dfp-rowMeta{font-size:11px;line-height:16px;color:var(--dsw-alias-label-secondary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.dfp-check{flex:none;font-size:11px;line-height:16px;color:var(--dfp-accent-ink)}',
      '.dfp-checkOff{flex:none;font-size:11px;line-height:16px;color:var(--dsw-alias-state-error-primary)}',
      '.dfp-empty{grid-column:1/-1;padding:12px 8px;font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary);display:flex;align-items:center;gap:10px;flex-wrap:wrap}',
      '.dfp-customPresets .dfp-empty{padding:4px 0}',
      '.dfp-note{margin:0;font-size:11px;line-height:16px;color:var(--dsw-alias-label-secondary)}',
      '.dfp-loadingText{grid-column:1/-1;font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary)}',
      '.dfp-skeletons{grid-column:1/-1;display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:6px}',
      '.dfp-skeleton{height:86px;border-radius:var(--dsw-radius-md,12px);background:linear-gradient(90deg,var(--dsw-alias-bg-layer-2),var(--dsw-alias-bg-layer-1),var(--dsw-alias-bg-layer-2));background-size:200% 100%;animation:dfp-shimmer 1.4s ease-in-out infinite}',
      '.dfp-more{width:100%;box-sizing:border-box;border:.5px solid var(--dsw-alias-border-l1);border-radius:var(--dsw-radius-lg,16px);background:var(--dsw-alias-bg-layer-1);box-shadow:0 1px 2px rgba(15,23,42,.03);flex:none;animation:dfp-enter .28s ease-out both}',
      '.dfp-more > summary{cursor:pointer;padding:12px 16px;font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary);border-radius:var(--dsw-radius-lg,16px);list-style-position:inside}',
      '.dfp-more > summary:hover{color:var(--dfp-accent-ink)}',
      '.dfp-moreBody{display:flex;flex-direction:column;gap:14px;padding:0 16px 16px}',
      '.dfp-moreTools{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:16px}',
      '.dfp-moreBlock{display:flex;flex-direction:column;gap:8px;min-width:0}',
      '.dfp-moreTitle{margin:0;font-size:11px;line-height:16px;font-weight:600;color:var(--dsw-alias-label-secondary)}',
      '.dfp-sizeRow{display:flex;align-items:center;gap:8px;min-width:0}',
      '.dfp-sizeLabel{font-size:12px;line-height:18px;color:var(--dsw-alias-label-primary);white-space:nowrap;min-width:56px}',
      '.dfp-sizeRange{flex:1;min-width:0;height:20px;accent-color:var(--dfp-accent);cursor:pointer}',
      '.dfp-sizeValue{font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary);min-width:36px;text-align:right;font-variant-numeric:tabular-nums}',
      '.dfp-btn{flex:none;display:inline-flex;align-items:center;justify-content:center;gap:4px;font:inherit;font-size:12px;line-height:18px;font-weight:500;padding:5px 10px;border-radius:var(--dsw-radius-sm,8px);border:.5px solid var(--dsw-alias-border-l2);background:transparent;color:var(--dsw-alias-label-primary);cursor:pointer;white-space:nowrap;box-sizing:border-box;text-align:center}',
      '.dfp-btn:hover:not(:disabled){background:var(--dsw-alias-bg-layer-2)}',
      '.dfp-btn:disabled{opacity:.45;cursor:default}',
      '.dfp-btnSmall{padding:4px 9px}',
      '.dfp-btnGhost{border-color:transparent;background:transparent;color:var(--dsw-alias-label-secondary);padding-left:7px;padding-right:7px}',
      '.dfp-btnGhost:hover:not(:disabled){color:var(--dsw-alias-label-primary);background:var(--dsw-alias-bg-layer-2)}',
      '.dfp-btnTonal{border-color:transparent;background:var(--dfp-accent-soft);color:var(--dfp-accent-ink)}',
      '.dfp-btnTonal:hover:not(:disabled){background:var(--dfp-accent-line)}',
      '.dfp-btnPrimary{border-color:var(--dfp-accent);background:var(--dfp-accent);color:#fff}',
      '.dfp-btnPrimary:hover:not(:disabled){background:var(--dfp-accent);opacity:.9}',
      '.dfp-btnDanger{color:var(--dsw-alias-label-secondary)}',
      '.dfp-btnDanger:hover:not(:disabled){color:var(--dsw-alias-state-error-primary)}',
      '.dfp-builtinPresets{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}',
      '.dfp-builtinPreset{min-width:0;display:flex;flex-direction:column;align-items:flex-start;gap:1px;text-align:left;border:.5px solid var(--dsw-alias-border-l1);border-radius:var(--dsw-radius-sm,8px);background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);font:inherit;font-weight:500;padding:6px 8px;cursor:pointer;overflow:hidden}',
      '.dfp-builtinPreset:hover:not(:disabled){border-color:var(--dfp-accent-line);background:var(--dfp-accent-soft)}',
      '.dfp-builtinPreset:disabled{opacity:.45;cursor:default}',
      '.dfp-builtinName{font-size:12px;line-height:18px;font-weight:600;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.dfp-builtinSize{font-size:10px;line-height:14px;font-weight:400;color:var(--dsw-alias-label-secondary);font-variant-numeric:tabular-nums;white-space:nowrap}',
      '.dfp-subHead{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:4px}',
      '.dfp-subTitle{font-size:11px;line-height:16px;color:var(--dsw-alias-label-secondary);font-weight:500}',
      '.dfp-meta{font-size:11px;line-height:16px;font-weight:400;color:var(--dsw-alias-label-secondary);min-width:0}',
      '.dfp-customPresets{display:flex;flex-direction:column;gap:2px}',
      '.dfp-customPresets > *{flex:none}',
      '.dfp-customPreset{display:flex;align-items:center;gap:8px;min-width:0;padding:4px 0}',
      '.dfp-presetInfo{display:flex;flex-direction:column;gap:1px;min-width:0;flex:1}',
      '.dfp-presetName{font-size:12px;line-height:18px;font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.dfp-presetDesc{font-size:11px;line-height:16px;color:var(--dsw-alias-label-secondary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.dfp-presetActions{display:flex;align-items:center;gap:2px;flex:none}',
      '.dfp-presetManager,.dfp-rationale{margin-top:4px;font-size:12px;line-height:18px}',
      '.dfp-presetManager summary,.dfp-rationale summary{cursor:pointer;color:var(--dsw-alias-label-secondary);font-size:12px;line-height:18px;list-style-position:inside;border-radius:6px;padding:2px 0}',
      '.dfp-presetManager summary:hover,.dfp-rationale summary:hover{color:var(--dfp-accent-ink)}',
      '.dfp-managerBody{display:flex;flex-direction:column;gap:8px;padding-top:8px}',
      '.dfp-managerActions{display:flex;flex-wrap:wrap;gap:6px}',
      '.dfp-rationaleBody{display:flex;flex-direction:column;gap:6px;padding:8px 0 2px}',
      '.dfp-whyList{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:6px}',
      '.dfp-whyItem{display:flex;flex-direction:column;gap:1px;padding:0}',
      '.dfp-whyTitle{font-size:11px;line-height:16px;font-weight:600;color:var(--dsw-alias-label-primary)}',
      '.dfp-whyText{font-size:11px;line-height:17px;color:var(--dsw-alias-label-secondary)}',
      '.dfp-whyFallback{margin:2px 0 0;font-size:11px;line-height:17px;color:var(--dsw-alias-label-secondary)}',
      '.dfp-text{flex:none;width:100%;min-width:0;box-sizing:border-box;height:32px;padding:0 10px;font:inherit;font-size:13px;border:.5px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-sm,8px);background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);outline:none}',
      '.dfp-btn,.dfp-roleCard,.dfp-filter,.dfp-builtinPreset,.dfp-row,.dfp-rowWrap,.dfp-star,.dfp-recent,.dfp-accentSwatch,.dfp-presetManager summary,.dfp-rationale summary{transition:background-color .16s ease,color .16s ease,border-color .16s ease,box-shadow .18s ease,transform .14s ease,opacity .16s ease}',
      '.dfp-btn:active:not(:disabled),.dfp-builtinPreset:active:not(:disabled){transform:translateY(1px)}',
      '.dfp-star:active{transform:scale(.88)}',
      '@keyframes dfp-shimmer{0%{background-position:0% 0}100%{background-position:200% 0}}',
      '@keyframes dfp-enter{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}',
      '@keyframes dfp-noticeIn{from{opacity:0;transform:translateY(-3px)}to{opacity:1;transform:none}}',
      '@media (prefers-reduced-motion: reduce){.dfp-skeleton,.dfp-top,.dfp-library,.dfp-more,.dfp-notice:not(:empty){animation:none}.dfp-btn,.dfp-roleCard,.dfp-filter,.dfp-builtinPreset,.dfp-row,.dfp-rowWrap,.dfp-star,.dfp-recent,.dfp-accentSwatch,.dfp-presetManager summary,.dfp-rationale summary{transition:none}}',
      '.dfp-page :focus-visible{outline:2px solid var(--dfp-accent);outline-offset:2px}',
      '@media (max-width: 820px){.dfp-roleCards,.dfp-roleCards[data-count="2"]{grid-template-columns:minmax(0,1fr);max-width:none}.dfp-moreTools{grid-template-columns:minmax(0,1fr)}}',
      '@media (max-width: 767px){.dfp-header{padding:14px 14px 10px}.dfp-headerRow{gap:8px}.dfp-body{padding:12px 14px 24px;gap:12px}.dfp-library{padding:12px 12px 10px}.dfp-moreBody{padding:0 12px 12px}.dfp-more > summary{padding:10px 12px}.dfp-builtinPresets{grid-template-columns:repeat(2,minmax(0,1fr))}.dfp-list,.dfp-skeletons{grid-template-columns:minmax(0,1fr)}.dfp-preview{font-size:18px;line-height:26px}}',
    ].join('\n')
    const WEIGHT_KEYS = { 300: 'weight.light', 400: 'weight.regular', 500: 'weight.medium', 600: 'weight.semibold', 700: 'weight.bold', 900: 'weight.black' }
    const describeSource = (sources) => {
      if (!Array.isArray(sources) || sources.length === 0) return ''
      return Array.from(new Set(sources.map((source) => t('source.' + source)))).join(' / ')
    }
    const describeMeta = (font) => {
      const parts = []
      if (font.zh) parts.push(font.zh)
      if (Array.isArray(font.weights) && font.weights.length > 0) parts.push(font.weights.map((weight) => (WEIGHT_KEYS[weight] ? t(WEIGHT_KEYS[weight]) : String(weight))).join(' / '))
      const source = describeSource(font.sources)
      if (source) parts.push(source)
      return parts.join(' · ')
    }
    const FILTERS = ['all', 'favorites', 'system', 'user', 'custom']

    function FontPage() {
      const [snapshot, setSnapshot] = React.useState(snapshotState)
      const [payload, setPayload] = React.useState(null)
      const [error, setError] = React.useState('')
      const [roleState, setRole] = React.useState('text')
      const [search, setSearch] = React.useState('')
      const [busy, setBusy] = React.useState(false)
      const [notice, setNotice] = React.useState(null)
      const [availability, setAvailability] = React.useState({})
      const [filter, setFilter] = React.useState('all')
      const [recents, setRecents] = React.useState(readRecents)
      const [favorites, setFavorites] = React.useState(readFavorites)
      const [presets, setPresets] = React.useState(readPresets)
      const [previewText, setPreviewText] = React.useState(readPreviewText)
      const [presetName, setPresetName] = React.useState('')
      const [accent, setAccent] = React.useState(readAccent)
      const sizeTimers = React.useRef({})
      const sizeInputRefs = React.useRef({})
      const sizeValueRefs = React.useRef({})
      const sizeDragging = React.useRef({})

      React.useEffect(() => subscribe(() => setSnapshot(snapshotState())), [])
      React.useEffect(() => { load(false); loadStyleState() }, [])
      React.useEffect(() => {
        if (payload === null) return
        const map = {}
        for (const font of payload.families || []) map[font.family] = detectFont(font)
        setAvailability(map)
      }, [payload])
      React.useEffect(() => () => {
        for (const timer of Object.values(sizeTimers.current)) clearTimeout(timer)
        sizeTimers.current = {}
      }, [])
      // Keep the uncontrolled native sliders in sync with server state, but never
      // fight the pointer while a slider is being dragged.
      React.useEffect(() => {
        for (const id of UI_ROLES) {
          const spec = SIZE_SPECS[id]
          const fallback = snapshot.sizes[id] === undefined ? spec.default : clampSize(id, snapshot.sizes[id])
          const input = sizeInputRefs.current[id]
          const label = sizeValueRefs.current[id]
          if (input && sizeDragging.current[id] !== true && input.value !== String(fallback)) input.value = String(fallback)
          if (label && sizeDragging.current[id] !== true) label.textContent = fallback + 'px'
        }
      }, [snapshot.sizes.text, snapshot.sizes.code])

      const claude = snapshot.claude !== null && typeof snapshot.claude === 'object' ? snapshot.claude : null
      const styleMode = claude !== null && claude.available === true
      const activeRoles = styleMode ? STYLE_CARD_ROLES : UI_ROLES
      const role = activeRoles.includes(roleState) ? roleState : activeRoles[0]
      const roleText = (id) => {
        if (styleMode) {
          if (id === 'text') return t('role.prose')
          if (id === 'ui') return t('role.ui')
          if (id === 'code') return t('role.codeStyled')
        }
        return t('role.' + id)
      }

      const load = (force) => {
        setError('')
        fetch(API + '/fonts' + (force ? '?refresh=1' : ''), { cache: 'no-store' })
          .then((response) => { if (!response.ok) throw new Error('HTTP ' + response.status); return response.json() })
          .then((data) => { setPayload(data) })
          .catch((cause) => setError(String(cause && cause.message ? cause.message : cause)))
      }

      const cancelPendingSizes = () => {
        for (const timer of Object.values(sizeTimers.current)) clearTimeout(timer)
        sizeTimers.current = {}
      }

      const allFonts = payload && Array.isArray(payload.families) ? payload.families : []
      const familyFor = (id) => {
        if (styleMode) {
          if (id === 'text') return firstFamily(claude.prose)
          if (id === 'ui') return firstFamily(claude.ui)
          if (id === 'code') return firstFamily(claude.code)
          return ''
        }
        return firstFamily(snapshot.families[id])
      }
      const activeFamily = familyFor(role)
      const query = search.trim().toLowerCase()
      const filtered = allFonts.filter((font) => {
        if (filter === 'favorites') { if (!favorites.includes(font.family)) return false }
        else if (filter !== 'all' && !(Array.isArray(font.sources) && font.sources.includes(filter))) return false
        if (query === '') return true
        const family = typeof font.family === 'string' ? font.family.toLowerCase() : ''
        const zh = typeof font.zh === 'string' ? font.zh.toLowerCase() : ''
        return family.includes(query) || zh.includes(query)
      }).sort((left, right) => {
        const active = (font) => activeFamily !== '' && (font.family === activeFamily || font.zh === activeFamily)
        return Number(active(right)) - Number(active(left))
      })
      const activeFont = activeFamily === '' ? undefined : allFonts.find((font) => font.family === activeFamily || font.zh === activeFamily)
      const activeDetection = activeFont === undefined ? undefined : availability[activeFont.family]
      const activeMissing = payload !== null && activeFamily !== '' && (activeFont === undefined || (activeDetection !== undefined && activeDetection.available === false))
      const nextFonts = (changes) => ({
        text: changes.text !== undefined ? changes.text : familyFor('text'),
        ui: changes.ui !== undefined ? changes.ui : familyFor('ui'),
        code: changes.code !== undefined ? changes.code : familyFor('code'),
      })
      const stylePayload = (changes) => {
        const patch = {}
        if (changes.text !== undefined) patch.prose = changes.text
        if (changes.ui !== undefined) patch.ui = changes.ui
        if (changes.code !== undefined) patch.code = changes.code
        return patch
      }
      const styleNativePatch = (next, changes) => {
        const patch = {
          [FAMILY_FIELDS.text]: '',
          [FAMILY_FIELDS.terminal]: next.ui || next.text || '',
          [FAMILY_FIELDS.code]: next.code || '',
        }
        if (changes !== undefined) patch.style = stylePayload(changes)
        return patch
      }

      const reported = (cause) => ({ text: t('notice.failed', { error: cause && cause.message ? cause.message : cause }), tone: 'error' })
      const pick = (font) => {
        const detection = availability[font.family]
        const target = detection !== undefined && detection.use ? detection.use : font.family
        let patch
        if (styleMode) {
          const changes = { [role]: target }
          patch = styleNativePatch(nextFonts(changes), changes)
        } else {
          patch = role === 'text'
            ? { [FAMILY_FIELDS.text]: target, [FAMILY_FIELDS.terminal]: target }
            : { [FAMILY_FIELDS.code]: target }
        }
        applyPatch(patch)
          .then(() => {
            setNotice({ text: t('notice.applied', { role: roleText(role), family: target }), tone: 'ok' })
            const next = [font.family, ...recents.filter((item) => item !== font.family)].slice(0, 6)
            setRecents(next); writeRecents(next)
          })
          .catch((cause) => setNotice(reported(cause)))
      }
      const commitSize = (id, size) => {
        applyPatch({ [SIZE_FIELDS[id]]: size })
          .then(() => setNotice({ text: t('notice.sizeApplied', { role: roleText(id), size }), tone: 'ok' }))
          .catch((cause) => {
            const sizesNow = snapshotState().sizes
            const fallback = sizesNow[id] === undefined ? SIZE_SPECS[id].default : sizesNow[id]
            const input = sizeInputRefs.current[id]
            const label = sizeValueRefs.current[id]
            if (input) input.value = String(fallback)
            if (label) label.textContent = fallback + 'px'
            sizeDragging.current[id] = false
            setSnapshot(snapshotState())
            setNotice(reported(cause))
          })
      }
      // The range input is uncontrolled: dragging only moves the native thumb and
      // updates the number label, so React never resets the thumb mid-drag and the
      // font library is not re-rendered on every pointer tick.
      const changeSize = (id, value) => {
        const size = clampSize(id, value)
        if (sizeTimers.current[id] !== undefined) {
          clearTimeout(sizeTimers.current[id])
          delete sizeTimers.current[id]
        }
        if (size === snapshot.sizes[id]) return
        sizeTimers.current[id] = setTimeout(() => {
          delete sizeTimers.current[id]
          if (sizeDragging.current[id] === true) return
          commitSize(id, size)
        }, 100)
      }
      const flushSize = (id, value) => {
        const hadPending = sizeTimers.current[id] !== undefined || sizeDragging.current[id] === true
        if (!hadPending) return
        if (sizeTimers.current[id] !== undefined) {
          clearTimeout(sizeTimers.current[id])
          delete sizeTimers.current[id]
        }
        sizeDragging.current[id] = false
        const input = sizeInputRefs.current[id]
        const raw = value === undefined ? (input ? Number(input.value) : NaN) : Number(value)
        if (!Number.isFinite(raw)) return
        const size = clampSize(id, raw)
        if (size === snapshot.sizes[id]) return
        commitSize(id, size)
      }
      const resetRole = (id) => {
        cancelPendingSizes()
        let patch
        if (styleMode) {
          const changes = { [id]: '' }
          patch = styleNativePatch(nextFonts(changes), changes)
          if (id === 'text') patch[SIZE_FIELDS.text] = SIZE_SPECS.text.default
          else if (id === 'code') patch[SIZE_FIELDS.code] = SIZE_SPECS.code.default
        } else {
          patch = id === 'text'
            ? { [FAMILY_FIELDS.text]: '', [FAMILY_FIELDS.terminal]: '', [SIZE_FIELDS.text]: SIZE_SPECS.text.default }
            : { [FAMILY_FIELDS.code]: '', [SIZE_FIELDS.code]: SIZE_SPECS.code.default }
        }
        applyPatch(patch)
          .then(() => setNotice({ text: t('notice.resetRole', { role: roleText(id) }), tone: 'ok' }))
          .catch((cause) => setNotice(reported(cause)))
      }
      const resetAll = () => {
        cancelPendingSizes()
        const patch = { [FAMILY_FIELDS.terminal]: '' }
        for (const id of UI_ROLES) { patch[FAMILY_FIELDS[id]] = ''; patch[SIZE_FIELDS[id]] = SIZE_SPECS[id].default }
        if (styleMode) patch.style = { prose: '', ui: '', code: '' }
        applyPatch(patch)
          .then(() => setNotice({ text: t('notice.resetAll'), tone: 'ok' }))
          .catch((cause) => setNotice(reported(cause)))
      }
      const toggleFavorite = (name) => {
        const next = favorites.includes(name) ? favorites.filter((item) => item !== name) : favorites.concat(name)
        setFavorites(next); writeFavorites(next)
      }
      const resolveCandidates = (candidates) => {
        for (const candidate of candidates || []) {
          if (candidate === '') return { family: '', found: true }
          if (typeof candidate !== 'string') continue
          if (GENERIC_FAMILIES.has(candidate.toLowerCase())) return { family: candidate, found: true }
          const font = allFonts.find((item) => item.family.toLowerCase() === candidate.toLowerCase() || (item.zh && item.zh.toLowerCase() === candidate.toLowerCase()))
          if (font !== undefined) {
            const detection = detectFont(font)
            if (detection.available) return { family: detection.use, found: true }
          }
        }
        return { family: '', found: false }
      }
      const resolveStoredFamily = (stored) => {
        if (stored === '') return { family: '', found: true }
        if (GENERIC_FAMILIES.has(stored.toLowerCase())) return { family: stored, found: true }
        const font = allFonts.find((item) => item.family.toLowerCase() === stored.toLowerCase() || (item.zh && item.zh.toLowerCase() === stored.toLowerCase()))
        if (font !== undefined) {
          const detection = detectFont(font)
          if (detection.available) return { family: detection.use, found: true }
        }
        return { family: '', found: false }
      }
      const applyPresetFamilies = (resolved, patch) => {
        if (resolved.text !== undefined) {
          patch[FAMILY_FIELDS.text] = resolved.text
          patch[FAMILY_FIELDS.terminal] = resolved.text
        }
        if (resolved.code !== undefined) patch[FAMILY_FIELDS.code] = resolved.code
      }
      const applyBuiltinPreset = (preset) => {
        cancelPendingSizes()
        const patch = {}
        const resolved = {}
        let missing = false
        const roles = styleMode ? STYLE_CARD_ROLES : UI_ROLES
        for (const id of roles) {
          const result = resolveCandidates(preset.families[id] || [])
          if (result.found) resolved[id] = result.family
          else missing = true
        }
        for (const id of UI_ROLES) patch[SIZE_FIELDS[id]] = clampSize(id, preset.sizes[id])
        if (styleMode) Object.assign(patch, styleNativePatch(nextFonts(resolved), resolved))
        else applyPresetFamilies(resolved, patch)
        applyPatch(patch)
          .then(() => setNotice({ text: t('presets.applied', { name: t(preset.nameKey) }) + (missing ? ' ' + t('presets.missing') : ''), tone: missing ? 'warn' : 'ok' }))
          .catch((cause) => setNotice(reported(cause)))
      }
      const applyCustomPreset = (preset) => {
        cancelPendingSizes()
        const patch = {}
        const resolved = {}
        let missing = false
        const roles = styleMode ? STYLE_CARD_ROLES : UI_ROLES
        for (const id of roles) {
          const stored = preset.fontFamilies[id]
          const result = resolveStoredFamily(typeof stored === 'string' ? stored : '')
          if (result.found) resolved[id] = result.family
          else missing = true
        }
        for (const id of UI_ROLES) patch[SIZE_FIELDS[id]] = clampSize(id, preset.fontSizes[id])
        if (styleMode) Object.assign(patch, styleNativePatch(nextFonts(resolved), resolved))
        else applyPresetFamilies(resolved, patch)
        applyPatch(patch)
          .then(() => setNotice({ text: t('presets.applied', { name: preset.name }) + (missing ? ' ' + t('presets.missing') : ''), tone: missing ? 'warn' : 'ok' }))
          .catch((cause) => setNotice(reported(cause)))
      }
      const savePreset = () => {
        const name = presetName.trim()
        if (name === '') { setNotice({ text: t('presets.needName'), tone: 'error' }); return }
        const textFamily = familyFor('text')
        const preset = {
          id: 'preset-' + Date.now(),
          name: name.slice(0, 80),
          fontFamilies: {
            text: textFamily,
            ui: styleMode ? familyFor('ui') : '',
            code: familyFor('code'),
            terminal: textFamily,
          },
          fontSizes: { text: snapshot.sizes.text, code: snapshot.sizes.code, terminal: snapshot.sizes.terminal },
        }
        const next = presets.concat(preset).slice(0, 50)
        setPresets(next); writePresets(next); setPresetName('')
        setNotice({ text: t('presets.saved', { name: preset.name }), tone: 'ok' })
      }
      const deletePreset = (id) => {
        const next = presets.filter((item) => item.id !== id)
        setPresets(next); writePresets(next)
        setNotice({ text: t('presets.deleted'), tone: 'ok' })
      }
      const exportPresets = () => {
        try {
          const blob = new Blob([JSON.stringify(presets, null, 2)], { type: 'application/json' })
          const url = URL.createObjectURL(blob)
          const anchor = document.createElement('a')
          anchor.href = url; anchor.download = 'dsh-font-picker-presets.json'; anchor.click()
          URL.revokeObjectURL(url)
          setNotice({ text: t('presets.exported'), tone: 'ok' })
        } catch (cause) { setNotice({ text: t('presets.importFailed', { error: cause && cause.message ? cause.message : cause }), tone: 'error' }) }
      }
      const importPresets = (event) => {
        const file = event && event.currentTarget && event.currentTarget.files ? event.currentTarget.files[0] : null
        if (!file) return
        file.text().then((text) => {
          const parsed = JSON.parse(text)
          if (!Array.isArray(parsed)) throw new Error('expected an array')
          const incoming = parsed.map((item, index) => normalizePreset(item, index)).filter(Boolean)
          const merged = presets.concat(incoming.filter((item) => !presets.some((old) => old.name === item.name && old.id === item.id))).slice(0, 50)
          setPresets(merged); writePresets(merged)
          setNotice({ text: t('presets.imported', { count: incoming.length }), tone: 'ok' })
        }).catch((cause) => setNotice({ text: t('presets.importFailed', { error: cause && cause.message ? cause.message : cause }), tone: 'error' }))
      }

      const cardSample = previewText === '' ? t('preview.card') : previewText
      const cardLines = cardSample.split(/\r?\n/u).filter((line) => line !== '')
      const cardTitle = cardLines[0] || t('preview.card')
      const cardSub = cardLines.length > 1 ? cardLines.slice(1).join(' ') : ''
      const fontSpecimen = previewText === '' ? DEFAULT_PREVIEW : previewText
      const roleFontStack = (id) => {
        const family = familyFor(id)
        let base
        if (styleMode) {
          if (id === 'text') base = 'var(--dsh-claude-font-prose, var(--dsw-font-family, "Segoe UI", "Microsoft YaHei", sans-serif))'
          else if (id === 'ui') base = 'var(--dsw-font-family, "Segoe UI", "Microsoft YaHei", sans-serif)'
          else base = 'var(--dsh-claude-font-code, var(--ds-font-family-code, ui-monospace, Consolas, monospace))'
        } else {
          base = id === 'code'
            ? 'var(--ds-font-family-code, ui-monospace, Consolas, monospace)'
            : 'var(--dsw-font-family, "Segoe UI", "Microsoft YaHei", sans-serif)'
        }
        if (family === '') return base
        return (GENERIC_FAMILIES.has(family.toLowerCase()) ? family : cssFamily(family)) + ', ' + base
      }
      const roleCards = activeRoles.map((id) => {
        const family = familyFor(id)
        const fontFamily = roleFontStack(id)
        return h('button', {
          key: id,
          type: 'button',
          className: 'dfp-roleCard',
          'aria-pressed': String(role === id),
          onClick: () => { setRole(id); setNotice(null) },
        },
        h('span', { className: 'dfp-rolePreviewBox' },
          h('span', { className: 'dfp-rolePreviewTitle', style: { fontFamily } }, cardTitle),
          cardSub === '' ? null : h('span', { className: 'dfp-rolePreviewSub', style: { fontFamily } }, cardSub),
        ),
        h('span', { className: 'dfp-roleMeta' },
          h('span', { className: 'dfp-roleName' }, roleText(id)),
          h('span', { className: 'dfp-roleCurrent' },
            h('span', { className: 'dfp-roleCurrentText' }, family === '' ? t('tab.default') : family),
          ),
        ))
      })

      const filterChips = FILTERS.map((id) => h('button', { key: id, type: 'button', className: 'dfp-filter', 'aria-pressed': String(filter === id), onClick: () => setFilter(id) }, t('filter.' + id)))
      const recentFonts = query === '' && filter === 'all' && recents.length > 0 ? recents.map((name) => allFonts.find((font) => font.family === name)).filter(Boolean) : []
      const recentChips = recentFonts.map((font) => h('button', { key: 'recent-' + font.family, type: 'button', className: 'dfp-recent', title: t('recents.label'), onClick: () => pick(font) }, font.family))
      const rows = filtered.map((font) => {
        const detection = availability[font.family]
        const unavailable = detection !== undefined && detection.available === false
        const isCurrent = activeFamily !== '' && (activeFamily === font.family || activeFamily === font.zh)
        const isFavorite = favorites.includes(font.family)
        return h('div', { key: font.family, className: 'dfp-rowWrap', 'data-current': String(isCurrent), 'aria-current': isCurrent ? 'true' : undefined },
          h('button', { type: 'button', className: 'dfp-row', disabled: busy || unavailable, title: unavailable ? font.family + ' · ' + t('row.unavailable') : font.family + (font.zh ? '（' + font.zh + '）' : ''), onClick: () => pick(font) },
            h('span', { className: 'dfp-preview', style: { fontFamily: cssFamily(detection && detection.use ? detection.use : font.family) + ', sans-serif' }, 'aria-hidden': 'true' }, fontSpecimen),
            h('span', { className: 'dfp-rowText' },
              h('span', { className: 'dfp-rowName' }, font.zh ? font.family + '（' + font.zh + '）' : font.family),
              h('span', { className: 'dfp-rowMeta' }, describeMeta(font)),
            ),
            unavailable ? h('span', { className: 'dfp-checkOff' }, t('row.unavailable')) : isCurrent ? h('span', { className: 'dfp-check' }, t('row.current')) : null,
          ),
          h('button', { type: 'button', className: 'dfp-star', 'aria-pressed': String(isFavorite), 'aria-label': t(isFavorite ? 'aria.unfavorite' : 'aria.favorite', { family: font.family }), title: t(isFavorite ? 'aria.unfavorite' : 'aria.favorite', { family: font.family }), onClick: () => toggleFavorite(font.family) }, isFavorite ? '★' : '☆'),
        )
      })
      const stats = payload === null ? '' : t('stats.base', { scanned: payload.scanned, count: payload.count }) + (Array.isArray(payload.errors) && payload.errors.length > 0 ? t('stats.errors', { count: payload.errors.length }) : '')

      const builtinItems = BUILTIN_PRESETS.map((preset) => h('button', {
        key: preset.id,
        type: 'button',
        className: 'dfp-builtinPreset',
        title: t(preset.descKey),
        'aria-label': t('aria.presetApply', { name: t(preset.nameKey) }),
        disabled: busy || payload === null,
        onClick: () => applyBuiltinPreset(preset),
      },
      h('span', { className: 'dfp-builtinName' }, t(preset.nameKey)),
      h('span', { className: 'dfp-builtinSize' }, preset.sizes.text + ' / ' + preset.sizes.code + 'px')))
      const customItems = presets.length === 0 ? [h('div', { key: 'empty', className: 'dfp-empty' }, t('presets.empty'))] : presets.map((preset) => {
        const families = (styleMode ? [preset.fontFamilies.text, preset.fontFamilies.ui, preset.fontFamilies.code] : [preset.fontFamilies.text, preset.fontFamilies.code]).map((item) => item || t('tab.default')).join(' / ')
        return h('div', { key: preset.id, className: 'dfp-customPreset' },
          h('div', { className: 'dfp-presetInfo' }, h('span', { className: 'dfp-presetName' }, preset.name), h('span', { className: 'dfp-presetDesc' }, families + ' · ' + preset.fontSizes.text + ' / ' + preset.fontSizes.code + 'px')),
          h('div', { className: 'dfp-presetActions' },
            h('button', { type: 'button', className: 'dfp-btn dfp-btnTonal dfp-btnSmall', 'aria-label': t('aria.presetApply', { name: preset.name }), disabled: busy || payload === null, onClick: () => applyCustomPreset(preset) }, t('presets.apply')),
            h('button', { type: 'button', className: 'dfp-btn dfp-btnGhost dfp-btnDanger dfp-btnSmall', 'aria-label': t('aria.presetDelete', { name: preset.name }), onClick: () => deletePreset(preset.id) }, t('presets.delete')),
          ),
        )
      })
      const rationaleItems = BUILTIN_PRESETS.map((preset) => h('li', { key: preset.id, className: 'dfp-whyItem' },
        h('span', { className: 'dfp-whyTitle' }, t(preset.nameKey) + ' · ' + preset.sizes.text + ' / ' + preset.sizes.code + 'px'),
        h('span', { className: 'dfp-whyText' }, t(preset.whyKey)),
      ))
      const noticeTone = notice !== null && notice.tone === 'error' ? 'error' : notice !== null && notice.tone === 'warn' ? 'warn' : 'info'

      return h('div', { className: 'dfp-page', 'data-accent': accent },
        h('style', null, CSS),
        h('header', { className: 'dfp-header' },
          h('div', { className: 'dfp-headerRow' },
            h('div', { className: 'dfp-headerText' },
              h('h1', { className: 'dfp-title' }, t('title')),
              h('p', { className: 'dfp-sub' }, t(styleMode ? 'subtitle.styled' : 'subtitle')),
            ),
            h('div', { className: 'dfp-headerActions' },
              h('div', { className: 'dfp-accentPicker', role: 'group', 'aria-label': t('accent.label') },
                h('span', { className: 'dfp-accentLabel' }, t('accent.label')),
                ACCENTS.map((item) => h('button', {
                  key: item.id,
                  type: 'button',
                  className: 'dfp-accentSwatch',
                  'aria-pressed': String(accent === item.id),
                  'aria-label': t(item.nameKey),
                  title: t(item.nameKey),
                  style: { '--dfp-swatch': item.color },
                  onClick: () => { setAccent(item.id); writeAccent(item.id) },
                },
                h('span', { className: 'dfp-accentDot', 'aria-hidden': 'true' }),
                h('span', { className: 'dfp-accentName' }, t(item.nameKey)))),
              ),
              h('button', { type: 'button', className: 'dfp-btn dfp-btnGhost dfp-resetAll', disabled: busy, onClick: resetAll }, t('toolbar.resetAll')),
            ),
          ),
          h('div', { className: 'dfp-notice', 'data-tone': noticeTone, role: 'status', 'aria-live': 'polite', title: notice === null ? undefined : notice.text }, notice === null ? '' : notice.text),
        ),
        h('div', { className: 'dfp-body' },
          h('div', { className: 'dfp-top' },
            h('div', { className: 'dfp-roleCards', 'data-count': String(activeRoles.length), role: 'group', 'aria-label': t('role.group') }, roleCards),
            activeMissing ? h('div', { className: 'dfp-warning', role: 'alert' },
              h('span', { className: 'dfp-warningText' }, t('warning.missing', { role: roleText(role), family: activeFamily })),
              h('button', { type: 'button', className: 'dfp-btn dfp-btnGhost dfp-btnSmall', disabled: busy, onClick: () => resetRole(role) }, t('role.reset')),
            ) : null,
          ),
          h('details', { className: 'dfp-more' },
            h('summary', null, t('more.summary')),
            h('div', { className: 'dfp-moreBody' },
              h('div', { className: 'dfp-moreTools' },
                h('div', { className: 'dfp-moreBlock' },
                  h('h3', { className: 'dfp-moreTitle' }, t('preview.label')),
                  h('input', { className: 'dfp-text', type: 'text', placeholder: t('preview.placeholder'), 'aria-label': t('preview.label'), value: previewText, onChange: (event) => { const value = event.currentTarget.value; setPreviewText(value); writePreviewText(value) } }),
                ),
                h('div', { className: 'dfp-moreBlock' },
                  h('h3', { className: 'dfp-moreTitle' }, t('size.label')),
                  ['text', 'code'].map((id) => {
                    const spec = SIZE_SPECS[id]
                    const value = snapshot.sizes[id] === undefined ? spec.default : snapshot.sizes[id]
                    return h('div', { key: id, className: 'dfp-sizeRow' },
                      h('span', { className: 'dfp-sizeLabel' }, t('size.' + id)),
                      h('input', {
                        type: 'range',
                        className: 'dfp-sizeRange',
                        min: spec.min,
                        max: spec.max,
                        step: 1,
                        defaultValue: value,
                        'aria-label': t('aria.size', { role: roleText(id) }),
                        ref: (node) => { sizeInputRefs.current[id] = node },
                        onPointerDown: (event) => {
                          sizeDragging.current[id] = true
                          // Capture the pointer so the final value is flushed even when
                          // the drag is released outside the slider.
                          const target = event && event.currentTarget
                          if (target && typeof target.setPointerCapture === 'function') {
                            try { target.setPointerCapture(event.pointerId) } catch {}
                          }
                        },
                        onPointerUp: (event) => { flushSize(id, Number(event.currentTarget.value)) },
                        onPointerCancel: (event) => { flushSize(id, Number(event.currentTarget.value)) },
                        onLostPointerCapture: (event) => { flushSize(id, Number(event.currentTarget.value)) },
                        onBlur: (event) => flushSize(id, Number(event.currentTarget.value)),
                        onChange: (event) => {
                          const raw = Number(event.currentTarget.value)
                          const next = clampSize(id, raw)
                          const label = sizeValueRefs.current[id]
                          if (label) label.textContent = next + 'px'
                          changeSize(id, raw)
                        },
                      }),
                      h('span', { className: 'dfp-sizeValue', ref: (node) => { sizeValueRefs.current[id] = node } }, value + 'px'),
                    )
                  }),
                ),
              ),
              h('div', { className: 'dfp-moreBlock' },
                h('h3', { className: 'dfp-moreTitle' }, t('presets.title')),
                h('div', { className: 'dfp-builtinPresets', role: 'group', 'aria-label': t('presets.builtin') }, builtinItems),
                h('div', { className: 'dfp-subHead' },
                  h('span', { className: 'dfp-subTitle' }, t('presets.custom')),
                  h('span', { className: 'dfp-meta' }, String(presets.length)),
                ),
                h('div', { className: 'dfp-customPresets' }, customItems),
                h('details', { className: 'dfp-presetManager' },
                  h('summary', null, t('presets.manage')),
                  h('div', { className: 'dfp-managerBody' },
                    h('input', { className: 'dfp-text', type: 'text', placeholder: t('presets.namePlaceholder'), 'aria-label': t('presets.namePlaceholder'), value: presetName, onChange: (event) => setPresetName(event.currentTarget.value) }),
                    h('div', { className: 'dfp-managerActions' },
                      h('button', { type: 'button', className: 'dfp-btn dfp-btnPrimary dfp-btnSmall', disabled: busy, onClick: savePreset }, t('presets.save')),
                      h('button', { type: 'button', className: 'dfp-btn dfp-btnSmall', onClick: exportPresets }, t('presets.export')),
                      h('label', { className: 'dfp-btn dfp-btnSmall' }, t('presets.import'), h('input', { type: 'file', accept: 'application/json,.json', style: { display: 'none' }, onChange: importPresets })),
                    ),
                  ),
                ),
                h('details', { className: 'dfp-rationale' },
                  h('summary', null, t('presets.rationale')),
                  h('div', { className: 'dfp-rationaleBody' },
                    h('ul', { className: 'dfp-whyList' }, rationaleItems),
                    h('p', { className: 'dfp-whyFallback' }, t('presets.fallback')),
                  ),
                ),
              ),
            ),
          ),
          h('section', { className: 'dfp-library' },
            h('div', { className: 'dfp-libraryHead' },
              h('div', { className: 'dfp-libraryHeading' },
                h('h2', { className: 'dfp-sectionTitle' }, t('library.title')),
                h('span', { className: 'dfp-toolbarInfo' }, payload === null ? t('count.reading') : t('toolbar.count', { shown: filtered.length, total: allFonts.length })),
              ),
              h('div', { className: 'dfp-libraryActions' },
                h('span', { className: 'dfp-target' }, t('library.target', { role: roleText(role) })),
                h('button', { type: 'button', className: 'dfp-btn dfp-btnGhost dfp-btnSmall', disabled: busy, onClick: () => resetRole(role) }, t('role.reset')),
              ),
            ),
            h('div', { className: 'dfp-toolbar' },
              h('input', { className: 'dfp-search', type: 'search', placeholder: t('search.placeholder'), value: search, 'aria-label': t('search.label'), onChange: (event) => setSearch(event.currentTarget.value) }),
              h('button', { type: 'button', className: 'dfp-btn dfp-btnGhost dfp-btnSmall', disabled: busy, onClick: () => { setBusy(true); setNotice(null); fetch(API + '/fonts?refresh=1', { cache: 'no-store' }).then((response) => { if (!response.ok) throw new Error('HTTP ' + response.status); return response.json() }).then((data) => { setPayload(data); setNotice({ text: t('notice.refreshed'), tone: 'ok' }); loadStyleState() }).catch((cause) => setNotice({ text: t('notice.refreshFailed', { error: cause && cause.message ? cause.message : cause }), tone: 'error' })).finally(() => setBusy(false)) } }, t('toolbar.refresh')),
            ),
            h('div', { className: 'dfp-filters', role: 'group', 'aria-label': t('filter.label') }, filterChips),
            recentChips.length > 0 ? h('div', { className: 'dfp-recents', role: 'group', 'aria-label': t('recents.label') }, h('span', { className: 'dfp-recentLabel' }, t('recents.label')), recentChips) : null,
            error !== '' ? h('div', { className: 'dfp-list' }, h('div', { className: 'dfp-empty' }, t('error.load', { error }), h('button', { type: 'button', className: 'dfp-btn dfp-btnSmall', onClick: () => load(false) }, t('error.retry')))) : null,
            payload === null && error === '' ? h('div', { className: 'dfp-list' }, h('div', { className: 'dfp-loadingText' }, t('count.reading')), h('div', { className: 'dfp-skeletons', 'aria-hidden': 'true' }, Array.from({ length: 6 }, (_, index) => h('div', { key: index, className: 'dfp-skeleton' })))) : null,
            payload !== null && error === '' ? h('div', { className: 'dfp-list', 'aria-label': t('list.label'), 'aria-busy': String(busy) }, filtered.length === 0 ? h('div', { className: 'dfp-empty' }, query === '' ? (filter === 'all' ? t('empty.noFonts') : t('empty.noFilter')) : t('empty.noMatch', { query: search })) : rows) : null,
            h('p', { className: 'dfp-note' }, t('note') + (stats === '' ? '' : ' ' + stats)),
          ),
        ),
      )
    }

    function FontIcon(props) {
      const size = typeof props.size === 'number' ? props.size : 20
      return h('svg', { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', 'aria-hidden': 'true' },
        h('text', { x: 12, y: 16.5, textAnchor: 'middle', fontFamily: 'Georgia, "Times New Roman", serif', fontSize: 13, fontWeight: 700, fill: 'currentColor', stroke: 'none' }, 'Aa'))
    }

    return {
      inject: ['slots', 'theme', 'locale'],
      apply(ctx) {
        clientContext = ctx
        syncFromTheme()
        ctx.effect(() => ctx.locale.register(LOCALE_NS, DICT))
        translate = ctx.locale.bind(LOCALE_NS)
        ctx.effect(() => ctx.locale.subscribe(() => {
          translate = ctx.locale.bind(LOCALE_NS)
          emit()
        }))
        ctx.on('theme/change', () => syncFromTheme())
        migrateFromV1().catch(() => {})
        ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({ name: 'sidebar.panellist', id: 'dsh-font-picker', order: 40, label: () => t('sidebar') }, FontIcon))
        ctx.slots.inject('main', () => ctx.slots.register({ name: 'main', key: 'dsh-font-picker' }, FontPage))
      },
    }
  },
})
