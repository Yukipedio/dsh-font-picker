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
    const FAMILY_FIELDS = { text: 'textFontFamily', code: 'codeFontFamily', terminal: 'terminalFontFamily' }
    const SIZE_FIELDS = { text: 'fontSize', code: 'codeFontSize', terminal: 'terminalFontSize' }
    const SIZE_SPECS = {
      text: { min: 10, max: 22, default: 14 },
      code: { min: 10, max: 16, default: 11 },
      terminal: { min: 10, max: 20, default: 13 },
    }
    const FALLBACK_BASES = ['monospace', 'serif', 'sans-serif']
    const SAMPLE_TEXT = 'mmmmmmmmmmlli 中文字体测试'
    const DEFAULT_PREVIEW = 'Aa 中文 123'

    /* ------------------------------------------------------------ locale */

    const DICT = {
      zh: {
        'title': '字体中心',
        'subtitle': '浏览本机已安装字体，统一管理正文 / 代码 / 终端的字体与字号，并保存为可复用的排版方案。',
        'role.group': '应用范围',
        'role.text': '正文 / 界面',
        'role.text.hint': '界面与会话正文',
        'role.code': '代码块',
        'role.code.hint': '代码块、行内代码',
        'role.terminal': '终端',
        'role.terminal.hint': '侧栏终端',
        'size.label': '字号',
        'role.reset': '恢复默认',
        'tab.default': '默认字体',
        'search.placeholder': '搜索字体名称…',
        'search.label': '搜索字体',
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
        'preview.placeholder': '输入用于预览的文字…',
        'presets.title': '排版方案',
        'presets.builtin': '内置方案',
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
        'presets.missing': '（部分字体未安装，已跳过）',
        'presets.empty': '还没有自定义方案。调整好字体和字号后，点「保存当前为方案」。',
        'preset.default': '默认',
        'preset.default.desc': '恢复 DSH 内置字体与默认字号',
        'preset.reading': '阅读',
        'preset.reading.desc': '衬线正文 + 等宽代码，适合长时间阅读',
        'preset.coding': '编程',
        'preset.coding.desc': '清晰界面字体 + 等宽代码与终端',
        'preset.compact': '紧凑',
        'preset.compact.desc': '稍小的字号与紧凑界面字体',
        'count.reading': '正在读取…',
        'list.label': '已安装字体列表',
        'row.unavailable': '本机不可用',
        'row.current': '使用中',
        'warning.missing': '当前「{role}」设置的字体「{family}」在本机未找到或无法解析，页面会回退到默认字体。',
        'notice.applied': '已写入「{role}」：{family}',
        'notice.resetRole': '「{role}」已恢复默认字体和字号',
        'notice.sizeApplied': '「{role}」字号已设为 {size}px',
        'notice.resetAll': '已全部恢复默认字体和字号',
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
        'note': '只列出本机已安装字体；所有修改写入 DSH 原生设置（设置 → 通用 → 字体），跨窗口共享并持久保存。代码与终端建议选择等宽字体。',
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
      },
      en: {
        'title': 'Font Center',
        'subtitle': 'Browse installed fonts, manage the family and size for text / code / terminal together, and save reusable typography presets.',
        'role.group': 'Applies to',
        'role.text': 'Text / UI',
        'role.text.hint': 'Interface and conversation text',
        'role.code': 'Code',
        'role.code.hint': 'Code blocks and inline code',
        'role.terminal': 'Terminal',
        'role.terminal.hint': 'Sidebar terminal',
        'size.label': 'Size',
        'role.reset': 'Reset',
        'tab.default': 'Default font',
        'search.placeholder': 'Search font families…',
        'search.label': 'Search fonts',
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
        'preview.placeholder': 'Text to preview…',
        'presets.title': 'Typography presets',
        'presets.builtin': 'Built-in',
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
        'presets.missing': '(some fonts are not installed and were skipped)',
        'presets.empty': 'No custom presets yet. Tune fonts and sizes, then click “Save current as preset”.',
        'preset.default': 'Default',
        'preset.default.desc': 'Restore built-in DSH fonts and default sizes',
        'preset.reading': 'Reading',
        'preset.reading.desc': 'Serif text + monospace code for long reading',
        'preset.coding': 'Coding',
        'preset.coding.desc': 'Clean UI font + monospace code and terminal',
        'preset.compact': 'Compact',
        'preset.compact.desc': 'Slightly smaller sizes and compact UI font',
        'count.reading': 'Loading…',
        'list.label': 'Installed fonts',
        'row.unavailable': 'Unavailable',
        'row.current': 'In use',
        'warning.missing': 'The font “{family}” set for {role} cannot be found or resolved on this machine; the page falls back to the default font.',
        'notice.applied': 'Applied to {role}: {family}',
        'notice.resetRole': 'Reset the font and size for {role}',
        'notice.sizeApplied': '{role} size set to {size}px',
        'notice.resetAll': 'All fonts and sizes reset to defaults',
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
        'note': 'Only installed fonts are listed. All changes are written to DSH native settings (Settings → General → Fonts), shared by every window and persisted. Prefer a monospace font for code and terminal.',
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
      },
      ja: {
        'title': 'フォントセンター',
        'subtitle': 'インストール済みフォントを閲覧し、本文 / コード / ターミナルのフォントとサイズをまとめて管理し、再利用可能なプリセットを保存できます。',
        'role.group': '適用範囲',
        'role.text': '本文 / UI',
        'role.text.hint': 'UI と会話本文',
        'role.code': 'コード',
        'role.code.hint': 'コードブロックとインラインコード',
        'role.terminal': 'ターミナル',
        'role.terminal.hint': 'サイドバーのターミナル',
        'size.label': 'サイズ',
        'role.reset': 'リセット',
        'tab.default': 'デフォルトフォント',
        'search.placeholder': 'フォント名を検索…',
        'search.label': 'フォントを検索',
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
        'preview.placeholder': 'プレビュー用の文字を入力…',
        'presets.title': 'タイポグラフィプリセット',
        'presets.builtin': '組み込み',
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
        'presets.missing': '（未インストールのフォントはスキップされました）',
        'presets.empty': 'カスタムプリセットはまだありません。フォントとサイズを調整して「現在の設定を保存」をクリックしてください。',
        'preset.default': 'デフォルト',
        'preset.default.desc': 'DSH 標準フォントとデフォルトサイズに戻す',
        'preset.reading': '読書',
        'preset.reading.desc': 'セリフ本文 + 等幅コードで長時間の読書向け',
        'preset.coding': 'コーディング',
        'preset.coding.desc': '見やすい UI フォント + 等幅コードとターミナル',
        'preset.compact': 'コンパクト',
        'preset.compact.desc': 'やや小さめのサイズとコンパクトな UI フォント',
        'count.reading': '読み込み中…',
        'list.label': 'インストール済みフォント一覧',
        'row.unavailable': '利用不可',
        'row.current': '使用中',
        'warning.missing': '「{role}」に設定されているフォント「{family}」がこのマシンで見つからないか解決できません。デフォルトフォントに戻ります。',
        'notice.applied': '「{role}」に適用しました：{family}',
        'notice.resetRole': '「{role}」のフォントとサイズをリセットしました',
        'notice.sizeApplied': '「{role}」のサイズを {size}px に設定しました',
        'notice.resetAll': 'すべてのフォントとサイズをデフォルトに戻しました',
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
        'note': 'インストール済みフォントのみ表示します。変更はすべて DSH の標準設定（設定 → 一般 → フォント）に書き込まれ、ウィンドウ間で共有され永続化されます。コードとターミナルには等幅フォントをお勧めします。',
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
    const roleLabel = (id) => t('role.' + id)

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

    const BUILTIN_PRESETS = [
      { id: 'default', nameKey: 'preset.default', descKey: 'preset.default.desc', families: { text: [], code: [], terminal: [] }, sizes: { text: 14, code: 11, terminal: 13 } },
      { id: 'reading', nameKey: 'preset.reading', descKey: 'preset.reading.desc', families: { text: ['LXGW WenKai', 'Source Han Serif CN', 'Noto Serif CJK SC', 'Songti SC'], code: ['Anthropic Mono', 'JetBrains Mono', 'Consolas', 'DejaVu Sans Mono', 'Menlo'], terminal: ['Anthropic Mono', 'JetBrains Mono', 'Consolas', 'DejaVu Sans Mono', 'Menlo'] }, sizes: { text: 16, code: 12, terminal: 13 } },
      { id: 'coding', nameKey: 'preset.coding', descKey: 'preset.coding.desc', families: { text: ['Anthropic Sans', 'Inter', 'Segoe UI', 'Noto Sans CJK SC'], code: ['Anthropic Mono', 'JetBrains Mono', 'Consolas', 'DejaVu Sans Mono', 'Menlo'], terminal: ['Anthropic Mono', 'JetBrains Mono', 'Consolas', 'DejaVu Sans Mono', 'Menlo'] }, sizes: { text: 14, code: 12, terminal: 13 } },
      { id: 'compact', nameKey: 'preset.compact', descKey: 'preset.compact.desc', families: { text: ['HarmonyOS Sans SC', 'Microsoft YaHei', 'PingFang SC', 'Noto Sans CJK SC'], code: ['Anthropic Mono', 'Consolas', 'DejaVu Sans Mono', 'Menlo'], terminal: ['Anthropic Mono', 'Consolas', 'DejaVu Sans Mono', 'Menlo'] }, sizes: { text: 13, code: 11, terminal: 12 } },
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

    const applyFromResponse = (data) => {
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
        emit()
      }
    }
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
        if (!ROLES.includes(oldRole)) continue
        if (firstFamily(current.families[oldRole]) !== '') continue
        attempted += 1
        try { await applyPatch({ [FAMILY_FIELDS[oldRole]]: target }) } catch { failed += 1 }
      }
      if (attempted === 0 || failed === 0) { try { localStorage.removeItem(OLD_STORAGE_KEY) } catch {} }
    }

    /* --------------------------------------------------------------- view */

    const CSS = [
      '.dfp-page{display:flex;flex-direction:column;height:100%;min-height:0;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary)}',
      '.dfp-header{flex:none;padding:20px 24px 14px;border-bottom:.5px solid var(--dsw-alias-border-l1)}',
      '.dfp-title{margin:0;font-size:16px;line-height:24px;font-weight:600}',
      '.dfp-sub{margin:4px 0 0;font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary)}',
      '.dfp-body{flex:1;min-height:0;overflow:auto;padding:16px 24px 40px;display:flex;flex-direction:column;gap:12px;max-width:1000px;box-sizing:border-box;width:100%}',
      '.dfp-body > *,.dfp-cardBody > *,.dfp-list > *{flex:none}',
      '.dfp-card{border:.5px solid var(--dsw-alias-border-l1);border-radius:var(--dsw-radius-lg,16px);background:var(--dsw-alias-bg-layer-1);overflow:hidden;flex:none}',
      '.dfp-cardHead{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 14px;font-size:13px;line-height:20px;font-weight:500;border-bottom:.5px solid var(--dsw-alias-border-l1);flex-wrap:wrap}',
      '.dfp-cardBody{padding:12px 14px;display:flex;flex-direction:column;gap:10px}',
      '.dfp-meta{font-size:12px;font-weight:400;color:var(--dsw-alias-label-secondary);min-width:0}',
      '.dfp-roletabs{display:flex;flex-wrap:wrap;gap:8px;flex:none}',
      '.dfp-rolecard{display:flex;flex-direction:column;gap:8px;min-width:220px;flex:1 1 260px;box-sizing:border-box;border:.5px solid var(--dsw-alias-border-l1);border-radius:var(--dsw-radius-lg,16px);background:var(--dsw-alias-bg-layer-1);padding:10px 12px}',
      '.dfp-rolecard[data-active=true]{border-color:var(--dsw-alias-brand-primary)}',
      '.dfp-rolecardHead{display:flex;flex-direction:column;align-items:flex-start;gap:2px;border:0;background:transparent;color:inherit;font:inherit;text-align:left;cursor:pointer;padding:0}',
      '.dfp-rolecardLabel{font-size:13px;line-height:20px;font-weight:500}',
      '.dfp-rolecardFamily{font-size:11px;line-height:16px;color:var(--dsw-alias-label-secondary);max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
      '.dfp-rolecardSize{display:flex;align-items:center;gap:8px}',
      '.dfp-sizeLabel{font-size:12px;color:var(--dsw-alias-label-secondary);white-space:nowrap}',
      '.dfp-sizeRange{flex:1;min-width:0;accent-color:var(--dsw-alias-brand-primary)}',
      '.dfp-sizeValue{font-size:12px;color:var(--dsw-alias-label-secondary);min-width:38px;text-align:right;font-variant-numeric:tabular-nums}',
      '.dfp-btn{flex:none;font:inherit;font-size:13px;line-height:20px;padding:5px 12px;border-radius:var(--dsw-radius-sm,8px);border:.5px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);cursor:pointer}',
      '.dfp-btn:hover:not(:disabled){background:var(--dsw-alias-bg-layer-2)}',
      '.dfp-btn:disabled{opacity:.5;cursor:default}',
      '.dfp-btnSmall{font-size:12px;line-height:18px;padding:3px 10px}',
      '.dfp-warning{display:flex;align-items:center;justify-content:space-between;gap:12px;flex:none;border:.5px solid var(--dsw-alias-state-error-primary);border-radius:var(--dsw-radius-lg,16px);padding:10px 14px;background:var(--dsw-alias-bg-layer-1);font-size:12px;line-height:18px}',
      '.dfp-warningText{color:var(--dsw-alias-state-error-primary);min-width:0}',
      '.dfp-presets{display:flex;flex-direction:column;gap:2px;padding:6px}',
      '.dfp-preset{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:7px 10px;border-radius:var(--dsw-radius-md,12px);flex:none}',
      '.dfp-preset:hover{background:var(--dsw-alias-bg-layer-2)}',
      '.dfp-presetInfo{display:flex;flex-direction:column;gap:2px;min-width:0}',
      '.dfp-presetName{font-size:13px;line-height:20px;font-weight:500}',
      '.dfp-presetDesc{font-size:11px;line-height:16px;color:var(--dsw-alias-label-secondary)}',
      '.dfp-presetActions{display:flex;align-items:center;gap:6px;flex:none}',
      '.dfp-presetSave{display:flex;align-items:center;gap:6px;flex-wrap:wrap;padding:8px 10px;border-top:.5px solid var(--dsw-alias-border-l1)}',
      '.dfp-presetSave .dfp-text{flex:1 1 200px;width:auto}',
      '.dfp-text{flex:none;width:100%;min-width:0;box-sizing:border-box;height:30px;padding:0 10px;font:inherit;font-size:13px;border:.5px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-sm,8px);background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);outline:none}',
      '.dfp-previewBig{padding:12px 14px;border:.5px solid var(--dsw-alias-border-l1);border-radius:var(--dsw-radius-md,12px);background:var(--dsw-alias-bg-base);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:1.6}',
      '.dfp-toolbar{display:flex;align-items:center;gap:8px;flex:none;flex-wrap:wrap}',
      '.dfp-search{flex:1 1 220px;min-width:0;box-sizing:border-box;height:32px;padding:0 10px;font:inherit;font-size:13px;border:.5px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-sm,8px);background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);outline:none}',
      '.dfp-toolbarInfo{font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary);white-space:nowrap}',
      '.dfp-filters{display:flex;flex-wrap:wrap;align-items:center;gap:6px;flex:none}',
      '.dfp-filterLabel{font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary);margin-right:2px}',
      '.dfp-filter{font:inherit;font-size:12px;line-height:18px;padding:3px 10px;border-radius:999px;border:.5px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);cursor:pointer}',
      '.dfp-filter[aria-pressed=true]{border-color:var(--dsw-alias-brand-primary);color:var(--dsw-alias-brand-primary)}',
      '.dfp-recents{display:flex;flex-wrap:wrap;align-items:center;gap:6px;flex:none}',
      '.dfp-recent{font:inherit;font-size:12px;line-height:18px;padding:3px 10px;border-radius:999px;border:.5px dashed var(--dsw-alias-border-l2);background:transparent;color:var(--dsw-alias-label-primary);cursor:pointer}',
      '.dfp-recent:hover{background:var(--dsw-alias-bg-layer-2)}',
      '.dfp-list{display:flex;flex-direction:column;gap:2px;max-height:460px;overflow:auto;border-top:.5px solid var(--dsw-alias-border-l1);padding:6px}',
      '.dfp-rowWrap{display:flex;align-items:center;gap:4px;flex:none}',
      '.dfp-row{display:flex;align-items:center;gap:12px;padding:8px 10px;border:0;border-radius:var(--dsw-radius-md,12px);background:transparent;color:inherit;text-align:left;cursor:pointer;font:inherit;flex:1;min-width:0;box-sizing:border-box}',
      '.dfp-row:hover:not(:disabled){background:var(--dsw-alias-bg-layer-2)}',
      '.dfp-row:disabled{cursor:default;opacity:.55}',
      '.dfp-rowWrap[data-current=true]{background:var(--dsw-alias-bg-layer-2);border-radius:var(--dsw-radius-md,12px);box-shadow:inset 0 0 0 1px var(--dsw-alias-brand-primary)}',
      '.dfp-star{flex:none;border:0;background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer;font-size:16px;line-height:20px;padding:4px 6px;border-radius:var(--dsw-radius-sm,8px)}',
      '.dfp-star:hover{background:var(--dsw-alias-bg-layer-2)}',
      '.dfp-star[aria-pressed=true]{color:var(--dsw-alias-state-warn-primary)}',
      '.dfp-preview{flex:none;width:104px;font-size:18px;line-height:26px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--dsw-alias-label-primary)}',
      '.dfp-rowText{display:flex;flex-direction:column;gap:2px;min-width:0;flex:1}',
      '.dfp-rowName{font-size:14px;line-height:20px;font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.dfp-rowMeta{font-size:11px;line-height:16px;color:var(--dsw-alias-label-secondary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.dfp-check{flex:none;font-size:11px;color:var(--dsw-alias-brand-primary)}',
      '.dfp-checkOff{flex:none;font-size:11px;color:var(--dsw-alias-state-error-primary)}',
      '.dfp-empty{padding:16px;font-size:13px;line-height:20px;color:var(--dsw-alias-label-secondary);display:flex;align-items:center;gap:10px;flex-wrap:wrap}',
      '.dfp-notice{flex:none;font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary);min-height:18px}',
      '.dfp-notice[data-tone=error]{color:var(--dsw-alias-state-error-primary)}',
      '.dfp-notice[data-tone=warn]{color:var(--dsw-alias-state-warn-primary)}',
      '.dfp-note{margin:0;font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary)}',
      '.dfp-loadingText{font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary)}',
      '.dfp-skeletons{display:flex;flex-direction:column;gap:6px;padding-top:8px}',
      '.dfp-skeleton{height:38px;border-radius:var(--dsw-radius-md,12px);background:linear-gradient(90deg,var(--dsw-alias-bg-layer-2),var(--dsw-alias-bg-layer-1),var(--dsw-alias-bg-layer-2));background-size:200% 100%;animation:dfp-shimmer 1.4s ease-in-out infinite}',
      '@keyframes dfp-shimmer{0%{background-position:0% 0}100%{background-position:200% 0}}',
      '@media (prefers-reduced-motion: reduce){.dfp-skeleton{animation:none}}',
      '.dfp-page :focus-visible{outline:2px solid var(--dsw-focus-ring-color,var(--dsw-alias-brand-primary));outline-offset:2px}',
      '@media (max-width: 767px){.dfp-header{padding:14px 14px 10px}.dfp-body{padding:12px 14px 32px;gap:10px}.dfp-rolecard{flex:1 1 100%;min-width:0}.dfp-search{flex-basis:100%}.dfp-preview{width:64px;font-size:16px;line-height:24px}.dfp-warning{flex-direction:column;align-items:stretch}}',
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
      const [role, setRole] = React.useState('text')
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

      React.useEffect(() => subscribe(() => setSnapshot(snapshotState())), [])
      React.useEffect(() => { load(false) }, [])
      React.useEffect(() => {
        if (payload === null) return
        const map = {}
        for (const font of payload.families || []) map[font.family] = detectFont(font)
        setAvailability(map)
      }, [payload])

      const load = (force) => {
        setError('')
        fetch(API + '/fonts' + (force ? '?refresh=1' : ''), { cache: 'no-store' })
          .then((response) => { if (!response.ok) throw new Error('HTTP ' + response.status); return response.json() })
          .then((data) => { setPayload(data) })
          .catch((cause) => setError(String(cause && cause.message ? cause.message : cause)))
      }

      const allFonts = payload && Array.isArray(payload.families) ? payload.families : []
      const query = search.trim().toLowerCase()
      const filtered = allFonts.filter((font) => {
        if (filter === 'favorites') { if (!favorites.includes(font.family)) return false }
        else if (filter !== 'all' && !(Array.isArray(font.sources) && font.sources.includes(filter))) return false
        if (query === '') return true
        const family = typeof font.family === 'string' ? font.family.toLowerCase() : ''
        const zh = typeof font.zh === 'string' ? font.zh.toLowerCase() : ''
        return family.includes(query) || zh.includes(query)
      })
      const activeFamily = firstFamily(snapshot.families[role])
      const activeSize = snapshot.sizes[role] || SIZE_SPECS[role].default
      const activeFont = activeFamily === '' ? undefined : allFonts.find((font) => font.family === activeFamily || font.zh === activeFamily)
      const activeDetection = activeFont === undefined ? undefined : availability[activeFont.family]
      const activeMissing = payload !== null && activeFamily !== '' && (activeFont === undefined || (activeDetection !== undefined && activeDetection.available === false))

      const reported = (cause) => ({ text: t('notice.failed', { error: cause && cause.message ? cause.message : cause }), tone: 'error' })
      const pick = (font) => {
        const detection = availability[font.family]
        const target = detection !== undefined && detection.use ? detection.use : font.family
        setBusy(true); setNotice(null)
        applyPatch({ [FAMILY_FIELDS[role]]: target })
          .then(() => {
            setNotice({ text: t('notice.applied', { role: roleLabel(role), family: target }), tone: 'ok' })
            const next = [font.family, ...recents.filter((item) => item !== font.family)].slice(0, 6)
            setRecents(next); writeRecents(next)
          })
          .catch((cause) => setNotice(reported(cause)))
          .finally(() => setBusy(false))
      }
      const changeSize = (id, value) => {
        const size = clampSize(id, value)
        if (size === snapshot.sizes[id]) return
        setBusy(true); setNotice(null)
        applyPatch({ [SIZE_FIELDS[id]]: size })
          .then(() => setNotice({ text: t('notice.sizeApplied', { role: roleLabel(id), size }), tone: 'ok' }))
          .catch((cause) => setNotice(reported(cause)))
          .finally(() => setBusy(false))
      }
      const resetRole = (id) => {
        setBusy(true); setNotice(null)
        applyPatch({ [FAMILY_FIELDS[id]]: '', [SIZE_FIELDS[id]]: SIZE_SPECS[id].default })
          .then(() => setNotice({ text: t('notice.resetRole', { role: roleLabel(id) }), tone: 'ok' }))
          .catch((cause) => setNotice(reported(cause)))
          .finally(() => setBusy(false))
      }
      const resetAll = () => {
        const patch = {}
        for (const id of ROLES) { patch[FAMILY_FIELDS[id]] = ''; patch[SIZE_FIELDS[id]] = SIZE_SPECS[id].default }
        setBusy(true); setNotice(null)
        applyPatch(patch)
          .then(() => setNotice({ text: t('notice.resetAll'), tone: 'ok' }))
          .catch((cause) => setNotice(reported(cause)))
          .finally(() => setBusy(false))
      }
      const toggleFavorite = (name) => {
        const next = favorites.includes(name) ? favorites.filter((item) => item !== name) : favorites.concat(name)
        setFavorites(next); writeFavorites(next)
      }
      const resolveCandidates = (candidates) => {
        for (const candidate of candidates || []) {
          const font = allFonts.find((item) => item.family.toLowerCase() === candidate.toLowerCase() || (item.zh && item.zh.toLowerCase() === candidate.toLowerCase()))
          if (font !== undefined) {
            const detection = detectFont(font)
            if (detection.available) return { family: detection.use, found: true }
          }
        }
        return { family: '', found: false }
      }
      const applyBuiltinPreset = (preset) => {
        const patch = {}
        let missing = false
        for (const id of ROLES) {
          const candidates = preset.families[id] || []
          let family = ''
          if (candidates.length > 0) {
            const result = resolveCandidates(candidates)
            family = result.family
            if (!result.found) missing = true
          }
          patch[FAMILY_FIELDS[id]] = family
          patch[SIZE_FIELDS[id]] = clampSize(id, preset.sizes[id])
        }
        setBusy(true); setNotice(null)
        applyPatch(patch)
          .then(() => setNotice({ text: t('presets.applied', { name: t(preset.nameKey) }) + (missing ? ' ' + t('presets.missing') : ''), tone: missing ? 'warn' : 'ok' }))
          .catch((cause) => setNotice(reported(cause)))
          .finally(() => setBusy(false))
      }
      const applyCustomPreset = (preset) => {
        const patch = {}
        let missing = false
        for (const id of ROLES) {
          const stored = preset.fontFamilies[id]
          let target = ''
          if (stored !== '') {
            const font = allFonts.find((item) => item.family.toLowerCase() === stored.toLowerCase() || (item.zh && item.zh.toLowerCase() === stored.toLowerCase()))
            if (font !== undefined) {
              const detection = detectFont(font)
              if (detection.available) target = detection.use
              else missing = true
            } else missing = true
          }
          patch[FAMILY_FIELDS[id]] = target
          patch[SIZE_FIELDS[id]] = clampSize(id, preset.fontSizes[id])
        }
        setBusy(true); setNotice(null)
        applyPatch(patch)
          .then(() => setNotice({ text: t('presets.applied', { name: preset.name }) + (missing ? ' ' + t('presets.missing') : ''), tone: missing ? 'warn' : 'ok' }))
          .catch((cause) => setNotice(reported(cause)))
          .finally(() => setBusy(false))
      }
      const savePreset = () => {
        const name = presetName.trim()
        if (name === '') { setNotice({ text: t('presets.needName'), tone: 'error' }); return }
        const preset = {
          id: 'preset-' + Date.now(),
          name: name.slice(0, 80),
          fontFamilies: {
            text: firstFamily(snapshot.families.text),
            code: firstFamily(snapshot.families.code),
            terminal: firstFamily(snapshot.families.terminal),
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

      const roleCards = ROLES.map((id) => {
        const spec = SIZE_SPECS[id]
        const family = firstFamily(snapshot.families[id])
        const size = snapshot.sizes[id] === undefined ? spec.default : snapshot.sizes[id]
        return h('div', { key: id, className: 'dfp-rolecard', 'data-active': String(role === id) },
          h('button', { type: 'button', className: 'dfp-rolecardHead', 'aria-pressed': String(role === id), title: t('role.' + id + '.hint'), onClick: () => { setRole(id); setNotice(null) } },
            h('span', { className: 'dfp-rolecardLabel' }, t('role.' + id)),
            h('span', { className: 'dfp-rolecardFamily' }, family === '' ? t('tab.default') : family),
          ),
          h('div', { className: 'dfp-rolecardSize' },
            h('label', { className: 'dfp-sizeLabel' }, t('size.label')),
            h('input', { type: 'range', className: 'dfp-sizeRange', min: spec.min, max: spec.max, step: 1, value: size, 'aria-label': t('aria.size', { role: t('role.' + id) }), disabled: busy, onChange: (event) => changeSize(id, Number(event.currentTarget.value)) }),
            h('span', { className: 'dfp-sizeValue' }, size + 'px'),
            h('button', { type: 'button', className: 'dfp-btn dfp-btnSmall', disabled: busy, onClick: () => resetRole(id) }, t('role.reset')),
          ),
        )
      })

      const filterChips = FILTERS.map((id) => h('button', { key: id, type: 'button', className: 'dfp-filter', 'aria-pressed': String(filter === id), onClick: () => setFilter(id) }, t('filter.' + id)))
      const recentFonts = query === '' && filter === 'all' && recents.length > 0 ? recents.map((name) => allFonts.find((font) => font.family === name)).filter(Boolean) : []
      const recentChips = recentFonts.map((font) => h('button', { key: 'recent-' + font.family, type: 'button', className: 'dfp-recent', title: t('recents.label'), onClick: () => pick(font) }, font.family))
      const presetText = previewText === '' ? DEFAULT_PREVIEW : previewText
      const rows = filtered.map((font) => {
        const detection = availability[font.family]
        const unavailable = detection !== undefined && detection.available === false
        const isCurrent = activeFamily !== '' && (activeFamily === font.family || activeFamily === font.zh)
        const isFavorite = favorites.includes(font.family)
        return h('div', { key: font.family, className: 'dfp-rowWrap', 'data-current': String(isCurrent), 'aria-current': isCurrent ? 'true' : undefined },
          h('button', { type: 'button', className: 'dfp-row', disabled: busy || unavailable, title: unavailable ? font.family + ' · ' + t('row.unavailable') : font.family + (font.zh ? '（' + font.zh + '）' : ''), onClick: () => pick(font) },
            h('span', { className: 'dfp-preview', style: { fontFamily: cssFamily(detection && detection.use ? detection.use : font.family) + ', sans-serif' }, 'aria-hidden': 'true' }, presetText),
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

      const builtinItems = BUILTIN_PRESETS.map((preset) => h('div', { key: preset.id, className: 'dfp-preset' },
        h('div', { className: 'dfp-presetInfo' }, h('span', { className: 'dfp-presetName' }, t(preset.nameKey)), h('span', { className: 'dfp-presetDesc' }, t(preset.descKey))),
        h('button', { type: 'button', className: 'dfp-btn dfp-btnSmall', 'aria-label': t('aria.presetApply', { name: t(preset.nameKey) }), disabled: busy, onClick: () => applyBuiltinPreset(preset) }, t('presets.apply')),
      ))
      const customItems = presets.length === 0 ? [h('div', { key: 'empty', className: 'dfp-empty' }, t('presets.empty'))] : presets.map((preset) => h('div', { key: preset.id, className: 'dfp-preset' },
        h('div', { className: 'dfp-presetInfo' }, h('span', { className: 'dfp-presetName' }, preset.name), h('span', { className: 'dfp-presetDesc' }, [preset.fontFamilies.text, preset.fontFamilies.code, preset.fontFamilies.terminal].map((item) => item || t('tab.default')).join(' / '))),
        h('div', { className: 'dfp-presetActions' },
          h('button', { type: 'button', className: 'dfp-btn dfp-btnSmall', 'aria-label': t('aria.presetApply', { name: preset.name }), disabled: busy, onClick: () => applyCustomPreset(preset) }, t('presets.apply')),
          h('button', { type: 'button', className: 'dfp-btn dfp-btnSmall', 'aria-label': t('aria.presetDelete', { name: preset.name }), onClick: () => deletePreset(preset.id) }, t('presets.delete')),
        ),
      ))

      const bigPreviewStyle = { fontSize: activeSize + 'px' }
      if (activeFamily !== '') bigPreviewStyle.fontFamily = cssFamily(activeFamily)

      return h('div', { className: 'dfp-page' },
        h('style', null, CSS),
        h('header', { className: 'dfp-header' },
          h('h1', { className: 'dfp-title' }, t('title')),
          h('p', { className: 'dfp-sub' }, t('subtitle')),
        ),
        h('div', { className: 'dfp-body' },
          h('div', { className: 'dfp-roletabs', role: 'group', 'aria-label': t('role.group') }, roleCards),
          activeMissing ? h('div', { className: 'dfp-warning', role: 'alert' },
            h('span', { className: 'dfp-warningText' }, t('warning.missing', { role: roleLabel(role), family: activeFamily })),
            h('button', { type: 'button', className: 'dfp-btn dfp-btnSmall', disabled: busy, onClick: () => resetRole(role) }, t('role.reset')),
          ) : null,
          h('section', { className: 'dfp-card' },
            h('div', { className: 'dfp-cardHead' }, h('span', null, t('presets.title')), h('span', { className: 'dfp-meta' }, t('presets.builtin'))),
            h('div', { className: 'dfp-presets' }, builtinItems),
            h('div', { className: 'dfp-cardHead' }, h('span', null, t('presets.custom')), h('span', { className: 'dfp-meta' }, String(presets.length))),
            h('div', { className: 'dfp-presets' }, customItems),
            h('div', { className: 'dfp-presetSave' },
              h('input', { className: 'dfp-text', type: 'text', placeholder: t('presets.namePlaceholder'), 'aria-label': t('presets.namePlaceholder'), value: presetName, onChange: (event) => setPresetName(event.currentTarget.value) }),
              h('button', { type: 'button', className: 'dfp-btn dfp-btnSmall', disabled: busy, onClick: savePreset }, t('presets.save')),
              h('button', { type: 'button', className: 'dfp-btn dfp-btnSmall', onClick: exportPresets }, t('presets.export')),
              h('label', { className: 'dfp-btn dfp-btnSmall' }, t('presets.import'), h('input', { type: 'file', accept: 'application/json,.json', style: { display: 'none' }, onChange: importPresets })),
            ),
          ),
          h('section', { className: 'dfp-card' },
            h('div', { className: 'dfp-cardHead' }, h('span', null, t('preview.title')), h('span', { className: 'dfp-meta' }, t('preview.label'))),
            h('div', { className: 'dfp-cardBody' },
              h('input', { className: 'dfp-text', type: 'text', placeholder: t('preview.placeholder'), 'aria-label': t('preview.label'), value: previewText, onChange: (event) => { const value = event.currentTarget.value; setPreviewText(value); writePreviewText(value) } }),
              h('div', { className: 'dfp-previewBig', style: bigPreviewStyle }, presetText),
            ),
          ),
          h('section', { className: 'dfp-card' },
            h('div', { className: 'dfp-cardHead' },
              h('span', null, t('list.label')),
              h('span', { className: 'dfp-toolbarInfo' }, payload === null ? t('count.reading') : t('toolbar.count', { shown: filtered.length, total: allFonts.length })),
            ),
            h('div', { className: 'dfp-cardBody' },
              h('div', { className: 'dfp-toolbar' },
                h('input', { className: 'dfp-search', type: 'search', placeholder: t('search.placeholder'), value: search, 'aria-label': t('search.label'), onChange: (event) => setSearch(event.currentTarget.value) }),
                h('button', { type: 'button', className: 'dfp-btn dfp-btnSmall', disabled: busy, onClick: () => { setBusy(true); setNotice(null); fetch(API + '/fonts?refresh=1', { cache: 'no-store' }).then((response) => { if (!response.ok) throw new Error('HTTP ' + response.status); return response.json() }).then((data) => { setPayload(data); setNotice({ text: t('notice.refreshed'), tone: 'ok' }) }).catch((cause) => setNotice({ text: t('notice.refreshFailed', { error: cause && cause.message ? cause.message : cause }), tone: 'error' })).finally(() => setBusy(false)) } }, t('toolbar.refresh')),
                h('button', { type: 'button', className: 'dfp-btn dfp-btnSmall', disabled: busy, onClick: resetAll }, t('toolbar.resetAll')),
              ),
              h('div', { className: 'dfp-filters', role: 'group', 'aria-label': t('filter.label') },
                h('span', { className: 'dfp-filterLabel' }, t('filter.label')),
                filterChips,
              ),
              recentChips.length > 0 ? h('div', { className: 'dfp-recents', role: 'group', 'aria-label': t('recents.label') }, h('span', { className: 'dfp-filterLabel' }, t('recents.label')), recentChips) : null,
              h('div', { className: 'dfp-notice', 'data-tone': notice !== null && notice.tone === 'error' ? 'error' : notice !== null && notice.tone === 'warn' ? 'warn' : 'info', role: 'status', 'aria-live': 'polite' }, notice === null ? '' : notice.text),
              error !== '' ? h('div', { className: 'dfp-list' }, h('div', { className: 'dfp-empty' }, t('error.load', { error }), h('button', { type: 'button', className: 'dfp-btn dfp-btnSmall', onClick: () => load(false) }, t('error.retry')))) : null,
              payload === null && error === '' ? h('div', { className: 'dfp-list' }, h('div', { className: 'dfp-loadingText' }, t('count.reading')), h('div', { className: 'dfp-skeletons', 'aria-hidden': 'true' }, Array.from({ length: 6 }, (_, index) => h('div', { key: index, className: 'dfp-skeleton' })))) : null,
              payload !== null && error === '' ? h('div', { className: 'dfp-list', 'aria-label': t('list.label'), 'aria-busy': String(busy) }, filtered.length === 0 ? h('div', { className: 'dfp-empty' }, query === '' ? (filter === 'all' ? t('empty.noFonts') : t('empty.noFilter')) : t('empty.noMatch', { query: search })) : rows) : null,
              h('p', { className: 'dfp-note' }, t('note') + (stats === '' ? '' : ' ' + stats)),
            ),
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
