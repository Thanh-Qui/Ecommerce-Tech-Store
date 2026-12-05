// Draws the sample product images as SVG files, from the products and variants in seed.sql.
//
//   node web/scripts/generate-product-images.mjs
//
// Output (served by the web app at /images/...):
//   web/public/images/products/<slug>-1.svg   front
//   web/public/images/products/<slug>-2.svg   back
//   web/public/images/products/<slug>-3.svg   every color side by side (or front + back)
//   web/public/images/brands/<slug>.svg       brand name badge
//
// These are simple illustrations (no real photos, no brand logos), so they can live in the repo.
// Run it again after adding products or colors to seed.sql.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const seed = readFileSync(join(here, '../../database/seed.sql'), 'utf8')
const outProducts = join(here, '../public/images/products')
const outBrands = join(here, '../public/images/brands')
mkdirSync(outProducts, { recursive: true })
mkdirSync(outBrands, { recursive: true })

// ---------- Read seed.sql ----------
// Product rows: ('dien-thoai', 'apple', N'iPhone 17 Pro Max', 'iphone-17-pro-max',
const products = [...seed.matchAll(/^\s*\('([a-z-]+)', '([a-z]+)', N'([^']+)', '([a-z0-9-]+)',/gm)].map(
  ([, category, brand, name, slug]) => ({ category, brand, name, slug, colors: [] }),
)
// Variant rows: ('iphone-17-pro-max', 'IP17PM-256-ORG', N'256GB - Cam vũ trụ', N'Cam vũ trụ', ...
for (const [, slug, color] of seed.matchAll(/^\s*\('([a-z0-9-]+)',\s*'[A-Z0-9-]+',\s*N'[^']*',\s*N'([^']*)'/gm)) {
  const product = products.find((p) => p.slug === slug)
  if (product && !product.colors.includes(color)) product.colors.push(color)
}
const brands = [...seed.matchAll(/^\s*\(N'([^']+)',\s*'([a-z]+)'\)/gm)].map(([, name, slug]) => ({ name, slug }))

// ---------- Colors ----------
const COLOR_HEX = {
  'Cam vũ trụ': '#e5793b', 'Xanh đậm': '#2f3d5c', 'Bạc': '#d8dbe0', 'Đen': '#2b2c30',
  'Tím oải hương': '#c8b6e6', 'Xanh xô thơm': '#a8bfa2', 'Hồng': '#f1c2cd', 'Xanh mòng két': '#4d8e92',
  'Titan Đen': '#3b3b3e', 'Titan Xám': '#8f9095', 'Titan Xanh': '#5a6e86', 'Đen tuyền': '#1f2023',
  'Xanh navy': '#28355a', 'Xám': '#8a8e95', 'Vàng': '#ecd083', 'Tím': '#8f6dc4',
  'Trắng ngọc trai': '#f2efe8', 'Xanh lục': '#5e9b77', 'Xanh dương': '#4a7bc4', 'Xanh da trời': '#a9c7e2',
  'Đen bóng đêm': '#2c3139', 'Đen không gian': '#2b2b2e', 'Xám Eclipse': '#5d6168', 'Trắng': '#f3f4f6',
  'Nâu đá': '#8a6f5b',
}
const hex = (color) => COLOR_HEX[color] ?? '#9ca3af'

// Lighten (amount > 0) or darken (amount < 0) a #rrggbb color
function shade(color, amount) {
  const n = parseInt(color.slice(1), 16)
  const mix = (c) => Math.round(amount > 0 ? c + (255 - c) * amount : c * (1 + amount))
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(mix)
  return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)
}

// Screen wallpapers; each product gets one from its slug, so it never changes between runs
const WALLPAPERS = [
  ['#ff6b6b', '#5f27cd'], ['#0abde3', '#5f27cd'], ['#ff9f43', '#ee5253'], ['#1dd1a1', '#2e86de'],
  ['#f368e0', '#ff9f43'], ['#48dbfb', '#10ac84'], ['#d70018', '#ff9ff3'], ['#576574', '#0abde3'],
]
const hash = (s) => [...s].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7)

// ---------- Drawing helpers ----------
let uid = 0 // gradient ids must be unique inside one SVG
const FONT = 'Inter, Segoe UI, Roboto, Arial, sans-serif'

function wallpaper(slug, x, y, w, h, r) {
  const [a, b] = WALLPAPERS[hash(slug) % WALLPAPERS.length]
  const id = `wp${uid++}`
  // clipPath keeps the decorative circles inside the screen
  return `
    <defs>
      <linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>
      <clipPath id="${id}c"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"/></clipPath>
    </defs>
    <g clip-path="url(#${id}c)">
      <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${id})"/>
      <circle cx="${x + w * 0.8}" cy="${y + h * 0.25}" r="${w * 0.45}" fill="#fff" opacity=".12"/>
      <circle cx="${x + w * 0.15}" cy="${y + h * 0.85}" r="${w * 0.35}" fill="#000" opacity=".10"/>
    </g>`
}

// Body with a soft light-to-dark sheen
function body(color, x, y, w, h, r) {
  const id = `bd${uid++}`
  return `
    <defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${shade(color, 0.18)}"/><stop offset=".55" stop-color="${color}"/>
      <stop offset="1" stop-color="${shade(color, -0.12)}"/></linearGradient></defs>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="url(#${id})" stroke="${shade(color, -0.25)}" stroke-width="2"/>`
}

const lens = (cx, cy, r) => `
  <circle cx="${cx}" cy="${cy}" r="${r}" fill="#16161a"/>
  <circle cx="${cx}" cy="${cy}" r="${r * 0.66}" fill="#24344a"/>
  <circle cx="${cx}" cy="${cy}" r="${r * 0.32}" fill="#0b0f16"/>
  <circle cx="${cx - r * 0.25}" cy="${cy - r * 0.25}" r="${r * 0.14}" fill="#fff" opacity=".55"/>`

function clock(cx, y, scale = 1) {
  return `
    <text x="${cx}" y="${y}" text-anchor="middle" font-family="${FONT}" font-size="${64 * scale}" font-weight="300" fill="#fff">09:41</text>
    <text x="${cx}" y="${y + 34 * scale}" text-anchor="middle" font-family="${FONT}" font-size="${18 * scale}" fill="#fff" opacity=".85">Thứ Năm, 5 tháng 12</text>`
}

function appIcons(x, y, cols, rows, size, gap) {
  let s = ''
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++)
      s += `<rect x="${x + c * (size + gap)}" y="${y + r * (size + gap)}" width="${size}" height="${size}" rx="${size * 0.28}" fill="#fff" opacity="${0.18 + ((r + c) % 3) * 0.08}"/>`
  return s
}

const shadow = (cx, cy, rx) =>
  `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${rx * 0.09}" fill="#0f172a" opacity=".13"/>`

// ---------- Devices (drawn in a 800 x 800 box) ----------
function phone(p, color, view) {
  if (view === 'front')
    return `${shadow(400, 730, 170)}
      <rect x="255" y="80" width="290" height="620" rx="52" fill="${shade(color, -0.1)}" stroke="${shade(color, -0.3)}" stroke-width="2"/>
      ${wallpaper(p.slug, 267, 92, 266, 596, 42)}
      <rect x="355" y="110" width="90" height="26" rx="13" fill="#000"/>
      ${clock(400, 250)}
      ${appIcons(292, 590, 4, 1, 46, 16)}`
  // Back: the camera layout depends on the brand / model
  let cam
  if (p.slug === 'iphone-air')
    cam = `<rect x="268" y="100" width="264" height="92" rx="44" fill="${shade(color, -0.12)}"/>${lens(320, 146, 28)}<circle cx="470" cy="146" r="10" fill="#f6ecc9"/>`
  else if (p.brand === 'apple' && p.slug.includes('pro'))
    cam = `<rect x="278" y="102" width="156" height="156" rx="38" fill="${shade(color, -0.1)}" stroke="${shade(color, -0.25)}"/>
      ${lens(320, 144, 30)}${lens(320, 216, 30)}${lens(392, 180, 30)}<circle cx="394" cy="126" r="9" fill="#f6ecc9"/>`
  else if (p.brand === 'apple')
    cam = `<rect x="284" y="106" width="92" height="166" rx="44" fill="${shade(color, -0.1)}"/>${lens(330, 150, 29)}${lens(330, 228, 29)}<circle cx="360" cy="262" r="7" fill="#f6ecc9"/>`
  else if (p.brand === 'samsung')
    cam = `${lens(312, 140, 27)}${lens(312, 210, 27)}${lens(312, 280, 27)}<circle cx="360" cy="140" r="8" fill="#f6ecc9"/>`
  else if (p.brand === 'xiaomi')
    cam = `<rect x="290" y="104" width="168" height="168" rx="42" fill="${shade(color, -0.12)}"/>${lens(334, 148, 28)}${lens(414, 148, 28)}${lens(334, 228, 28)}<circle cx="414" cy="228" r="11" fill="#f6ecc9"/>`
  else
    cam = `<circle cx="350" cy="190" r="78" fill="${shade(color, -0.12)}" stroke="${shade(color, -0.25)}"/>${lens(322, 162, 28)}${lens(378, 218, 28)}<circle cx="384" cy="156" r="10" fill="#f6ecc9"/>`
  return `${shadow(400, 730, 170)}${body(color, 255, 80, 290, 620, 52)}${cam}`
}

function fold(p, color, view) {
  if (view === 'front')
    return `${shadow(400, 720, 270)}
      <rect x="140" y="150" width="520" height="540" rx="38" fill="${shade(color, -0.1)}" stroke="${shade(color, -0.3)}" stroke-width="2"/>
      ${wallpaper(p.slug, 152, 162, 496, 516, 28)}
      <line x1="400" y1="162" x2="400" y2="678" stroke="#fff" stroke-opacity=".25" stroke-width="3"/>
      ${clock(275, 300, 0.8)}${appIcons(440, 230, 3, 4, 52, 22)}`
  return `${shadow(400, 730, 140)}${body(color, 290, 80, 220, 620, 40)}
    <rect x="300" y="100" width="70" height="230" rx="35" fill="${shade(color, -0.12)}"/>
    ${lens(335, 140, 25)}${lens(335, 210, 25)}${lens(335, 280, 25)}`
}

function flip(p, color, view) {
  if (view === 'front')
    return `${shadow(400, 760, 160)}
      <rect x="270" y="50" width="260" height="700" rx="44" fill="${shade(color, -0.1)}" stroke="${shade(color, -0.3)}" stroke-width="2"/>
      ${wallpaper(p.slug, 281, 61, 238, 678, 36)}
      <line x1="281" y1="400" x2="519" y2="400" stroke="#fff" stroke-opacity=".22" stroke-width="3"/>
      <circle cx="400" cy="84" r="10" fill="#000"/>${clock(400, 220, 0.8)}${appIcons(306, 640, 4, 1, 40, 16)}`
  return `${shadow(400, 640, 170)}${body(color, 250, 230, 300, 360, 46)}
    <rect x="262" y="242" width="276" height="196" rx="36" fill="#0f0f12"/>
    ${wallpaper(p.slug, 270, 250, 260, 180, 30)}
    ${lens(300, 285, 24)}${lens(360, 285, 24)}${clock(440, 380, 0.5)}
    <rect x="250" y="560" width="300" height="30" rx="12" fill="${shade(color, -0.2)}"/>`
}

function laptop(p, color, view) {
  const gaming = /rog|legion|nitro|victus/.test(p.slug)
  if (view === 'front')
    return `${shadow(400, 600, 330)}
      <rect x="130" y="150" width="540" height="365" rx="18" fill="#1d1d20" stroke="${shade(color, -0.2)}" stroke-width="3"/>
      ${wallpaper(p.slug, 146, 166, 508, 330, 6)}
      <rect x="146" y="166" width="508" height="16" fill="#000" opacity=".25"/>
      <rect x="235" y="225" width="330" height="200" rx="12" fill="#fff" opacity=".9"/>
      <rect x="235" y="225" width="330" height="28" rx="12" fill="#e2e8f0"/>
      <circle cx="255" cy="239" r="5" fill="#f87171"/><circle cx="273" cy="239" r="5" fill="#fbbf24"/><circle cx="291" cy="239" r="5" fill="#34d399"/>
      <rect x="258" y="272" width="180" height="12" rx="6" fill="#cbd5e1"/><rect x="258" y="296" width="280" height="10" rx="5" fill="#e2e8f0"/>
      <rect x="258" y="316" width="250" height="10" rx="5" fill="#e2e8f0"/><rect x="258" y="356" width="120" height="40" rx="10" fill="${gaming ? '#d70018' : '#3b82f6'}"/>
      <path d="M86 515 H714 L694 552 Q689 560 678 560 H122 Q111 560 106 552 Z" fill="${shade(color, 0.05)}" stroke="${shade(color, -0.25)}" stroke-width="2"/>
      <rect x="350" y="515" width="100" height="10" rx="5" fill="${shade(color, -0.2)}"/>`
  const accent = gaming
    ? `<path d="M210 240 L330 240 L300 280 L210 280 Z" fill="#d70018" opacity=".85"/><path d="M590 520 L470 520 L500 480 L590 480 Z" fill="#22d3ee" opacity=".7"/>`
    : `<circle cx="400" cy="350" r="30" fill="none" stroke="${shade(color, -0.2)}" stroke-width="3" opacity=".6"/>`
  return `${shadow(400, 600, 290)}${body(color, 140, 170, 520, 380, 24)}${accent}
    <rect x="160" y="550" width="480" height="16" rx="8" fill="${shade(color, -0.25)}"/>`
}

function tablet(p, color, view) {
  if (view === 'front')
    return `${shadow(400, 720, 200)}
      <rect x="205" y="100" width="390" height="590" rx="42" fill="${shade(color, -0.05)}" stroke="${shade(color, -0.3)}" stroke-width="2"/>
      <rect x="213" y="108" width="374" height="574" rx="36" fill="#0f0f12"/>
      ${wallpaper(p.slug, 229, 124, 342, 542, 22)}
      ${clock(400, 250, 0.9)}${appIcons(258, 340, 4, 4, 56, 26)}`
  const cam = p.slug.includes('pro')
    ? `<rect x="235" y="125" width="96" height="96" rx="28" fill="${shade(color, -0.12)}"/>${lens(262, 152, 18)}${lens(304, 194, 18)}`
    : `${lens(262, 160, 22)}`
  return `${shadow(400, 720, 200)}${body(color, 205, 100, 390, 590, 42)}${cam}`
}

function earbuds(p, color, view) {
  const bud = (cx, flipX) => `
    <g transform="translate(${cx} 0) scale(${flipX} 1)">
      <rect x="-14" y="250" width="28" height="130" rx="14" fill="${shade(color, -0.04)}" stroke="${shade(color, -0.2)}"/>
      <ellipse cx="0" cy="240" rx="48" ry="44" fill="${color}" stroke="${shade(color, -0.2)}" stroke-width="2"/>
      <ellipse cx="18" cy="234" rx="18" ry="16" fill="${shade(color, -0.35)}"/>
    </g>`
  const box = (y, h) => `${body(color, 230, y, 340, h, 80)}
    <line x1="232" y1="${y + 64}" x2="568" y2="${y + 64}" stroke="${shade(color, -0.25)}" stroke-width="2"/>
    <circle cx="400" cy="${y + h * 0.62}" r="6" fill="#22c55e"/>`
  if (view === 'front') return `${shadow(400, 650, 210)}${box(390, 240)}${bud(330, -1)}${bud(470, 1)}`
  return `${shadow(400, 640, 220)}${box(300, 320)}`
}

function headphones(p, color, view) {
  const tilt = view === 'front' ? 0 : -12
  return `${shadow(400, 690, 230)}
    <g transform="rotate(${tilt} 400 420)">
      <path d="M245 450 C 235 170 565 170 555 450" fill="none" stroke="${shade(color, -0.1)}" stroke-width="34" stroke-linecap="round"/>
      <path d="M245 450 C 235 170 565 170 555 450" fill="none" stroke="${shade(color, 0.15)}" stroke-width="10" stroke-linecap="round" opacity=".6"/>
      <ellipse cx="245" cy="490" rx="72" ry="108" fill="${color}" stroke="${shade(color, -0.3)}" stroke-width="3"/>
      <ellipse cx="555" cy="490" rx="72" ry="108" fill="${color}" stroke="${shade(color, -0.3)}" stroke-width="3"/>
      <ellipse cx="245" cy="490" rx="42" ry="72" fill="${shade(color, -0.2)}"/>
      <ellipse cx="555" cy="490" rx="42" ry="72" fill="${shade(color, -0.2)}"/>
    </g>`
}

function charger(p, color, view) {
  const power = (p.name.match(/(\d+)W/) ?? [])[1] ?? ''
  const ports = /3 cổng/.test(p.name)
    ? `<rect x="360" y="410" width="80" height="22" rx="11" fill="#1f2937"/><rect x="360" y="452" width="80" height="22" rx="11" fill="#1f2937"/><rect x="350" y="494" width="100" height="26" rx="4" fill="#1f2937"/>`
    : `<rect x="360" y="452" width="80" height="24" rx="12" fill="#1f2937"/>`
  if (view === 'front')
    return `${shadow(400, 620, 160)}
      <rect x="338" y="205" width="26" height="100" rx="8" fill="#c7cbd1"/><rect x="436" y="205" width="26" height="100" rx="8" fill="#c7cbd1"/>
      ${body(color, 270, 290, 260, 300, 46)}${ports}`
  return `${shadow(400, 640, 170)}${body(color, 250, 230, 300, 380, 50)}${ports}
    <text x="400" y="340" text-anchor="middle" font-family="${FONT}" font-size="54" font-weight="700" fill="${shade(color, -0.45)}">${power}W</text>`
}

function powerbank(p, color, view) {
  const leds = [0, 1, 2, 3].map((i) => `<circle cx="${370 + i * 20}" cy="590" r="5" fill="${i < 3 ? '#22c55e' : '#94a3b8'}"/>`).join('')
  if (view === 'front') return `${shadow(400, 690, 170)}${body(color, 260, 160, 280, 490, 48)}${leds}`
  return `${shadow(400, 690, 170)}${body(color, 260, 160, 280, 490, 48)}
    <rect x="330" y="172" width="60" height="16" rx="8" fill="#111827"/><rect x="410" y="172" width="54" height="16" rx="3" fill="#111827"/>
    <text x="400" y="420" text-anchor="middle" font-family="${FONT}" font-size="40" font-weight="700" fill="${shade(color, 0.3)}">10000</text>
    <text x="400" y="456" text-anchor="middle" font-family="${FONT}" font-size="22" fill="${shade(color, 0.3)}">mAh</text>`
}

function cable(p, color, view) {
  const loops = view === 'front' ? 3 : 2
  // Loops 110px apart so both plugs stay inside the 800px box
  const start = 400 - (loops * 110) / 2
  let path = `M${start} 520`
  for (let i = 0; i < loops; i++) {
    const x = start + i * 110
    path += ` C ${x + 60} 260, ${x + 170} 260, ${x + 130} 420 S ${x + 100} 580, ${x + 110} 520`
  }
  const end = start + loops * 110
  return `${shadow(400, 650, 260)}
    <path d="${path}" fill="none" stroke="${shade(color, -0.1)}" stroke-width="22" stroke-linecap="round"/>
    <path d="${path}" fill="none" stroke="${shade(color, 0.35)}" stroke-width="4" stroke-dasharray="10 14" opacity=".5"/>
    <rect x="${start - 70}" y="500" width="70" height="40" rx="12" fill="#3f3f46"/><rect x="${start - 100}" y="508" width="36" height="24" rx="10" fill="#c7cbd1"/>
    <rect x="${end}" y="500" width="70" height="40" rx="12" fill="#3f3f46"/><rect x="${end + 64}" y="508" width="36" height="24" rx="10" fill="#c7cbd1"/>`
}

function mouse(p, color, view) {
  const shape = `M400 150 C 520 150 560 260 560 400 C 560 560 500 660 400 660 C 300 660 240 560 240 400 C 240 260 280 150 400 150 Z`
  const id = `ms${uid++}`
  return `${shadow(400, 690, 170)}
    <defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${shade(color, 0.2)}"/><stop offset="1" stop-color="${shade(color, -0.15)}"/></linearGradient></defs>
    <path d="${shape}" fill="url(#${id})" stroke="${shade(color, -0.3)}" stroke-width="2" transform="${view === 'front' ? '' : 'rotate(-15 400 400)'}"/>
    <g transform="${view === 'front' ? '' : 'rotate(-15 400 400)'}">
      <line x1="400" y1="152" x2="400" y2="330" stroke="${shade(color, -0.3)}" stroke-width="2"/>
      <rect x="386" y="210" width="28" height="70" rx="14" fill="${shade(color, -0.45)}"/>
      <path d="M240 420 C 200 440 200 520 250 540" fill="none" stroke="${shade(color, -0.3)}" stroke-width="10" stroke-linecap="round"/>
    </g>`
}

function kindOf(p) {
  if (p.slug.includes('fold')) return fold
  if (p.slug.includes('flip')) return flip
  if (p.category === 'laptop') return laptop
  if (p.category === 'tablet') return tablet
  if (p.category === 'dien-thoai') return phone
  if (/airpods|buds/.test(p.slug)) return earbuds
  if (/wh-|tai-nghe/.test(p.slug)) return headphones
  if (/cu-sac/.test(p.slug)) return charger
  if (/pin-du-phong/.test(p.slug)) return powerbank
  if (/cap-/.test(p.slug)) return cable
  if (/chuot|mouse|mx-master/.test(p.slug)) return mouse
  return powerbank
}

const svg = (content) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800" width="800" height="800">${content}</svg>\n`
const place = (content, x, y, scale) => `<g transform="translate(${x} ${y}) scale(${scale})">${content}</g>`

// ---------- Write the files ----------
for (const p of products) {
  uid = 0
  const draw = kindOf(p)
  const colors = p.colors.length ? p.colors.map(hex) : ['#9ca3af']
  const main = colors[0]
  writeFileSync(join(outProducts, `${p.slug}-1.svg`), svg(draw(p, main, 'front')))
  writeFileSync(join(outProducts, `${p.slug}-2.svg`), svg(draw(p, main, 'back')))

  let third
  if (colors.length > 1) {
    // Every color, smaller, side by side
    const n = colors.length
    const scale = Math.min(0.62, 1.5 / n)
    const step = 800 / n
    third = colors.map((c, i) => place(draw(p, c, 'back'), step * i + step / 2 - 400 * scale, 400 - 400 * scale, scale)).join('')
  } else {
    third = place(draw(p, main, 'back'), 250, 130, 0.62) + place(draw(p, main, 'front'), 50, 170, 0.62)
  }
  writeFileSync(join(outProducts, `${p.slug}-3.svg`), svg(third))
}

for (const b of brands) {
  writeFileSync(
    join(outBrands, `${b.slug}.svg`),
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 80" width="200" height="80">
  <rect x="1" y="1" width="198" height="78" rx="14" fill="#fff" stroke="#e2e8f0" stroke-width="2"/>
  <text x="100" y="50" text-anchor="middle" font-family="${FONT}" font-size="26" font-weight="700" fill="#1e293b">${b.name}</text>
</svg>\n`,
  )
}

console.log(`${products.length} products x 3 images, ${brands.length} brand badges`)
