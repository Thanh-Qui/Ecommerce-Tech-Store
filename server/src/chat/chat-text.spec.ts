import {
  editDistance,
  findOrderCode,
  fixTypos,
  hasPhrase,
  normalize,
  parsePrice,
  words,
} from './chat-text.js';
import { KEEP_WORDS, VOCABULARY } from './chat-words.js';

describe('normalize', () => {
  it('removes accents, đ and punctuation', () => {
    expect(normalize('Điện thoại Dưới 10 TRIỆU!')).toBe(
      'dien thoai duoi 10 trieu',
    );
  });
});

describe('hasPhrase', () => {
  it('matches whole words only', () => {
    expect(hasPhrase('xin chao shop', ['chao'])).toBe(true);
    expect(hasPhrase('chi oi', ['hi'])).toBe(false);
    expect(hasPhrase('tai nghe sony', ['tai nghe'])).toBe(true);
  });
});

describe('words', () => {
  it('splits names into words, keeping short words with digits', () => {
    expect(words('tai nghe sony wh-1000xm6')).toEqual([
      'tai',
      'nghe',
      'sony',
      'wh',
      '1000xm6',
    ]);
    expect(words('ipad 11 inch a16 wi-fi')).toEqual([
      'ipad',
      '11',
      'inch',
      'a16',
      'wi',
      'fi',
    ]);
  });
});

describe('parsePrice', () => {
  it.each([
    ['dien thoai duoi 10 trieu', { maxPrice: 10_000_000 }],
    ['laptop duoi 20tr', { maxPrice: 20_000_000 }],
    ['phu kien duoi 500k', { maxPrice: 500_000 }],
    ['tren 30 trieu', { minPrice: 30_000_000 }],
    ['phones under 15 million', { maxPrice: 15_000_000 }],
    ['over 20m', { minPrice: 20_000_000 }],
    ['tu 10 den 15 trieu', { minPrice: 10_000_000, maxPrice: 15_000_000 }],
    ['laptop 15-25tr', { minPrice: 15_000_000, maxPrice: 25_000_000 }],
    ['duoi 2.000.000', { maxPrice: 2_000_000 }],
    ['tam 20 trieu', { minPrice: 16_000_000, maxPrice: 24_000_000 }],
    ['dien thoai 1,5 trieu', { minPrice: 1_200_000, maxPrice: 1_800_000 }],
  ])('%s', (text, expected) => {
    const { rest, ...range } = parsePrice(text);
    expect(range).toEqual(expected);
    expect(rest).not.toMatch(/\d/);
  });

  it('does not read model numbers as prices', () => {
    expect(parsePrice('iphone 17 pro')).toEqual({ rest: 'iphone 17 pro' });
    expect(parsePrice('galaxy s25 ultra')).toEqual({
      rest: 'galaxy s25 ultra',
    });
    expect(parsePrice('macbook air m4')).toEqual({ rest: 'macbook air m4' });
    expect(parsePrice('cap 1.8m')).toEqual({ rest: 'cap 1.8m' });
  });

  it('keeps the rest of the message', () => {
    expect(parsePrice('laptop dell duoi 20 trieu').rest).toBe('laptop dell');
  });
});

describe('editDistance', () => {
  it('counts added, removed, changed and swapped letters', () => {
    expect(editDistance('laptop', 'laptop', 2)).toBe(0);
    expect(editDistance('lapptop', 'laptop', 2)).toBe(1);
    expect(editDistance('samsnug', 'samsung', 2)).toBe(1); // swap
    expect(editDistance('ipone', 'iphone', 2)).toBe(1);
  });

  it('stops once the distance is larger than the limit', () => {
    expect(editDistance('laptop', 'tablet', 1)).toBe(2);
  });
});

describe('fixTypos', () => {
  const fix = (text: string) => fixTypos(text, VOCABULARY, KEEP_WORDS);

  it('fixes words close to exactly one known word', () => {
    expect(fix('lapptop gamming samsnug')).toBe('laptop gaming samsung');
    expect(fix('dien thaoi')).toBe('dien thoai');
  });

  it('leaves short words, model names and common words alone', () => {
    expect(fix('s25 ultra 1tb')).toBe('s25 ultra 1tb');
    expect(fix('chinh sach doi tra')).toBe('chinh sach doi tra');
    expect(fix('thoi gian giao hang')).toBe('thoi gian giao hang');
  });
});

describe('findOrderCode', () => {
  it('finds an order code in a normalized message', () => {
    expect(findOrderCode('don ts261108k3p9qz the nao')).toBe('TS261108K3P9QZ');
  });

  it('ignores other words', () => {
    expect(findOrderCode('iphone 17 pro')).toBeUndefined();
    expect(findOrderCode('xts261108k3p9qz')).toBeUndefined();
  });
});
