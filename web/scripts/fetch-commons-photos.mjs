// Download real product photos from Wikimedia Commons and (re)generate credits.json.
//
// Usage (from the web/ folder):   node scripts/fetch-commons-photos.mjs
//
// How it works:
//   1. PHOTOS maps a product slug to a Commons file title that was chosen by hand
//      (each one was checked visually to make sure it shows the exact model).
//   2. The script asks the public MediaWiki API for each file's 800px thumbnail URL
//      and its license metadata. No API key is needed.
//   3. It downloads the thumbnail to public/images/photos/<slug>.<ext> and writes
//      public/images/photos/credits.json so the app can show attribution.
//
// Products that are missing here simply have no photo on Commons yet (or none we
// could verify), so the app should fall back to its generated placeholder image.

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// slug -> Commons file title
const PHOTOS = {
  'iphone-17-pro-max': 'File:IPhone 17 launch at Apple TRX Malaysia 12 (cropped).jpg',
  'iphone-17-pro': 'File:IPhone 17 Pro (cropped).jpg',
  'iphone-17': 'File:Sage iPhone 17 (cropped).jpg',
  'iphone-air': 'File:Sky Blue iPhone Air (cropped).jpg',
  'iphone-16': 'File:Back of iPhone 16 - 2.jpg',
  'samsung-galaxy-s25-ultra': 'File:Samsung Galaxy S25 Ultra Titanium Silverblue.jpg',
  'samsung-galaxy-z-fold7': 'File:Samsung Galaxy Fold7 Main Screen (cropped).jpg',
  'samsung-galaxy-z-flip7': 'File:Samsung Galaxy Z Flip 7 - 2.jpg',
  'samsung-galaxy-a56-5g': 'File:SmsnGlxA565gBack2026040501.jpg',
  'xiaomi-15t-pro': 'File:Xiaomi 15T Pro back Mocha Gold.jpg',
  'xiaomi-redmi-15c': 'File:Redmi 15C back.jpg',
  'oppo-a5-pro': 'File:Oppo A5 Pro 5G back.jpg',
  'macbook-air-13-m4': 'File:MacBook Air (13-inch, M4, Silver).jpg',
  'macbook-air-15-m4': 'File:MacBook Air (15-inch, M4, Silver).jpg',
  'macbook-pro-14-m5': 'File:MacBook Pro (14-inch, M5, Space Black).jpg',
  'asus-vivobook-15': 'File:Asus Vivobook 15.jpg',
  'hp-pavilion-15': 'File:HP Pavilion 15 cs3095nr.jpg',
  'ipad-air-11-m3-wifi': 'File:IPad Air 11-inch (M3) backside.jpg',
  'ipad-11-a16-wifi': 'File:IPad (A16) backside in pink.jpg',
  'ipad-pro-11-m5-wifi': 'File:IPad Pro (11-inch, M5, Silver) - Backside.jpg',
  'xiaomi-pad-7': 'File:Xiaomi Pad 7.jpg',
  'airpods-4': 'File:Airpods 4.jpg',
  'airpods-pro-3': 'File:AirPods Pro 3 in weiß.jpg',
  'logitech-mx-master-3s': 'File:Logitech MX Master 3S HS09.jpg',
  'cu-sac-samsung-25w': 'File:SAMSUNG EP-TA800 25W POWER ADAPER WHITE (2).jpg',
};

const API = 'https://commons.wikimedia.org/w/api.php';
// Wikimedia asks every client to send a descriptive User-Agent.
const USER_AGENT = 'TechStoreSampleData/1.0 (learning project)';
const THUMB_WIDTH = 800;

// Only licenses that allow reuse with attribution are accepted.
const ALLOWED_LICENSE = /^(CC0|Public domain|CC BY(-SA)? \d\.\d)/i;

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.resolve(scriptDir, '../public/images/photos');

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// extmetadata values are HTML snippets: turn them into plain text.
function toPlainText(html = '') {
  return html
    .replace(/<[^>]*>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// fetch() with a polite retry when Wikimedia says "too many requests".
async function politeFetch(url) {
  for (let attempt = 1; attempt <= 4; attempt++) {
    const res = await fetch(url, { headers: { 'User-Agent': USER_AGENT } });
    if (res.status !== 429) return res;
    console.warn(`  rate limited, waiting ${attempt * 10}s...`);
    await sleep(attempt * 10_000);
  }
  throw new Error(`Still rate limited: ${url}`);
}

// Ask the API for thumbnail URL + license info of many files at once (max 50 per call).
async function fetchImageInfo(titles) {
  const params = new URLSearchParams({
    action: 'query',
    format: 'json',
    formatversion: '2',
    titles: titles.join('|'),
    prop: 'imageinfo',
    iiprop: 'url|mime|extmetadata',
    iiurlwidth: String(THUMB_WIDTH),
  });
  const res = await politeFetch(`${API}?${params}`);
  if (!res.ok) throw new Error(`API error ${res.status}`);
  const data = await res.json();

  // The API may rewrite titles (e.g. underscores -> spaces); remember the mapping.
  const renamed = new Map((data.query.normalized ?? []).map((n) => [n.from, n.to]));
  const byTitle = new Map(data.query.pages.map((page) => [page.title, page]));
  return (title) => byTitle.get(renamed.get(title) ?? title);
}

const EXT_BY_MIME = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };

async function main() {
  await fs.mkdir(outDir, { recursive: true });
  const entries = Object.entries(PHOTOS);
  const lookup = await fetchImageInfo(entries.map(([, title]) => title));

  const credits = [];
  for (const [slug, title] of entries) {
    const page = lookup(title);
    const info = page?.imageinfo?.[0];
    if (!info) {
      console.warn(`- ${slug}: "${title}" not found on Commons, skipped`);
      continue;
    }

    const meta = info.extmetadata ?? {};
    const license = toPlainText(meta.LicenseShortName?.value);
    if (!ALLOWED_LICENSE.test(license)) {
      console.warn(`- ${slug}: license "${license}" is not allowed, skipped`);
      continue;
    }

    const ext = EXT_BY_MIME[info.mime];
    if (!ext) {
      console.warn(`- ${slug}: unsupported type ${info.mime}, skipped`);
      continue;
    }

    // thumburl is the resized copy (800px wide); drop the tracking query string.
    const imageUrl = (info.thumburl ?? info.url).split('?')[0];
    const res = await politeFetch(imageUrl);
    if (!res.ok) {
      console.warn(`- ${slug}: download failed (${res.status}), skipped`);
      continue;
    }
    const fileName = `${slug}.${ext}`;
    await fs.writeFile(path.join(outDir, fileName), Buffer.from(await res.arrayBuffer()));

    // CC0 / public domain files often have no LicenseUrl; link to something useful.
    let licenseUrl = meta.LicenseUrl?.value;
    if (!licenseUrl && /^CC0/i.test(license)) licenseUrl = 'https://creativecommons.org/publicdomain/zero/1.0/';
    if (!licenseUrl) licenseUrl = info.descriptionurl;

    credits.push({
      slug,
      file: `/images/photos/${fileName}`,
      title: page.title,
      author: toPlainText(meta.Artist?.value) || 'Unknown',
      license,
      licenseUrl,
      sourceUrl: info.descriptionurl,
    });
    console.log(`+ ${slug} <- ${page.title} (${license})`);
    await sleep(1000); // be gentle with Wikimedia's servers
  }

  await fs.writeFile(path.join(outDir, 'credits.json'), JSON.stringify(credits, null, 2) + '\n');
  console.log(`\nDone: ${credits.length}/${entries.length} photos, credits.json written to ${outDir}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
