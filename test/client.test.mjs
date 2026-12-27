// Client tests for dsh-font-picker v3 (Font Center): module registration,
// page rendering, filters, favorites, presets, accessibility and i18n checks.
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
  'count.reading': '正在读取…',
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
  'search.label': '搜索字体',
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
  'toolbar.refresh': '刷新列表',
  'toolbar.resetAll': '全部恢复默认',
  'presets.title': '排版方案',
  'presets.builtin': '内置方案',
  'presets.custom': '我的方案',
  'presets.apply': '应用',
  'presets.save': '保存当前为方案',
  'presets.delete': '删除',
  'presets.export': '导出方案',
  'presets.import': '导入方案',
  'presets.empty': '还没有自定义方案。',
  'preview.title': '预览',
  'preview.label': '预览文本',
  'preset.default': '默认',
  'preset.default.desc': '恢复 DSH 内置字体与默认字号',
  'preset.reading': '阅读',
  'preset.reading.desc': '衬线正文 + 等宽代码，适合长时间阅读',
  'preset.coding': '编程',
  'preset.coding.desc': '清晰界面字体 + 等宽代码与终端',
  'preset.compact': '紧凑',
  'preset.compact.desc': '稍小的字号与紧凑界面字体',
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

function hooks(overrides = {}) {
  const base = [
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
  ]
  return base
}

test('registers the sidebar entry and main page through the right services', () => {
  const { plugin, calls, registrations, injections } = boot(hooks(), { families: DEFAULT_SNAPSHOT.families, sizes: DEFAULT_SNAPSHOT.sizes })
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

test('loading state renders skeleton rows, role cards and readable labels', () => {
  const { elements, texts } = renderPage(hooks({ role: 'text' }), { families: DEFAULT_SNAPSHOT.families, sizes: DEFAULT_SNAPSHOT.sizes })
  assert.equal(byClass(elements, 'dfp-skeleton').length, 6)
  assert.ok(texts.some((text) => text.includes('正在读取')))
  assert.ok(texts.includes('字体中心'))
  const cards = byClass(elements, 'dfp-rolecard')
  assert.equal(cards.length, 3)
  const labels = elements.filter((item) => item.props && item.props.className === 'dfp-rolecardLabel').map((item) => item.children[0])
  assert.deepEqual(labels, ['正文 / 界面', '代码块', '终端'])
  assert.ok(!texts.some((text) => text.includes('undefined')))
})

test('loaded state renders fonts, current marker, sizes, role cards and accessibility attributes', () => {
  const snapshot = {
    families: { text: '"LXGW WenKai"', code: '', terminal: '' },
    sizes: { text: 16, code: 12, terminal: 13 },
  }
  const { elements, texts } = renderPage(hooks({ payload: PAYLOAD, snapshot }), { families: snapshot.families, sizes: snapshot.sizes })
  const rows = byClass(elements, 'dfp-row')
  assert.equal(rows.length, 2)
  assert.equal(byClass(elements, 'dfp-rowWrap').filter((row) => row.props['data-current'] === 'true').length, 1)
  assert.ok(texts.some((text) => text.includes('霞鹜文楷')))

  const group = elements.find((item) => item.props && item.props.className === 'dfp-roletabs')
  assert.equal(group.props.role, 'group')
  assert.equal(group.props['aria-label'], '应用范围')

  const ranges = byClass(elements, 'dfp-sizeRange')
  assert.equal(ranges.length, 3)
  assert.equal(ranges[0].props.value, 16)
  assert.equal(ranges[1].props.min, 10)
  assert.equal(ranges[1].props.max, 16)

  const search = elements.find((item) => item.props && item.props.className === 'dfp-search')
  assert.equal(search.props['aria-label'], '搜索字体')
  const list = elements.find((item) => item.props && item.props.className === 'dfp-list' && item.props['aria-label'] === '已安装字体列表')
  assert.ok(list, 'list must carry an aria-label')
  const notice = elements.find((item) => item.props && item.props.className === 'dfp-notice')
  assert.equal(notice.props['aria-live'], 'polite')
  assert.equal(notice.props.role, 'status')

  const presets = byClass(elements, 'dfp-preset')
  assert.ok(presets.length >= 4, 'built-in presets should render')
  assert.ok(byClass(elements, 'dfp-previewBig').length === 1)
})

test('search filters by localized family name', () => {
  const { elements } = renderPage(hooks({ payload: PAYLOAD, search: '霞鹜' }), { families: DEFAULT_SNAPSHOT.families, sizes: DEFAULT_SNAPSHOT.sizes })
  assert.equal(byClass(elements, 'dfp-row').length, 1)
})

test('source filter narrows the list', () => {
  const system = renderPage(hooks({ payload: PAYLOAD, filter: 'system' }), { families: DEFAULT_SNAPSHOT.families, sizes: DEFAULT_SNAPSHOT.sizes })
  assert.equal(byClass(system.elements, 'dfp-row').length, 1)
  assert.ok(system.texts.some((text) => text.includes('Arial')))
  const user = renderPage(hooks({ payload: PAYLOAD, filter: 'user' }), { families: DEFAULT_SNAPSHOT.families, sizes: DEFAULT_SNAPSHOT.sizes })
  assert.equal(byClass(user.elements, 'dfp-row').length, 1)
  assert.ok(user.texts.some((text) => text.includes('LXGW WenKai')))
})

test('favorites filter and star buttons work', () => {
  const { elements, texts } = renderPage(hooks({ payload: PAYLOAD, filter: 'favorites', favorites: ['Arial'] }), { families: DEFAULT_SNAPSHOT.families, sizes: DEFAULT_SNAPSHOT.sizes })
  assert.equal(byClass(elements, 'dfp-row').length, 1)
  assert.ok(texts.includes('Arial'))
  const stars = byClass(elements, 'dfp-star')
  assert.equal(stars.length, 1)
  assert.equal(stars[0].props['aria-pressed'], 'true')
})

test('recent picks render as shortcut chips', () => {
  const { elements, texts } = renderPage(hooks({ payload: PAYLOAD, recents: ['Arial'] }), { families: DEFAULT_SNAPSHOT.families, sizes: DEFAULT_SNAPSHOT.sizes })
  assert.equal(byClass(elements, 'dfp-recent').length, 1)
  assert.ok(texts.includes('最近使用'))
})

test('custom presets render with apply and delete actions', () => {
  const presets = [{ id: 'p1', name: '我的阅读', fontFamilies: { text: 'LXGW WenKai', code: '', terminal: '' }, fontSizes: { text: 15, code: 11, terminal: 13 } }]
  const { elements, texts } = renderPage(hooks({ payload: PAYLOAD, presets }), { families: DEFAULT_SNAPSHOT.families, sizes: DEFAULT_SNAPSHOT.sizes })
  assert.ok(texts.includes('我的阅读'))
  assert.equal(byClass(elements, 'dfp-preset').length, 5)
  assert.equal(byClass(elements, 'dfp-presetActions').length, 1)
})

test('static checks: i18n completeness (zh/en/ja), focus styles, responsive rules, no CSS override', () => {
  const text = CLIENT_TEXT
  assert.ok(!text.includes('!important'), 'plugin must not inject CSS overrides')
  assert.ok(text.includes('max-width:none'), 'full-width layout guard missing')
  assert.ok(text.includes('.dfp-body > *,.dfp-cardBody > *,.dfp-list > *{flex:none}'), 'flex-shrink regression guard missing')
  assert.ok(text.includes('.dfp-text{flex:none;width:100%;'), 'input must not grow vertically in the preview card')
  assert.ok(text.includes(':focus-visible'), 'focus style missing')
  assert.ok(text.includes('@media (max-width: 767px)'), 'responsive rule missing')
  assert.ok(text.includes('prefers-reduced-motion'), 'reduced motion rule missing')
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
  assert.ok(zhKeys.size >= 70, 'expected a real zh dictionary, got ' + zhKeys.size)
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
  for (const filter of ['all', 'favorites', 'system', 'user', 'custom']) used.add('filter.' + filter)
  for (const source of ['system', 'user', 'custom']) used.add('source.' + source)
  for (const weight of ['light', 'regular', 'medium', 'semibold', 'bold', 'black']) used.add('weight.' + weight)
  for (const preset of ['default', 'reading', 'coding', 'compact']) {
    used.add('preset.' + preset)
    used.add('preset.' + preset + '.desc')
  }
  used.add('aria.favorite')
  used.add('aria.unfavorite')
  const missing = [...used].filter((key) => !zhKeys.has(key))
  assert.deepEqual(missing, [], 'missing translations: ' + missing.join(', '))
})
