#!/usr/bin/env node
/*
 * Applies a brand's assets into the active locations the app imports from.
 *
 * Usage:
 *   node scripts/apply-brand.cjs <brand>
 *   BRAND=<brand> node scripts/apply-brand.cjs
 *
 * Brands live under brands/<brand>/:
 *   colors.css        -> src/stylesGlobal/_colors.css
 *   site.json         -> content/site.json
 *   login.json        -> content/auth/login.json
 *   theme.css         -> src/stylesGlobal/_theme.css
 *   public/**         -> public/**
 *   images/**         -> src/@images/**
 *   content/**        -> content/**
 *
 * Default brand is "empower" so a plain build (no brand specified) produces the
 * Empower-X marketplace. The Dockerfile passes BRAND to build each marketplace
 * image from this single codebase.
 */
const fs = require('fs')
const path = require('path')

const repoRoot = path.resolve(__dirname, '..')
const brand = (process.argv[2] || process.env.BRAND || 'empower').trim()
const brandDir = path.join(repoRoot, 'brands', brand)

if (!fs.existsSync(brandDir)) {
  const available = fs.existsSync(path.join(repoRoot, 'brands'))
    ? fs.readdirSync(path.join(repoRoot, 'brands'))
    : []
  console.error(
    `[apply-brand] Unknown brand "${brand}". Available: ${
      available.join(', ') || '(none)'
    }`
  )
  process.exit(1)
}

const copyFile = (from, to) => {
  fs.mkdirSync(path.dirname(to), { recursive: true })
  fs.copyFileSync(from, to)
  console.log(
    `  ${path.relative(repoRoot, from)} -> ${path.relative(repoRoot, to)}`
  )
}

console.log(`[apply-brand] Applying brand "${brand}"`)

const fileMap = [
  ['colors.css', 'src/stylesGlobal/_colors.css'],
  // Brand typography / shape overrides, imported right after _variables.css.
  ['theme.css', 'src/stylesGlobal/_theme.css'],
  ['site.json', 'content/site.json'],
  ['login.json', 'content/auth/login.json']
]
for (const [src, dest] of fileMap) {
  const from = path.join(brandDir, src)
  if (fs.existsSync(from)) copyFile(from, path.join(repoRoot, dest))
  else console.warn(`  (skip) brands/${brand}/${src} not found`)
}

// Recursively mirror a brand directory onto a target directory.
const listFiles = (dir, base = dir) =>
  fs.existsSync(dir)
    ? fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
        const full = path.join(dir, entry.name)
        return entry.isDirectory()
          ? listFiles(full, base)
          : [path.relative(base, full)]
      })
    : []

// brands/<brand>/<dir>/** -> <target>/**
//   public/   -> public/       (icons, logos, share image, manifest, fonts, images)
//   images/   -> src/@images/  (logos imported as React components, e.g. the
//                               header logo: import LogoAsset from '@images/logo-white.svg')
//   content/  -> content/      (brand copy that lives outside site.json: the designed
//                               layout's content/brand/*.json, legal pages)
const dirMap = [
  ['public', 'public'],
  ['images', 'src/@images'],
  ['content', 'content']
]
for (const [src, dest] of dirMap) {
  for (const rel of listFiles(path.join(brandDir, src))) {
    copyFile(path.join(brandDir, src, rel), path.join(repoRoot, dest, rel))
  }
}

// Every brand must ship the same set of overlay files, otherwise switching
// brands locally leaves the previous brand's file in place.
const brandsRoot = path.join(repoRoot, 'brands')
const overlayFiles = (b) =>
  new Set([
    ...fileMap
      .map(([src]) => src)
      .filter((src) => fs.existsSync(path.join(brandsRoot, b, src))),
    ...dirMap.flatMap(([src]) =>
      listFiles(path.join(brandsRoot, b, src)).map((rel) => path.join(src, rel))
    )
  ])
const mine = overlayFiles(brand)
for (const other of fs.readdirSync(brandsRoot)) {
  if (
    other === brand ||
    !fs.statSync(path.join(brandsRoot, other)).isDirectory()
  )
    continue
  for (const rel of overlayFiles(other)) {
    if (!mine.has(rel))
      console.warn(
        `  (warn) brands/${other}/${rel} has no brands/${brand} counterpart; the active copy is left as it was`
      )
  }
}

console.log(`[apply-brand] Done.`)
