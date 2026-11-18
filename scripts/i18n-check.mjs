// Lists interface texts that have no Catalan or Spanish translation yet.
//
//   npm run i18n:check              counts per language and area
//   npm run i18n:check -- --list    every missing text, with the file it comes from
//   npm run i18n:check -- --strict  exit 1 if anything is missing or broken
//
// Texts come from t('…') / translate('…') / msg('…') calls in src/ and from the strings of
// content/*.json (shown through tc(); content/ holds the active brand's
// site.json and login.json). Also
// checks that translations keep the same {placeholders} as the English, and
// lists dictionary entries no longer used anywhere.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const LANGS = ['ca', 'es']
const list = process.argv.includes('--list')
const strict = process.argv.includes('--strict')

// Same rule as translateContent() in src/@utils/i18n.ts.
const CONTENT_SKIP_KEYS = new Set([
  'name',
  'type',
  'value',
  'id',
  'url',
  'href',
  'link',
  'key',
  'options',
  'pattern',
  'icon',
  'image',
  'slug',
  'path',
  'chainId',
  'chainIds',
  'policy',
  'language',
  'date',
  'dateFormat',
  'ctaTo',
  // links of a checkbox's options; the 404 page translates its action titles
  'actions',
  // form field size and step status: values the code reads
  'size',
  'status',
  // site and cookie settings, a select's style and a header-name example
  'siteUrl',
  'siteImage',
  'cookieName',
  'selectStyle',
  'placeholder_value',
  // field values that show a field's disclaimer (compared with the form value)
  'disclaimerValues'
])
// Content that is data, not interface text.
const CONTENT_EXCLUDE = new Set([
  'networks-metadata.json',
  'repo-metadata.json'
])

const walk = (dir, test, out = []) => {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name)
    if (e.isDirectory()) {
      if (
        !['node_modules', '.next', 'i18n', '__tests__', '__mocks__'].includes(
          e.name
        )
      )
        walk(p, test, out)
    } else if (test(p)) out.push(p)
  }
  return out
}
const rel = (p) => path.relative(ROOT, p).replace(/\\/g, '/')

// ---- texts used by the code ----
const used = new Map() // text -> Set(files)
const dynamic = []
const add = (text, file) => {
  if (!text.trim() || !/[A-Za-z]/.test(text)) return
  if (!used.has(text)) used.set(text, new Set())
  used.get(text).add(file)
}
const unescape = (s, q) =>
  s
    .replace(new RegExp('\\\\' + (q === '`' ? '`' : q), 'g'), q)
    .replace(/\\n/g, '\n')
    .replace(/\\\\/g, '\\')

for (const file of walk(
  path.join(ROOT, 'src'),
  (p) => /\.(tsx?|jsx?)$/.test(p) && !/\.test\.|\.stories\./.test(p)
)) {
  // Drop comments (keeping line structure) so examples in docs are not counted.
  const src = fs
    .readFileSync(file, 'utf8')
    .replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, ' '))
    .replace(/^\s*\/\/.*$/gm, '')
  const re =
    /(?<![\w.$])(?:t|translate|msg)\(\s*(?:(['"`])((?:\\.|(?!\1)[\s\S])*?)\1|([^\s)'"`][^)]{0,40}))/g
  let m
  while ((m = re.exec(src))) {
    if (m[1]) {
      if (m[1] === '`' && m[2].includes('${'))
        dynamic.push(`${rel(file)}: t(\`${m[2].slice(0, 60)}…\`)`)
      else add(unescape(m[2], m[1]), rel(file))
    } else if (m[3] && !/^(text|vars|label|key)\b/.test(m[3])) {
      dynamic.push(`${rel(file)}: t(${m[3].trim().slice(0, 40)}…)`)
    }
  }
}

// ---- texts from content files ----
// The legal pages (content/pages/privacy/**) stay in English on purpose.
const isLegal = (p) => /[\\/]content[\\/]pages[\\/]privacy[\\/]/.test(p)
const contentFiles = [
  // content/ holds the active brand's site.json and login.json (scripts/apply-brand.cjs)
  ...walk(
    path.join(ROOT, 'content'),
    (p) =>
      p.endsWith('.json') &&
      !CONTENT_EXCLUDE.has(path.basename(p)) &&
      !isLegal(p)
  )
]
const walkJson = (value, file, key) => {
  // 'actions' are skipped, but link objects ({ title, url }, the 404 page)
  // show their title through t(action.title): count those titles as used.
  if (key === 'actions' && Array.isArray(value))
    value.forEach((a) => typeof a?.title === 'string' && add(a.title, file))
  if (key && CONTENT_SKIP_KEYS.has(key)) return
  if (typeof value === 'string') add(value, file)
  else if (Array.isArray(value)) value.forEach((v) => walkJson(v, file))
  else if (value && typeof value === 'object')
    for (const [k, v] of Object.entries(value)) walkJson(v, file, k)
}
for (const file of contentFiles)
  walkJson(JSON.parse(fs.readFileSync(file, 'utf8')), rel(file))

// 'name' keys are skipped above, but the menu and footer link names of
// site.json are shown through t(item.name): count them as used, except the
// proper names the glossary keeps as they are.
const KEPT_NAMES = new Set([
  'GitHub',
  'EMPOWER-X',
  'Empower-X',
  'ZERTIFIER',
  'Zertifier',
  'Ocean Protocol',
  'Ocean Enterprise',
  'Pontus-X',
  'MetaMask'
])
const sitePath = path.join(ROOT, 'content', 'site.json')
if (fs.existsSync(sitePath)) {
  const site = JSON.parse(fs.readFileSync(sitePath, 'utf8'))
  const names = [
    ...(site.menu || []).map((item) => item?.name),
    ...(site.footer?.content || []).flatMap((section) =>
      (section?.links || []).map((link) => link?.name)
    )
  ]
  for (const name of names)
    if (typeof name === 'string' && !KEPT_NAMES.has(name))
      add(name, 'content/site.json')
}

// ---- dictionaries ----
const placeholders = (s) =>
  [...s.matchAll(/\{(\w+)\}/g)]
    .map((m) => m[1])
    .sort()
    .join(',')
let problems = 0
for (const lang of LANGS) {
  const dir = path.join(ROOT, 'content', 'i18n', lang)
  const dict = {}
  const where = {}
  for (const f of fs.readdirSync(dir).filter((f) => f.endsWith('.json'))) {
    const d = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'))
    for (const [k, v] of Object.entries(d)) {
      if (k in dict && dict[k] !== v)
        console.log(
          `${lang}: "${k}" translated differently in ${where[k]} and ${f}`
        )
      dict[k] = v
      where[k] = f
    }
  }
  const missing = [...used.keys()].filter((k) => !dict[k])
  const badVars = Object.entries(dict).filter(
    ([k, v]) => placeholders(k) !== placeholders(v)
  )
  const unused = Object.keys(dict).filter((k) => !used.has(k))
  // group missing by top-level folder for the summary
  const byArea = {}
  for (const k of missing) {
    for (const f of used.get(k)) {
      const area = f
        .replace(
          /^src\/components\/(@shared\/)?|^src\/|^content\/|^brands\//,
          ''
        )
        .split('/')[0]
        .replace(/\.json$/, '')
      byArea[area] = (byArea[area] || 0) + 1
    }
  }
  console.log(
    `\n${lang}: ${used.size - missing.length}/${used.size} texts translated, ${
      missing.length
    } missing` +
      (missing.length
        ? ' — ' +
          Object.entries(byArea)
            .sort((a, b) => b[1] - a[1])
            .map(([a, n]) => `${a} ${n}`)
            .join(', ')
        : '')
  )
  if (list)
    for (const k of missing)
      console.log(
        `  - ${JSON.stringify(k).slice(0, 140)}   [${[...used.get(k)].join(
          ', '
        )}]`
      )
  for (const [k, v] of badVars)
    console.log(
      `  ! placeholders differ: ${JSON.stringify(k)} -> ${JSON.stringify(v)}`
    )
  if (unused.length)
    console.log(
      `  (${unused.length} dictionary entries not used anywhere${
        list
          ? ': ' + unused.map((u) => JSON.stringify(u).slice(0, 60)).join(' | ')
          : ''
      })`
    )
  problems += missing.length + badVars.length
}
if (dynamic.length) {
  console.log(
    `\n${dynamic.length} t() calls with a non-literal text (cannot be checked; prefer literal texts with {placeholders}):`
  )
  if (list) dynamic.forEach((d) => console.log('  ' + d))
}
if (strict && problems) process.exit(1)
