// Draws the sample home page banners as SVG: web/public/images/banners/<name>.svg
// Run: npm run banners (inside web/)
//
// The left half stays empty on purpose: the banner's title, text and button are
// HTML laid over the picture (so they can be translated and edited in the admin).
// Admins can replace any banner with their own uploaded image later.
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const OUT_DIR = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'images', 'banners')
const W = 1200
const H = 460

// A phone seen from the front, top-left corner at (x, y)
function phone(x, y, w, screenFrom, screenTo, rotate = 0) {
  const h = w * 2.05
  const r = w * 0.16
  return `
  <g transform="rotate(${rotate} ${x + w / 2} ${y + h / 2})" filter="url(#shadow)">
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="#0f172a"/>
    <rect x="${x + w * 0.05}" y="${y + w * 0.05}" width="${w * 0.9}" height="${h - w * 0.1}" rx="${r * 0.8}" fill="url(#scr-${screenFrom.slice(1)})"/>
    <rect x="${x + w * 0.36}" y="${y + w * 0.1}" width="${w * 0.28}" height="${w * 0.08}" rx="${w * 0.04}" fill="#0f172a"/>
    <circle cx="${x + w * 0.3}" cy="${y + h * 0.42}" r="${w * 0.16}" fill="#ffffff" opacity="0.18"/>
    <circle cx="${x + w * 0.68}" cy="${y + h * 0.6}" r="${w * 0.22}" fill="#ffffff" opacity="0.12"/>
  </g>
  ${gradientDef(`scr-${screenFrom.slice(1)}`, screenFrom, screenTo)}`
}

// The back of a phone with a camera block (looks like a "new model" shot)
function phoneBack(x, y, w, body, rotate = 0) {
  const h = w * 2.05
  const r = w * 0.16
  const lens = (cx, cy) => `
    <circle cx="${cx}" cy="${cy}" r="${w * 0.1}" fill="#1e293b"/>
    <circle cx="${cx}" cy="${cy}" r="${w * 0.065}" fill="#0b1220"/>
    <circle cx="${cx - w * 0.02}" cy="${cy - w * 0.02}" r="${w * 0.02}" fill="#64748b"/>`
  return `
  <g transform="rotate(${rotate} ${x + w / 2} ${y + h / 2})" filter="url(#shadow)">
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${body}"/>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="url(#gloss)"/>
    <rect x="${x + w * 0.08}" y="${y + w * 0.08}" width="${w * 0.48}" height="${w * 0.48}" rx="${w * 0.12}" fill="#000" opacity="0.25"/>
    ${lens(x + w * 0.21, y + w * 0.21)}
    ${lens(x + w * 0.43, y + w * 0.21)}
    ${lens(x + w * 0.21, y + w * 0.43)}
    <circle cx="${x + w * 0.43}" cy="${y + w * 0.43}" r="${w * 0.04}" fill="#fde68a"/>
  </g>`
}

// An open laptop, bottom-left corner of the base at (x, baseY)
function laptop(x, baseY, w, screenFrom, screenTo, accent = '#ffffff') {
  const sh = w * 0.6
  const id = `lap-${screenFrom.slice(1)}`
  return `
  <g filter="url(#shadow)">
    <rect x="${x + w * 0.06}" y="${baseY - sh - w * 0.03}" width="${w * 0.88}" height="${sh}" rx="${w * 0.025}" fill="#111827"/>
    <rect x="${x + w * 0.085}" y="${baseY - sh - w * 0.005}" width="${w * 0.83}" height="${sh - w * 0.05}" rx="${w * 0.012}" fill="url(#${id})"/>
    <path d="M${x + w * 0.12} ${baseY - w * 0.14} L${x + w * 0.4} ${baseY - sh * 0.75} L${x + w * 0.62} ${baseY - w * 0.2} L${x + w * 0.88} ${baseY - sh * 0.62}" stroke="${accent}" stroke-width="${w * 0.012}" fill="none" opacity="0.55" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M${x} ${baseY - w * 0.03} H${x + w} L${x + w * 0.96} ${baseY + w * 0.015} H${x + w * 0.04} Z" fill="#cbd5e1"/>
    <rect x="${x + w * 0.42}" y="${baseY - w * 0.03}" width="${w * 0.16}" height="${w * 0.012}" rx="${w * 0.006}" fill="#94a3b8"/>
  </g>
  ${gradientDef(id, screenFrom, screenTo)}`
}

// Over-ear headphones, centered at (cx, cy)
function headphones(cx, cy, size, color) {
  const s = size
  return `
  <g filter="url(#shadow)">
    <path d="M${cx - s * 0.42} ${cy + s * 0.05} A${s * 0.42} ${s * 0.46} 0 0 1 ${cx + s * 0.42} ${cy + s * 0.05}" stroke="${color}" stroke-width="${s * 0.07}" fill="none" stroke-linecap="round"/>
    <rect x="${cx - s * 0.52}" y="${cy}" width="${s * 0.22}" height="${s * 0.36}" rx="${s * 0.1}" fill="${color}"/>
    <rect x="${cx + s * 0.3}" y="${cy}" width="${s * 0.22}" height="${s * 0.36}" rx="${s * 0.1}" fill="${color}"/>
    <rect x="${cx - s * 0.47}" y="${cy + s * 0.05}" width="${s * 0.09}" height="${s * 0.26}" rx="${s * 0.045}" fill="#000" opacity="0.25"/>
    <rect x="${cx + s * 0.38}" y="${cy + s * 0.05}" width="${s * 0.09}" height="${s * 0.26}" rx="${s * 0.045}" fill="#000" opacity="0.25"/>
  </g>`
}

// A charger brick with a USB-C cable curling away
function charger(x, y, s, color) {
  return `
  <g filter="url(#shadow)">
    <rect x="${x}" y="${y}" width="${s}" height="${s}" rx="${s * 0.2}" fill="${color}"/>
    <rect x="${x + s * 0.32}" y="${y + s * 0.38}" width="${s * 0.36}" height="${s * 0.1}" rx="${s * 0.05}" fill="#334155"/>
    <rect x="${x + s * 0.32}" y="${y + s * 0.58}" width="${s * 0.36}" height="${s * 0.1}" rx="${s * 0.05}" fill="#334155"/>
    <path d="M${x + s / 2} ${y + s} C${x + s / 2} ${y + s * 1.6}, ${x - s * 0.8} ${y + s * 1.2}, ${x - s * 0.6} ${y + s * 1.9}" stroke="${color}" stroke-width="${s * 0.09}" fill="none" stroke-linecap="round"/>
  </g>`
}

// A wireless mouse seen from above
function mouse(cx, cy, s, color) {
  return `
  <g filter="url(#shadow)">
    <rect x="${cx - s * 0.32}" y="${cy - s / 2}" width="${s * 0.64}" height="${s}" rx="${s * 0.32}" fill="${color}"/>
    <line x1="${cx}" y1="${cy - s / 2}" x2="${cx}" y2="${cy - s * 0.12}" stroke="#000" stroke-opacity="0.25" stroke-width="${s * 0.025}"/>
    <rect x="${cx - s * 0.04}" y="${cy - s * 0.36}" width="${s * 0.08}" height="${s * 0.15}" rx="${s * 0.04}" fill="#334155"/>
  </g>`
}

// A tablet in landscape
function tablet(x, y, w, screenFrom, screenTo, rotate = 0) {
  const h = w * 0.7
  const id = `tab-${screenFrom.slice(1)}`
  return `
  <g transform="rotate(${rotate} ${x + w / 2} ${y + h / 2})" filter="url(#shadow)">
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${w * 0.05}" fill="#1f2937"/>
    <rect x="${x + w * 0.035}" y="${y + w * 0.035}" width="${w * 0.93}" height="${h - w * 0.07}" rx="${w * 0.025}" fill="url(#${id})"/>
    <circle cx="${x + w * 0.3}" cy="${y + h * 0.5}" r="${w * 0.1}" fill="#fff" opacity="0.15"/>
  </g>
  ${gradientDef(id, screenFrom, screenTo)}`
}

function gradientDef(id, from, to) {
  return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient></defs>`
}

// Soft circles and sparkles behind the products
function decorations(color, seed) {
  let out = ''
  let n = seed
  const rand = () => {
    n = (n * 9301 + 49297) % 233280
    return n / 233280
  }
  for (let i = 0; i < 14; i++) {
    const x = 520 + rand() * 680
    const y = rand() * H
    out += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${(2 + rand() * 4).toFixed(1)}" fill="${color}" opacity="${(0.3 + rand() * 0.5).toFixed(2)}"/>`
  }
  return out
}

// One banner: background gradient, a big glow on the right, then the products
function banner({ from, via, to, glow, dots, seed, art }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${from}"/><stop offset="0.55" stop-color="${via}"/><stop offset="1" stop-color="${to}"/>
    </linearGradient>
    <radialGradient id="glow" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="${glow}" stop-opacity="0.55"/><stop offset="1" stop-color="${glow}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="gloss" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#fff" stop-opacity="0.35"/><stop offset="0.5" stop-color="#fff" stop-opacity="0"/>
    </linearGradient>
    <filter id="shadow" x="-30%" y="-30%" width="160%" height="160%">
      <feDropShadow dx="0" dy="18" stdDeviation="18" flood-color="#000" flood-opacity="0.35"/>
    </filter>
    <clipPath id="frame"><rect width="${W}" height="${H}"/></clipPath>
  </defs>
  <g clip-path="url(#frame)">
    <rect width="${W}" height="${H}" fill="url(#bg)"/>
    <circle cx="950" cy="230" r="300" fill="url(#glow)"/>
    <circle cx="1130" cy="-40" r="170" fill="#fff" opacity="0.06"/>
    <circle cx="640" cy="520" r="200" fill="#fff" opacity="0.05"/>
    ${decorations(dots, seed)}
    ${art}
  </g>
</svg>
`
}

const BANNERS = {
  // Year-end sale: red, a phone and a laptop
  'sale-cuoi-nam': banner({
    from: '#b80014', via: '#d70018', to: '#ff5a3c', glow: '#ffd27a', dots: '#fff3c4', seed: 3,
    art: `
      ${laptop(740, 390, 340, '#1e3a8a', '#ef4444', '#fde68a')}
      ${phone(1030, 130, 110, '#f97316', '#be123c', 8)}
      <g transform="translate(770 70) rotate(-10)">
        <rect width="150" height="64" rx="32" fill="#fde047"/>
        <text x="75" y="44" font-family="Arial, sans-serif" font-size="34" font-weight="800" fill="#b80014" text-anchor="middle">SALE</text>
      </g>`,
  }),
  // New phones: deep purple, phone backs in three colors
  'dien-thoai-moi': banner({
    from: '#1e1b4b', via: '#3b0764', to: '#7c3aed', glow: '#c4b5fd', dots: '#e9d5ff', seed: 11,
    art: `
      ${phoneBack(745, 95, 125, '#e2e8f0', -10)}
      ${phoneBack(890, 75, 135, '#f59e0b', 0)}
      ${phoneBack(1045, 100, 125, '#334155', 10)}`,
  }),
  // Gaming laptops: dark with neon green
  'laptop-gaming': banner({
    from: '#020617', via: '#0f172a', to: '#064e3b', glow: '#22c55e', dots: '#86efac', seed: 21,
    art: `
      ${laptop(735, 395, 400, '#052e16', '#16a34a', '#4ade80')}
      <path d="M800 120 l36 -36 M836 120 l36 -36" stroke="#4ade80" stroke-width="10" stroke-linecap="round" opacity="0.6"/>
      ${mouse(1150, 365, 95, '#111827')}`,
  }),
  // Accessories: teal to sky, headphones, charger, mouse, tablet
  'phu-kien': banner({
    from: '#0f766e', via: '#0e7490', to: '#38bdf8', glow: '#a5f3fc', dots: '#ecfeff', seed: 33,
    art: `
      ${tablet(725, 225, 230, '#f472b6', '#6366f1', -8)}
      ${headphones(1010, 130, 210, '#f8fafc')}
      ${charger(1105, 300, 72, '#f8fafc')}
      ${mouse(935, 385, 90, '#fbbf24')}`,
  }),
}

mkdirSync(OUT_DIR, { recursive: true })
for (const [name, svg] of Object.entries(BANNERS)) {
  writeFileSync(join(OUT_DIR, `${name}.svg`), svg)
}
console.log(`Wrote ${Object.keys(BANNERS).length} banners to ${OUT_DIR}`)
