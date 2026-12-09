// Small text helpers for the rule-based chatbot. Pure functions, easy to unit test.

// "Điện thoại Dưới 10 TRIỆU!" -> "dien thoai duoi 10 trieu"
// Customers often type without accents, so every comparison happens on this form.
export function normalize(text: string): string {
  return text
    .normalize('NFD') // "ệ" -> "e" + combining marks
    .replace(/[̀-ͯ]/g, '') // drop the combining marks
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .replace(/[^a-z0-9.,<>~\- ]+/g, ' ') // keep letters, digits and the price symbols
    .replace(/\s+/g, ' ')
    .trim();
}

// Does the normalized text contain one of the phrases as whole words?
// "hi" must not match inside "chi", "cap" must not match inside "capacity".
export function hasPhrase(text: string, phrases: readonly string[]): boolean {
  return phrases.some((phrase) => findPhrase(text, phrase) !== -1);
}

// Position of a whole-word phrase in the text, -1 when absent
function findPhrase(text: string, phrase: string): number {
  const match = new RegExp(
    `(^|[^a-z0-9])${escapeRegExp(phrase)}(?=$|[^a-z0-9])`,
  ).exec(text);
  return match ? match.index + match[1].length : -1;
}

// Replace every whole-word occurrence of the phrases with a space
export function removePhrases(
  text: string,
  phrases: readonly string[],
): string {
  let result = text;
  for (const phrase of phrases) {
    result = result.replace(
      new RegExp(`(^|[^a-z0-9])${escapeRegExp(phrase)}(?=$|[^a-z0-9])`, 'g'),
      '$1 ',
    );
  }
  return result.replace(/\s+/g, ' ').trim();
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Words of a name or message: "tai nghe sony wh-1000xm6" -> ["tai", "nghe", "sony", "wh", "1000xm6"]
export function words(text: string): string[] {
  return text
    .split(/[^a-z0-9]+/)
    .filter((word) => word.length >= 2 || /\d/.test(word));
}

export interface PriceRange {
  minPrice?: number;
  maxPrice?: number;
}

// A number with an optional unit: "10", "10tr", "1.5 trieu", "500k", "2.000.000", "20 million".
// The look-behind stops "s25" or "a56" from being read as prices.
const DIGITS = String.raw`(?<![a-z0-9.,])(\d+(?:[.,]\d+)*)\s*`;
const NUMBER = String.raw`${DIGITS}(trieu|tr|cu|million|mil|m|k|nghin|ngan|vnd|dong|d)?(?![a-z0-9])`;
// Same, but the unit is required and must be about money ("1.8m" is a cable length)
const MONEY = String.raw`${DIGITS}(trieu|tr|cu|million|k|nghin|ngan|vnd|dong)(?![a-z0-9])`;

const MILLION_UNITS = ['trieu', 'tr', 'cu', 'million', 'mil', 'm'];
const THOUSAND_UNITS = ['k', 'nghin', 'ngan'];

// One number + unit -> VND. Without a unit, small numbers mean millions:
// in a phone shop "dưới 10" means 10 million, not 10 dong.
function toVnd(raw: string, unit: string | undefined): number {
  const value = /^\d{1,3}([.,]\d{3})+$/.test(raw)
    ? Number(raw.replace(/[.,]/g, '')) // "2.000.000" or "2,000,000"
    : Number(raw.replace(',', '.')); // "1,5" or "1.5"
  if (unit && MILLION_UNITS.includes(unit))
    return Math.round(value * 1_000_000);
  if (unit && THOUSAND_UNITS.includes(unit)) return Math.round(value * 1_000);
  return value < 1000 ? Math.round(value * 1_000_000) : Math.round(value);
}

const RANGE = new RegExp(
  String.raw`(?:tu|from|between|khoang|tam)?\s*${NUMBER}\s*(?:-|~|den|toi|to|and)\s*${NUMBER}`,
);
const MAX_WORDS = String.raw`(?:duoi|nho hon|it hon|khong qua|toi da|re hon|under|below|less than|cheaper than|max|<)`;
const MIN_WORDS = String.raw`(?:tren|lon hon|hon|tu|it nhat|toi thieu|over|above|more than|from|at least|min|>)`;
const AROUND_WORDS = String.raw`(?:khoang|tam|gia|tien|budget|around|about|approximately|~)`;

export interface ParsedPrice extends PriceRange {
  // The message without the price words, so "20" is not searched as a product name
  rest: string;
}

// Read a price range from a normalized message.
// "duoi 10 trieu" -> max 10M, "tren 20tr" -> min 20M, "tu 10 den 15 trieu" -> 10M..15M,
// "tam 20 trieu" -> 16M..24M (20% either side), "500k" -> around 500,000.
export function parsePrice(text: string): ParsedPrice {
  const range = RANGE.exec(text);
  if (range) {
    const [, rawFrom, unitFrom, rawTo, unitTo] = range;
    // "tu 10 den 20 trieu": the unit written once applies to both numbers
    const from = toVnd(rawFrom, unitFrom ?? unitTo);
    const to = toVnd(rawTo, unitTo ?? unitFrom);
    return {
      minPrice: Math.min(from, to),
      maxPrice: Math.max(from, to),
      rest: cut(text, range),
    };
  }

  const max = new RegExp(`${MAX_WORDS}\\s*${NUMBER}`).exec(text);
  if (max) return { maxPrice: toVnd(max[1], max[2]), rest: cut(text, max) };

  const min = new RegExp(`${MIN_WORDS}\\s*${NUMBER}`).exec(text);
  if (min) return { minPrice: toVnd(min[1], min[2]), rest: cut(text, min) };

  const around = new RegExp(`${AROUND_WORDS}\\s*${NUMBER}`).exec(text);
  // A bare number counts only with a money unit: "iphone 17" is a model, "20 trieu" is a price
  const found = around ?? new RegExp(MONEY).exec(text);
  if (found) {
    const value = toVnd(found[1], found[2]);
    return {
      minPrice: Math.round(value * 0.8),
      maxPrice: Math.round(value * 1.2),
      rest: cut(text, found),
    };
  }
  return { rest: text };
}

// The text with the matched part removed
function cut(text: string, match: RegExpExecArray): string {
  return `${text.slice(0, match.index)} ${text.slice(match.index + match[0].length)}`
    .replace(/\s+/g, ' ')
    .trim();
}

// Edit distance between two words: how many letters must be added, removed, changed or
// swapped to turn one into the other ("samsnug" -> "samsung" = 1 swap).
// Stops early and returns max + 1 once the distance is known to be larger than max.
export function editDistance(a: string, b: string, max: number): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  // rows[i][j] = distance between the first i letters of a and the first j letters of b
  const rows: number[][] = [Array.from({ length: b.length + 1 }, (_, j) => j)];
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      row[j] = Math.min(
        rows[i - 1][j] + 1, // remove a letter
        row[j - 1] + 1, // add a letter
        rows[i - 1][j - 1] + cost, // change a letter
      );
      // two neighbouring letters swapped: "lpatop" -> "laptop"
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        row[j] = Math.min(row[j], rows[i - 2][j - 2] + 1);
      }
    }
    if (Math.min(...row) > max) return max + 1;
    rows.push(row);
  }
  return rows[a.length][b.length];
}

// Fix typing mistakes in a normalized message, using the words the bot knows:
// "lapptop samsnug" -> "laptop samsung".
// Short words (under 4 letters), words with digits (model names) and the words in `keep`
// are never changed, and a word is only replaced when exactly one known word is close.
export function fixTypos(
  text: string,
  vocabulary: ReadonlySet<string>,
  keep: ReadonlySet<string>,
): string {
  return text.replace(/[a-z]+/g, (word) => {
    if (word.length < 4 || vocabulary.has(word) || keep.has(word)) return word;
    const max = word.length >= 7 ? 2 : 1;
    let best: string[] = [];
    let bestDistance = max + 1;
    for (const known of vocabulary) {
      if (known.length < 4) continue;
      const distance = editDistance(word, known, max);
      if (distance < bestDistance) {
        best = [known];
        bestDistance = distance;
      } else if (distance === bestDistance && distance <= max) {
        best.push(known);
      }
    }
    return best.length === 1 ? best[0] : word;
  });
}

// Order code inside a normalized message: "don ts261108k3p9qz the nao" -> "TS261108K3P9QZ"
// (format of generateOrderCode: TS + yyMMdd + 6 letters/digits)
export function findOrderCode(text: string): string | undefined {
  return /(?<![a-z0-9])ts\d{6}[a-z0-9]{6}(?![a-z0-9])/
    .exec(text)?.[0]
    .toUpperCase();
}
