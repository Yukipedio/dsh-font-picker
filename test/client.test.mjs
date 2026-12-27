// Client tests for dsh-font-picker: registration, card UI, three-role Claude Style mode,
// fallback mode, smooth size control, presets, accessibility and i18n checks.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const CLIENT_PATH = new URL('../client.js', import.meta.url)
const CLIENT_TEXT = readFileSync(CLIENT_PATH, 'utf8')

let definition
globalThis.window = {
  __ModuleLoader__: {
    load(value) { definition = value },
  },
}
const storage = new Map()
globalThis.localStorage = {
  getItem: (key) => (storage.has(key) ? storage.get(key) : null),
  setItem: (key, value) => storage.set(key, String(value)),
  removeItem: (key) => storage.delete(key),
}

await import(CLIENT_PATH.href)

const LOCALE_MAP = {
  sidebar: '字体',
  title: '字体中心',
  subtitle: '管理正文 / 界面与代码块的字体和字号，保存可复用的排版方案；终端字体会跟随正文 / 界面字体。',
  'subtitle.styled': '为正文、界面与代码分别选择字体，保存可复用的排版方案；终端字体跟随界面字体（未设置时跟随正文）。',
  'role.group': '应用范围',
  'role.text': '正文 / 界面',
  'role.code': '代码块',
  'role.prose': '正文字体',
  'role.ui': '界面字体',
  'role.codeStyled': '代码字体',
  'tab.default': '默认字体',
  'size.label': '字号',
  'size.text': '正文字号',
  'size.code': '代码字号',
  'role.reset': '恢复默认',
  'toolbar.refresh': '刷新列表',
  'toolbar.resetAll': '全部恢复默认',
  'count.reading': '正在读取…',
  'search.label': '搜索字体',
  'library.title': '字体库',
  'library.target': '正在为「{role}」选择字体',
  'list.label': '已安装字体列表',
  'filter.label': '字体来源',
  'filter.all': '全部',
  'filter.favorites': '收藏',
  'filter.system': '系统',
  'filter.user': '用户',
  'filter.custom': '自定义',
  'recents.label': '最近使用',
  'row.current': '使用中',
  'row.unavailable': '本机不可用',
  'more.summary': '更多设置：字号、预览文字与方案',
  'preview.label': '预览文本',
  'preview.placeholder': '输入预览文字，留空显示示例…',
  'preview.card': 'DeepSeek\n探索未至之境',
  'presets.title': '排版方案',
  'presets.builtin': '内置方案',
  'presets.manage': '保存与导入导出',
  'presets.custom': '我的方案',
  'presets.apply': '应用',
  'presets.save': '保存当前为方案',
  'presets.delete': '删除',
  'presets.export': '导出方案',
  'presets.import': '导入方案',
  'presets.empty': '还没有自定义方案。',
  'presets.missing': '部分字体未安装，已保留这些角色当前的字体',
  'presets.rationale': '方案依据',
  'presets.fallback': '内置方案按跨平台常见字体的顺序查找本机已安装项：Windows、macOS、Linux 的系统字体都会被尝试，最后以通用字族（serif / sans-serif / monospace）兜底；不会把缺少的字体写进设置。若仍无可用项，会保留你当前的字体并在提示中说明。',
  'accent.label': '配色',
  'accent.native': '跟随 DSH',
  'accent.jade': '青瓷',
  'accent.amber': '暖陶',
  'accent.berry': '莓果',
  'preset.default': '默认',
  'preset.default.desc': 'DSH 原生字体栈与默认字号',
  'preset.default.why': '恢复默认字体与字号。',
  'preset.reading': '阅读',
  'preset.reading.desc': '衬线优先 · 正文 16px · 代码 12px',
  'preset.reading.why': '正文优先选择楷体或衬线字体，字号 16px 适合长文阅读；界面保持无衬线。',
  'preset.coding': '编程',
  'preset.coding.desc': '清晰无衬线 · 正文 14px · 代码 12px',
  'preset.coding.why': '正文与界面使用清晰无衬线，代码等宽 12px 便于辨识。',
  'preset.compact': '紧凑',
  'preset.compact.desc': '系统无衬线 · 正文 13px · 代码 11px',
  'preset.compact.why': '正文 13px、代码 11px，紧凑但保留可读性。',
  'aria.size': '{role}字号',
  'aria.presetApply': '应用方案 {name}',
  'aria.presetDelete': '删除方案 {name}',
}

const PAYLOAD = {
  count: 2,
  scanned: 2,
  faces: 2,
  skipped: 0,
  registered: 2,
  errors: [],
  dirs: ['/usr/share/fonts', '/System/Library/Fonts'],
  families: [
    { family: 'LXGW WenKai', zh: '霞鹜文楷', weights: [400], styles: ['Regular'], sources: ['user'], files: ['LXGWWenKai-Regular.ttf'], registered: true },
    { family: 'Arial', zh: '', weights: [400, 700], styles: ['Regular', 'Bold'], sources: ['system'], files: ['arial.ttf', 'arialbd.ttf'], registered: true },
  ],
}

const DEFAULT_SNAPSHOT = {
  families: { text: '', code: '', terminal: '' },
  sizes: { text: 14, code: 11, terminal: 13 },
  claude: { available: false, prose: '', ui: '', code: '' },
}

function styledSnapshot({ claude = {}, sizes = {}, families = {} } = {}) {
  return {
    families: { text: '', code: '', terminal: '', ...families },
    sizes: { text: 14, code: 11, terminal: 13, ...sizes },
    claude: { available: true, prose: '', ui: '', code: '', ...claude },
  }
}

function fakeReact(hookValues) {
  let hook = 0
  const React = {
    createElement: (type, props, ...children) => ({ type, props: props || {}, children: children.flat() }),
    useState: (initial) => {
      const index = hook++
      return [index in hookValues ? hookValues[index] : initial, () => {}]
    },
    useEffect: () => { hook++ },
    useRef: (initial) => ({ current: initial }),
  }
  return React
}

function boot(hookValues, theme) {
  const calls = { register: 0, subscribe: 0, getTheme: 0 }
  const registrations = []
  const injections = []
  const families = theme && theme.families ? theme.families : { text: '', code: '', terminal: '' }
  const sizes = theme && theme.sizes ? theme.sizes : { text: 14, code: 11, terminal: 13 }
  const context = {
    theme: {
      getTheme() {
        calls.getTheme += 1
        return { fontFamilies: families, fontSizes: sizes }
      },
    },
    locale: {
      register() { calls.register += 1 },
      bind() {
        return (key) => (Object.prototype.hasOwnProperty.call(LOCALE_MAP, key) ? LOCALE_MAP[key] : key)
      },
      subscribe() { calls.subscribe += 1; return () => {} },
    },
    on() {},
    effect(fn) { fn() },
    slots: {
      inject(slot, callback) { injections.push(slot); callback() },
      register(options, component) { registrations.push({ options, component }) },
    },
  }
  const plugin = definition.factory((name) => {
    if (name === 'react') return fakeReact(hookValues)
    throw new Error('unexpected require: ' + name)
  })
  plugin.apply(context)
  return { plugin, calls, registrations, injections }
}

function renderPage(hookValues, theme) {
  const { registrations } = boot(hookValues, theme)
  const page = registrations.find((entry) => entry.options.name === 'main')
  assert.ok(page, 'main registration must exist')
  const tree = page.component({})
  const elements = []
  const texts = []
  const walk = (node) => {
    if (node === null || node === undefined || node === false) return
    if (Array.isArray(node)) { for (const child of node) walk(child); return }
    if (typeof node === 'string' || typeof node === 'number') { texts.push(String(node)); return }
    elements.push(node)
    for (const child of node.children || []) walk(child)
  }
  walk(tree)
  return { elements, texts }
}

const byClass = (elements, className) => elements.filter((item) => item.props && item.props.className === className)
const hasClass = (elements, className) => elements.filter((item) => item.props && typeof item.props.className === 'string' && item.props.className.split(/\s+/u).includes(className))
function textOf(node) {
  if (node === null || node === undefined || node === false) return ''
  if (Array.isArray(node)) return node.map(textOf).join('')
  if (typeof node === 'string' || typeof node === 'number') return String(node)
  return (node.children || []).map(textOf).join('')
}

function hooks(overrides = {}) {
  return [
    overrides.snapshot || DEFAULT_SNAPSHOT,
    overrides.payload === undefined ? null : overrides.payload,
    overrides.error || '',
    overrides.role || 'text',
    overrides.search || '',
    Boolean(overrides.busy),
    overrides.notice || null,
    overrides.availability || {},
    overrides.filter || 'all',
    overrides.recents || [],
    overrides.favorites || [],
    overrides.presets || [],
    overrides.previewText === undefined ? '' : overrides.previewText,
    overrides.presetName || '',
    overrides.accent || 'native',
  ]
}

function themeFor(snapshot) {
  return { families: snapshot.families, sizes: snapshot.sizes }
}

async function capturePatch(node) {
  const calls = []
  const originalFetch = globalThis.fetch
  globalThis.fetch = async (url, options = {}) => {
    calls.push({ url: String(url), patch: options.body ? JSON.parse(options.body).patch : null })
    return {
      ok: true,
      status: 200,
      json: async () => ({
        ok: true,
        fontFamilies: { text: '', code: '', terminal: '' },
        fontSizes: { text: 14, code: 11, terminal: 13 },
      }),
    }
  }
  try {
    node.props.onClick()
    await new Promise((resolve) => setTimeout(resolve, 0))
  } finally {
    globalThis.fetch = originalFetch
  }
  return calls
}

test('registers the sidebar entry and main page through the right services', () => {
  const { plugin, calls, registrations, injections } = boot(hooks(), themeFor(DEFAULT_SNAPSHOT))
  assert.deepEqual([...plugin.inject].sort(), ['locale', 'slots', 'theme'])
  assert.deepEqual(injections, ['sidebar.panellist', 'main'])
  assert.equal(calls.register, 1)
  assert.equal(calls.subscribe, 1)
  assert.equal(calls.getTheme, 1)
  assert.equal(registrations.length, 2)
  assert.equal(registrations[0].options.id, 'dsh-font-picker')
  assert.equal(registrations[0].options.order, 40)
  assert.equal(registrations[0].options.label(), '字体')
  assert.equal(registrations[1].options.key, 'dsh-font-picker')
})

test('loading state renders skeleton tiles, fallback role cards and folded more settings', () => {
  const { elements, texts } = renderPage(hooks({ role: 'text' }), themeFor(DEFAULT_SNAPSHOT))
  assert.equal(byClass(elements, 'dfp-skeleton').length, 6)
  assert.ok(texts.some((text) => text.includes('正在读取')))
  assert.ok(texts.includes('字体中心'))
  const cards = byClass(elements, 'dfp-roleCard')
  assert.equal(cards.length, 2)
  assert.deepEqual(byClass(elements, 'dfp-roleName').map(textOf), ['正文 / 界面', '代码块'])
  assert.ok(!texts.some((text) => text.includes('undefined')))
  const more = byClass(elements, 'dfp-more')[0]
  assert.equal(more.type, 'details')
  assert.equal(textOf(more.children[0]), '更多设置：字号、预览文字与方案')
  assert.ok(byClass(elements, 'dfp-library').length === 1)
  assert.equal(byClass(elements, 'dfp-sidebar').length, 0)
})

test('loaded fallback workbench renders two role cards, preview, sliders, presets and accents', () => {
  const snapshot = {
    families: { text: '"LXGW WenKai"', code: '', terminal: 'monospace' },
    sizes: { text: 16, code: 12, terminal: 13 },
    claude: { available: false, prose: '', ui: '', code: '' },
  }
  const { elements, texts } = renderPage(hooks({ payload: PAYLOAD, snapshot }), themeFor(snapshot))
  const rows = byClass(elements, 'dfp-row')
  assert.equal(rows.length, 2)
  assert.equal(byClass(elements, 'dfp-rowWrap').filter((row) => row.props['data-current'] === 'true').length, 1)
  assert.ok(texts.some((text) => text.includes('霞鹜文楷')))

  const cards = byClass(elements, 'dfp-roleCard')
  assert.equal(cards.length, 2)
  assert.equal(byClass(elements, 'dfp-roleCards')[0].props['data-count'], '2')
  assert.equal(cards[0].props['aria-pressed'], 'true')
  assert.deepEqual(byClass(elements, 'dfp-roleName').map(textOf), ['正文 / 界面', '代码块'])
  assert.deepEqual(byClass(elements, 'dfp-roleCurrentText').map(textOf), ['LXGW WenKai', '默认字体'])
  const previewTitles = byClass(elements, 'dfp-rolePreviewTitle')
  assert.ok(previewTitles[0].props.style.fontFamily.includes('LXGW WenKai'))
  assert.deepEqual(previewTitles.map(textOf), ['DeepSeek', 'DeepSeek'])
  assert.deepEqual(byClass(elements, 'dfp-rolePreviewSub').map(textOf), ['探索未至之境', '探索未至之境'])
  assert.ok(!texts.some((text) => text.includes('终端字体会跟随这里的字体设置。')))

  const ranges = byClass(elements, 'dfp-sizeRange')
  assert.equal(ranges.length, 2)
  assert.equal(ranges[0].props.value, undefined, 'the range input must be uncontrolled')
  assert.equal(ranges[1].props.value, undefined, 'the range input must be uncontrolled')
  assert.equal(ranges[0].props.defaultValue, 16)
  assert.equal(ranges[1].props.defaultValue, 12)
  assert.equal(ranges[0].props.min, 10)
  assert.equal(ranges[0].props.max, 22)
  assert.equal(ranges[1].props.min, 10)
  assert.equal(ranges[1].props.max, 16)
  assert.notEqual(ranges[0].props.disabled, true)

  const target = byClass(elements, 'dfp-target')[0]
  assert.equal(textOf(target), '正在为「正文 / 界面」选择字体')
  const search = elements.find((item) => item.props && item.props.className === 'dfp-search')
  assert.equal(search.props['aria-label'], '搜索字体')
  const list = elements.find((item) => item.props && item.props.className === 'dfp-list' && item.props['aria-label'] === '已安装字体列表')
  assert.ok(list, 'list must carry an aria-label')
  const notice = byClass(elements, 'dfp-notice')[0]
  assert.equal(notice.props['aria-live'], 'polite')
  assert.equal(notice.props.role, 'status')

  const builtins = byClass(elements, 'dfp-builtinPreset')
  assert.deepEqual(builtins.map((item) => textOf(item.children[0])), ['默认', '阅读', '编程', '紧凑'])
  assert.deepEqual(builtins.map((item) => textOf(item.children[1])), ['14 / 11px', '16 / 12px', '14 / 12px', '13 / 11px'])
  assert.equal(byClass(elements, 'dfp-customPreset').length, 0)

  const rationale = byClass(elements, 'dfp-rationale')[0]
  assert.equal(rationale.type, 'details')
  assert.equal(textOf(rationale.children[0]), '方案依据')
  assert.equal(byClass(elements, 'dfp-whyItem').length, 4)
  assert.ok(texts.some((text) => text.includes('跨平台常见字体')))

  const page = byClass(elements, 'dfp-page')[0]
  assert.equal(page.props['data-accent'], 'native')
  const swatches = byClass(elements, 'dfp-accentSwatch')
  assert.deepEqual(swatches.map((item) => item.props['aria-label']), ['跟随 DSH', '青瓷', '暖陶', '莓果'])
  assert.deepEqual(swatches.map(textOf), ['跟随 DSH', '青瓷', '暖陶', '莓果'])
  assert.equal(swatches.filter((item) => item.props['aria-pressed'] === 'true').length, 1)
  assert.equal(swatches[0].props['aria-pressed'], 'true')

  const resetAll = hasClass(elements, 'dfp-resetAll')
  assert.equal(resetAll.length, 1)
  assert.equal(textOf(resetAll[0]), '全部恢复默认')
  assert.ok(textOf(byClass(elements, 'dfp-header')[0]).includes('全部恢复默认'))
  const manager = byClass(elements, 'dfp-presetManager')[0]
  assert.equal(manager.type, 'details')
  assert.equal(textOf(manager.children[0]), '保存与导入导出')
  const entryIndex = (className) => elements.findIndex((item) => item.props && item.props.className === className)
  assert.ok(entryIndex('dfp-more') < entryIndex('dfp-library'), 'more settings should sit above the font library')
})

test('the in-use font is listed first while other fonts keep their original order', () => {
  const snapshot = {
    families: { text: '"Arial"', code: '', terminal: '' },
    sizes: { text: 14, code: 11, terminal: 13 },
    claude: { available: false, prose: '', ui: '', code: '' },
  }
  const active = renderPage(hooks({ payload: PAYLOAD, snapshot }), themeFor(snapshot))
  const rows = byClass(active.elements, 'dfp-row')
  assert.ok(rows[0].props.title.startsWith('Arial'), 'the in-use font must be first')
  assert.ok(rows[1].props.title.startsWith('LXGW WenKai'), 'remaining fonts keep their order')
  assert.equal(byClass(active.elements, 'dfp-rowWrap')[0].props['data-current'], 'true')

  const fallback = renderPage(hooks({ payload: PAYLOAD }), themeFor(DEFAULT_SNAPSHOT))
  const plainRows = byClass(fallback.elements, 'dfp-row')
  assert.ok(plainRows[0].props.title.startsWith('LXGW WenKai'), 'without an active font the original order is kept')
  assert.ok(plainRows[1].props.title.startsWith('Arial'))
})

test('Claude Style mode renders prose, interface and code cards with independent current fonts', () => {
  const snapshot = styledSnapshot({
    claude: { prose: 'LXGW WenKai', ui: 'Arial', code: 'monospace' },
    sizes: { text: 16, code: 12 },
  })
  const { elements, texts } = renderPage(hooks({ payload: PAYLOAD, snapshot }), themeFor(snapshot))
  const cards = byClass(elements, 'dfp-roleCard')
  assert.equal(cards.length, 3)
  assert.equal(byClass(elements, 'dfp-roleCards')[0].props['data-count'], '3')
  assert.equal(cards[0].props['aria-pressed'], 'true')
  assert.deepEqual(byClass(elements, 'dfp-roleName').map(textOf), ['正文字体', '界面字体', '代码字体'])
  assert.deepEqual(byClass(elements, 'dfp-roleCurrentText').map(textOf), ['LXGW WenKai', 'Arial', 'monospace'])
  assert.ok(texts.some((text) => text.includes('分别选择字体')))
  const titles = byClass(elements, 'dfp-rolePreviewTitle')
  assert.ok(titles[0].props.style.fontFamily.includes('LXGW WenKai'))
  assert.ok(titles[1].props.style.fontFamily.includes('Arial'))
  assert.ok(titles[2].props.style.fontFamily.includes('monospace'))
  assert.equal(textOf(byClass(elements, 'dfp-target')[0]), '正在为「正文字体」选择字体')
  const ranges = byClass(elements, 'dfp-sizeRange')
  assert.equal(ranges.length, 2, 'interface font size stays with DSH/theme; only text and code have size sliders')
  assert.deepEqual(ranges.map((item) => item.props.defaultValue), [16, 12])
  assert.deepEqual(ranges.map((item) => item.props.value), [undefined, undefined])
})

test('selecting the interface card updates the card state, preview target and accessibility attrs', () => {
  const snapshot = styledSnapshot({
    claude: { prose: 'LXGW WenKai', ui: 'Arial', code: 'monospace' },
    sizes: { text: 14, code: 11 },
  })
  const { elements } = renderPage(hooks({ payload: PAYLOAD, snapshot, role: 'ui' }), themeFor(snapshot))
  const cards = byClass(elements, 'dfp-roleCard')
  assert.equal(cards.length, 3)
  assert.equal(cards[1].props['aria-pressed'], 'true')
  assert.equal(textOf(byClass(elements, 'dfp-target')[0]), '正在为「界面字体」选择字体')
  assert.equal(byClass(elements, 'dfp-roleTabs').length, 0)
})

test('choosing a fallback text/UI font also syncs the terminal font', async () => {
  const { elements } = renderPage(hooks({ payload: PAYLOAD, role: 'text' }), themeFor(DEFAULT_SNAPSHOT))
  const row = byClass(elements, 'dfp-row').find((item) => item.props.title.startsWith('Arial'))
  const calls = await capturePatch(row)
  assert.deepEqual(calls[0].patch, { textFontFamily: 'Arial', terminalFontFamily: 'Arial' })
})

test('choosing a fallback code font does not touch text or terminal fonts', async () => {
  const { elements } = renderPage(hooks({ payload: PAYLOAD, role: 'code' }), themeFor(DEFAULT_SNAPSHOT))
  const row = byClass(elements, 'dfp-row').find((item) => item.props.title.startsWith('Arial'))
  const calls = await capturePatch(row)
  assert.deepEqual(calls[0].patch, { codeFontFamily: 'Arial' })
})

test('choosing prose, interface or code in Claude Style mode writes its font list and mirrors native fallbacks', async () => {
  const make = (claude, role) => {
    const snapshot = styledSnapshot({ claude })
    return renderPage(hooks({ payload: PAYLOAD, snapshot, role }), themeFor(snapshot)).elements
  }
  const pickArial = async (elements) => {
    const row = byClass(elements, 'dfp-row').find((item) => item.props.title.startsWith('Arial'))
    return (await capturePatch(row))[0].patch
  }
  assert.deepEqual(await pickArial(make({ prose: '', ui: '', code: '' }, 'text')), {
    textFontFamily: '', terminalFontFamily: 'Arial', codeFontFamily: '', style: { prose: 'Arial' },
  })
  assert.deepEqual(await pickArial(make({ prose: 'LXGW WenKai', ui: '', code: '' }, 'ui')), {
    textFontFamily: '', terminalFontFamily: 'Arial', codeFontFamily: '', style: { ui: 'Arial' },
  })
  assert.deepEqual(await pickArial(make({ prose: 'LXGW WenKai', ui: 'Arial', code: '' }, 'code')), {
    textFontFamily: '', terminalFontFamily: 'Arial', codeFontFamily: 'Arial', style: { code: 'Arial' },
  })
})

test('size sliders are immediate/optimistic and coalesce writes after dragging pauses', async () => {
  const { elements } = renderPage(hooks({ payload: PAYLOAD }), themeFor(DEFAULT_SNAPSHOT))
  const ranges = byClass(elements, 'dfp-sizeRange')
  assert.equal(ranges.length, 2)
  assert.notEqual(ranges[0].props.disabled, true)
  assert.equal(typeof ranges[0].props.onPointerDown, 'function')
  assert.equal(typeof ranges[0].props.onPointerUp, 'function')
  const calls = []
  const originalFetch = globalThis.fetch
  globalThis.fetch = async (url, options = {}) => {
    calls.push(options.body ? JSON.parse(options.body).patch : null)
    return {
      ok: true,
      status: 200,
      json: async () => ({ ok: true, fontFamilies: { text: '', code: '', terminal: '' }, fontSizes: { text: 14, code: 11, terminal: 13 } }),
    }
  }
  try {
    ranges[0].props.onChange({ currentTarget: { value: 18 } })
    ranges[0].props.onChange({ currentTarget: { value: 19 } })
    ranges[0].props.onChange({ currentTarget: { value: 20 } })
    assert.equal(calls.length, 0, 'writes are debounced while dragging')
    await new Promise((resolve) => setTimeout(resolve, 230))
    assert.equal(calls.length, 1)
    assert.deepEqual(calls[0], { fontSize: 20 })
  } finally {
    globalThis.fetch = originalFetch
  }
})

test('releasing a dragged size slider flushes the final value while the debounce timer still runs', async () => {
  const { elements } = renderPage(hooks({ payload: PAYLOAD }), themeFor(DEFAULT_SNAPSHOT))
  const range = byClass(elements, 'dfp-sizeRange')[0]
  assert.equal(range.props.value, undefined, 'the native thumb must not be reset mid-drag')
  assert.equal(range.props.defaultValue, 14)
  const calls = []
  const originalFetch = globalThis.fetch
  globalThis.fetch = async (url, options = {}) => {
    calls.push(options.body ? JSON.parse(options.body).patch : null)
    return {
      ok: true,
      status: 200,
      json: async () => ({ ok: true, fontFamilies: { text: '', code: '', terminal: '' }, fontSizes: { text: 20, code: 11, terminal: 13 } }),
    }
  }
  try {
    range.props.onPointerDown({ pointerId: 1, currentTarget: {} })
    range.props.onChange({ currentTarget: { value: 18 } })
    range.props.onChange({ currentTarget: { value: 20 } })
    await new Promise((resolve) => setTimeout(resolve, 170))
    assert.equal(calls.length, 0, 'a held pointer must not trigger a write even after the debounce pause')
    range.props.onPointerUp({ currentTarget: { value: 20 } })
    await new Promise((resolve) => setTimeout(resolve, 20))
    assert.equal(calls.length, 1)
    assert.deepEqual(calls[0], { fontSize: 20 })
    range.props.onBlur({ currentTarget: { value: 20 } })
    await new Promise((resolve) => setTimeout(resolve, 20))
    assert.equal(calls.length, 1, 'blur after release must not write the same value twice')
  } finally {
    globalThis.fetch = originalFetch
  }
})

test('built-in reading preset in fallback mode uses a generic fallback and syncs terminal with text', async () => {
  const { elements } = renderPage(hooks({ payload: PAYLOAD }), themeFor(DEFAULT_SNAPSHOT))
  const reading = byClass(elements, 'dfp-builtinPreset').find((item) => item.props['aria-label'] === '应用方案 阅读')
  const calls = await capturePatch(reading)
  assert.deepEqual(calls[0].patch, {
    textFontFamily: 'LXGW WenKai',
    terminalFontFamily: 'LXGW WenKai',
    codeFontFamily: 'monospace',
    fontSize: 16,
    codeFontSize: 12,
  })
})

test('built-in reading preset in Claude Style mode sets prose, interface and code independently', async () => {
  const snapshot = styledSnapshot()
  const { elements } = renderPage(hooks({ payload: PAYLOAD, snapshot }), themeFor(snapshot))
  const reading = byClass(elements, 'dfp-builtinPreset').find((item) => item.props['aria-label'] === '应用方案 阅读')
  const calls = await capturePatch(reading)
  assert.deepEqual(calls[0].patch, {
    textFontFamily: '',
    terminalFontFamily: 'Arial',
    codeFontFamily: 'monospace',
    style: { prose: 'LXGW WenKai', ui: 'Arial', code: 'monospace' },
    fontSize: 16,
    codeFontSize: 12,
  })
})

test('built-in reading preset falls back to generic families on a machine with no matching fonts', async () => {
  const emptyPayload = { ...PAYLOAD, count: 0, faces: 0, registered: 0, families: [] }
  const { elements } = renderPage(hooks({ payload: emptyPayload }), themeFor(DEFAULT_SNAPSHOT))
  assert.equal(byClass(elements, 'dfp-row').length, 0)
  const reading = byClass(elements, 'dfp-builtinPreset').find((item) => item.props['aria-label'] === '应用方案 阅读')
  const calls = await capturePatch(reading)
  assert.deepEqual(calls[0].patch, {
    textFontFamily: 'serif',
    terminalFontFamily: 'serif',
    codeFontFamily: 'monospace',
    fontSize: 16,
    codeFontSize: 12,
  })
})

test('custom preset with a missing font keeps current fonts and syncs terminal with text', async () => {
  const snapshot = { families: { text: '"LXGW WenKai"', code: '', terminal: '' }, sizes: { text: 14, code: 11, terminal: 13 } }
  const presets = [{ id: 'p1', name: '保留当前', fontFamilies: { text: 'Not Installed', code: 'Arial', terminal: 'Ignored Terminal' }, fontSizes: { text: 15, code: 12, terminal: 16 } }]
  const { elements } = renderPage(hooks({ payload: PAYLOAD, snapshot, presets }), themeFor(snapshot))
  const apply = elements.find((item) => item.type === 'button' && item.props['aria-label'] === '应用方案 保留当前')
  const calls = await capturePatch(apply)
  assert.deepEqual(calls[0].patch, { codeFontFamily: 'Arial', fontSize: 15, codeFontSize: 12 })
})

test('Claude Style custom preset keeps an unresolved prose font while applying the other two fonts', async () => {
  const snapshot = styledSnapshot({ claude: { prose: 'LXGW WenKai', ui: '', code: '' } })
  const presets = [{ id: 'p1', name: '保留正文', fontFamilies: { text: 'Not Installed', ui: 'Arial', code: 'monospace', terminal: '' }, fontSizes: { text: 15, code: 12, terminal: 16 } }]
  const { elements } = renderPage(hooks({ payload: PAYLOAD, snapshot, presets }), themeFor(snapshot))
  const apply = elements.find((item) => item.type === 'button' && item.props['aria-label'] === '应用方案 保留正文')
  const calls = await capturePatch(apply)
  assert.deepEqual(calls[0].patch, {
    textFontFamily: '',
    terminalFontFamily: 'Arial',
    codeFontFamily: 'monospace',
    style: { ui: 'Arial', code: 'monospace' },
    fontSize: 15,
    codeFontSize: 12,
  })
})

test('custom presets accept generic CSS families and do not send terminal sizes', async () => {
  const presets = [{ id: 'p1', name: '通用回退', fontFamilies: { text: 'serif', code: 'monospace', terminal: 'serif' }, fontSizes: { text: 15, code: 12, terminal: 16 } }]
  const { elements } = renderPage(hooks({ payload: PAYLOAD, presets }), themeFor(DEFAULT_SNAPSHOT))
  const apply = elements.find((item) => item.type === 'button' && item.props['aria-label'] === '应用方案 通用回退')
  const calls = await capturePatch(apply)
  assert.deepEqual(calls[0].patch, { textFontFamily: 'serif', terminalFontFamily: 'serif', codeFontFamily: 'monospace', fontSize: 15, codeFontSize: 12 })
})

test('reset role in Claude Style mode clears one font and updates the terminal fallback', async () => {
  const snapshot = styledSnapshot({ claude: { prose: 'LXGW WenKai', ui: 'Arial', code: 'monospace' } })
  const { elements } = renderPage(hooks({ payload: PAYLOAD, snapshot, role: 'ui' }), themeFor(snapshot))
  const reset = hasClass(elements, 'dfp-btnGhost').find((item) => item.type === 'button' && textOf(item) === '恢复默认')
  assert.ok(reset)
  const calls = await capturePatch(reset)
  assert.deepEqual(calls[0].patch, {
    textFontFamily: '',
    terminalFontFamily: 'LXGW WenKai',
    codeFontFamily: 'monospace',
    style: { ui: '' },
  })
})

test('reset all restores visible roles and terminal font in fallback mode', async () => {
  const { elements } = renderPage(hooks({ payload: PAYLOAD }), themeFor(DEFAULT_SNAPSHOT))
  const all = hasClass(elements, 'dfp-resetAll')[0]
  const calls = await capturePatch(all)
  assert.deepEqual(calls[0].patch, { textFontFamily: '', terminalFontFamily: '', codeFontFamily: '', fontSize: 14, codeFontSize: 11 })
})

test('reset all clears Claude Style fonts and native fallbacks together', async () => {
  const snapshot = styledSnapshot({ claude: { prose: 'LXGW WenKai', ui: 'Arial', code: 'monospace' } })
  const { elements } = renderPage(hooks({ payload: PAYLOAD, snapshot }), themeFor(snapshot))
  const all = hasClass(elements, 'dfp-resetAll')[0]
  const calls = await capturePatch(all)
  assert.deepEqual(calls[0].patch, {
    terminalFontFamily: '',
    textFontFamily: '',
    fontSize: 14,
    codeFontFamily: '',
    codeFontSize: 11,
    style: { prose: '', ui: '', code: '' },
  })
})

test('accent themes can be selected and persisted', () => {
  const { elements, texts } = renderPage(hooks({ payload: PAYLOAD }), themeFor(DEFAULT_SNAPSHOT))
  assert.ok(texts.includes('配色'))
  const swatches = byClass(elements, 'dfp-accentSwatch')
  const jade = swatches.find((item) => item.props['aria-label'] === '青瓷')
  jade.props.onClick()
  assert.equal(storage.get('dsh-font-picker.accent.v1'), 'jade')
  storage.delete('dsh-font-picker.accent.v1')
  const themed = renderPage(hooks({ payload: PAYLOAD, accent: 'jade' }), themeFor(DEFAULT_SNAPSHOT))
  assert.equal(byClass(themed.elements, 'dfp-page')[0].props['data-accent'], 'jade')
  const jadeSwatch = byClass(themed.elements, 'dfp-accentSwatch').find((item) => item.props['aria-label'] === '青瓷')
  assert.equal(jadeSwatch.props['aria-pressed'], 'true')
})

test('search filters by localized family name', () => {
  const { elements } = renderPage(hooks({ payload: PAYLOAD, search: '霞鹜' }), themeFor(DEFAULT_SNAPSHOT))
  assert.equal(byClass(elements, 'dfp-row').length, 1)
})

test('source filter narrows the list', () => {
  const system = renderPage(hooks({ payload: PAYLOAD, filter: 'system' }), themeFor(DEFAULT_SNAPSHOT))
  assert.equal(byClass(system.elements, 'dfp-row').length, 1)
  assert.ok(system.texts.some((text) => text.includes('Arial')))
  const user = renderPage(hooks({ payload: PAYLOAD, filter: 'user' }), themeFor(DEFAULT_SNAPSHOT))
  assert.equal(byClass(user.elements, 'dfp-row').length, 1)
  assert.ok(user.texts.some((text) => text.includes('LXGW WenKai')))
})

test('favorites filter and star buttons work', () => {
  const { elements, texts } = renderPage(hooks({ payload: PAYLOAD, filter: 'favorites', favorites: ['Arial'] }), themeFor(DEFAULT_SNAPSHOT))
  assert.equal(byClass(elements, 'dfp-row').length, 1)
  assert.ok(texts.includes('Arial'))
  const stars = byClass(elements, 'dfp-star')
  assert.equal(stars.length, 1)
  assert.equal(stars[0].props['aria-pressed'], 'true')
})

test('recent picks render as shortcut chips', () => {
  const { elements, texts } = renderPage(hooks({ payload: PAYLOAD, recents: ['Arial'] }), themeFor(DEFAULT_SNAPSHOT))
  assert.equal(byClass(elements, 'dfp-recent').length, 1)
  assert.ok(texts.includes('最近使用'))
})

test('custom presets render as compact rows with apply and delete actions', () => {
  const presets = [{ id: 'p1', name: '我的阅读', fontFamilies: { text: 'LXGW WenKai', ui: 'Arial', code: 'monospace', terminal: 'LXGW WenKai' }, fontSizes: { text: 15, code: 11, terminal: 13 } }]
  const { elements, texts } = renderPage(hooks({ payload: PAYLOAD, presets }), themeFor(DEFAULT_SNAPSHOT))
  assert.ok(texts.includes('我的阅读'))
  assert.equal(byClass(elements, 'dfp-builtinPreset').length, 4)
  assert.equal(byClass(elements, 'dfp-customPreset').length, 1)
  const actions = byClass(elements, 'dfp-presetActions')
  assert.equal(actions.length, 1)
  const buttons = actions[0].children.filter((child) => child && child.type === 'button')
  assert.equal(buttons.length, 2)
  assert.equal(buttons[0].props['aria-label'], '应用方案 我的阅读')
  assert.equal(buttons[1].props['aria-label'], '删除方案 我的阅读')
  assert.equal(textOf(buttons[0]), '应用')
  assert.equal(textOf(buttons[1]), '删除')
})

test('static checks: i18n completeness (zh/en/ja), card layout, motion, focus, no CSS override', () => {
  const text = CLIENT_TEXT
  assert.ok(!text.includes('!important'), 'plugin must not inject CSS overrides')
  assert.ok(text.includes('max-width:none'), 'full-width body guard missing')
  assert.ok(text.includes('grid-template-columns:repeat(3,minmax(0,1fr))'), 'stable three-card role row missing')
  assert.ok(text.includes('.dfp-roleCards[data-count="2"]{grid-template-columns:repeat(2,minmax(0,1fr));max-width:760px;margin:0 auto}'), 'two-card fallback row missing')
  assert.ok(text.includes('.dfp-body > *{width:100%;max-width:1120px;margin-left:auto;margin-right:auto;box-sizing:border-box}'), 'unified content width guard missing')
  assert.ok(text.includes('.dfp-headerRow{display:flex;align-items:flex-start;justify-content:space-between;gap:10px 16px;flex-wrap:wrap;width:100%;max-width:1120px;margin:0 auto;box-sizing:border-box}'), 'header alignment guard missing')
  assert.ok(!text.includes('max-height:min(54vh,560px)'), 'nested font-list scroll guard missing')
  assert.ok(text.includes('.dfp-more > summary'), 'folded more-settings disclosure missing')
  assert.ok(!text.includes('dfp-sidebar'), 'legacy two-pane sidebar should stay removed')
  assert.ok(!text.includes('dfp-roleTab'), 'legacy role tabs should stay removed')
  assert.ok(!text.includes('dfp-roleChevron'), 'role-card chevron should stay removed')
  assert.ok(text.includes('Number(active(right)) - Number(active(left))'), 'in-use font pinning guard missing')
  assert.ok(text.includes('.dfp-library > *{flex:none}'), 'library flex guard missing')
  assert.ok(text.includes('.dfp-text{flex:none;width:100%;'), 'inputs must not grow vertically')
  assert.ok(text.includes('.dfp-accentName{display:inline}'), 'visible accent names guard missing')
  assert.ok(text.indexOf("h('details', { className: 'dfp-more' },") < text.indexOf("h('section', { className: 'dfp-library' },"), 'more settings must precede the font library in markup')
  assert.ok(text.includes("h('details'"), 'preset manager must be collapsible')
  assert.ok(text.includes('sizeTimers.current[id] = setTimeout'), 'debounced optimistic slider guard missing')
  assert.ok(!text.includes('setSnapshot((previous)'), 'slider drag must not rerender the whole font list')
  assert.ok(text.includes('defaultValue: value'), 'size sliders must be uncontrolled native inputs')
  assert.ok(!text.includes("step: 1, value, 'aria-label'"), 'a controlled slider value would reset the thumb mid-drag')
  assert.ok(text.includes('sizeDragging.current'), 'drag guard for slider synchronization missing')
  assert.ok(text.includes('onLostPointerCapture'), 'slider release fallback missing')
  assert.ok(text.includes('height:18px;width:100%;max-width:1120px;margin:4px auto 0;box-sizing:border-box;color:var(--dsw-alias-label-secondary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis'), 'fixed-height notice guard missing')
  assert.ok(!text.includes('.dfp-notice:empty'), 'notice must not toggle display and jump the layout')
  assert.equal((text.match(/setBusy\(true\)/g) || []).length, 1, 'routine font/size writes must not toggle global busy')
  assert.ok(!text.includes('dfp-accentSwatch[aria-pressed=true]{background:var(--dfp-accent-soft);color:var(--dfp-accent-ink);font-weight:600}'), 'accent selection must not change text weight/width')
  assert.ok(text.includes(".dfp-page[data-accent=jade]{--dfp-accent:#17877a}"), 'accent theme guard missing')
  assert.ok(text.includes('transition:background-color .16s ease'), 'interaction transitions missing')
  assert.ok(text.includes('@keyframes dfp-enter'), 'panel entrance animation missing')
  assert.ok(text.includes('@keyframes dfp-shimmer'), 'skeleton shimmer animation missing')
  assert.ok(text.includes('.dfp-notice:not(:empty){animation:dfp-noticeIn .2s ease-out}'), 'notice entrance animation missing')
  assert.ok(text.includes('prefers-reduced-motion'), 'reduced motion rule missing')
  assert.ok(text.includes('.dfp-skeleton{height:86px;border-radius:var(--dsw-radius-md,12px);background:linear-gradient(90deg,var(--dsw-alias-bg-layer-2),var(--dsw-alias-bg-layer-1),var(--dsw-alias-bg-layer-2));background-size:200% 100%;animation:dfp-shimmer 1.4s ease-in-out infinite}'), 'animated skeleton guard missing')
  assert.ok(text.includes('dfp-rationale'), 'preset rationale disclosure missing')
  assert.ok(text.includes(':focus-visible'), 'focus style missing')
  assert.ok(text.includes('@media (max-width: 820px)'), 'role-card stack breakpoint missing')
  assert.ok(text.includes('@media (max-width: 767px)'), 'responsive rule missing')
  assert.ok(text.includes('aria-current'), 'aria-current missing')

  const start = text.indexOf('const DICT = {')
  const zhStart = text.indexOf('zh: {', start)
  const enStart = text.indexOf('en: {', zhStart)
  const jaStart = text.indexOf('ja: {', enStart)
  const end = text.indexOf('\n    }', jaStart)
  const blockKeys = (block) => {
    const keys = new Set()
    for (const match of block.matchAll(/^\s*'([^']+)':/gmu)) keys.add(match[1])
    return keys
  }
  const zhKeys = blockKeys(text.slice(zhStart, enStart))
  const enKeys = blockKeys(text.slice(enStart, jaStart))
  const jaKeys = blockKeys(text.slice(jaStart, end))
  assert.ok(zhKeys.size >= 100, 'expected a real zh dictionary, got ' + zhKeys.size)
  assert.deepEqual([...zhKeys].sort(), [...enKeys].sort(), 'zh and en dictionaries must agree')
  assert.deepEqual([...zhKeys].sort(), [...jaKeys].sort(), 'zh and ja dictionaries must agree')

  const used = new Set()
  for (const match of text.matchAll(/\bt\('([^']+)'/gu)) {
    if (!match[1].endsWith('.')) used.add(match[1])
  }
  for (const role of ['text', 'code', 'terminal']) {
    used.add('role.' + role)
    used.add('role.' + role + '.hint')
  }
  for (const role of ['prose', 'ui', 'codeStyled']) used.add('role.' + role)
  for (const key of ['subtitle.styled', 'more.summary', 'preview.card']) used.add(key)
  for (const size of ['text', 'code']) used.add('size.' + size)
  for (const filter of ['all', 'favorites', 'system', 'user', 'custom']) used.add('filter.' + filter)
  for (const source of ['system', 'user', 'custom']) used.add('source.' + source)
  for (const weight of ['light', 'regular', 'medium', 'semibold', 'bold', 'black']) used.add('weight.' + weight)
  for (const preset of ['default', 'reading', 'coding', 'compact']) {
    used.add('preset.' + preset)
    used.add('preset.' + preset + '.desc')
    used.add('preset.' + preset + '.why')
  }
  for (const accent of ['label', 'native', 'jade', 'amber', 'berry']) used.add('accent.' + accent)
  used.add('aria.favorite')
  used.add('aria.unfavorite')
  const missing = [...used].filter((key) => !zhKeys.has(key))
  assert.deepEqual(missing, [], 'missing translations: ' + missing.join(', '))
})
