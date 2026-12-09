// Word lists of the rule-based chatbot. Everything is normalized (lower case, no accents),
// because messages are normalized before they are compared: "Điện thoại" -> "dien thoai".

// Words that point to a category (all normalized: lower case, no accents)
export const CATEGORY_WORDS: Record<string, string[]> = {
  'dien-thoai': [
    'dien thoai',
    'dt',
    'smartphone',
    'smartphones',
    'phone',
    'phones',
    'mobile',
    'iphone',
  ],
  laptop: ['laptop', 'laptops', 'may tinh xach tay', 'notebook', 'macbook'],
  tablet: ['may tinh bang', 'tablet', 'tablets', 'ipad', 'ipads'],
  'phu-kien': [
    'phu kien',
    'accessory',
    'accessories',
    'tai nghe',
    'headphone',
    'headphones',
    'earbuds',
    'airpods',
    'cu sac',
    'sac',
    'charger',
    'cap',
    'cable',
    'chuot',
    'mouse',
    'pin du phong',
    'sac du phong',
    'power bank',
    'powerbank',
  ],
};

// Brand slugs, plus product lines that belong to one brand
export const BRAND_WORDS: Record<string, string[]> = {
  apple: ['apple', 'iphone', 'ipad', 'macbook', 'airpods'],
  samsung: ['samsung', 'galaxy'],
  xiaomi: ['xiaomi', 'redmi'],
  oppo: ['oppo'],
  vivo: ['vivo'],
  asus: ['asus', 'rog', 'zenbook', 'vivobook'],
  dell: ['dell'],
  hp: ['hp'],
  lenovo: ['lenovo', 'thinkpad', 'legion'],
  acer: ['acer'],
  sony: ['sony'],
  logitech: ['logitech'],
  anker: ['anker'],
};

// A kind of product -> words its product names contain.
// "tai nghe" must also find "AirPods" and "Galaxy Buds", whose names don't say "tai nghe".
export const GAMING_HINT = {
  triggers: ['gaming', 'choi game', 'game', 'games'],
  names: ['rog', 'legion', 'nitro', 'victus'],
};
export const NAME_HINTS: { triggers: string[]; names: string[] }[] = [
  GAMING_HINT,
  {
    triggers: ['tai nghe', 'headphone', 'headphones', 'earbuds', 'earphones'],
    names: ['tai nghe', 'airpods', 'buds'],
  },
  {
    triggers: ['pin du phong', 'sac du phong', 'power bank', 'powerbank'],
    names: ['du phong'],
  },
  { triggers: ['cu sac', 'charger', 'sac nhanh'], names: ['cu sac'] },
  { triggers: ['cap', 'cable'], names: ['cap'] },
  { triggers: ['chuot', 'mouse'], names: ['chuot'] },
];

// Category words that are also part of product names: kept for the name ranking
export const PRODUCT_LINE_WORDS = [
  'iphone',
  'ipad',
  'ipads',
  'macbook',
  'airpods',
];

export const CHEAP_WORDS = [
  're',
  'gia re',
  'binh dan',
  'sinh vien',
  're nhat',
  'tiet kiem',
  'cheap',
  'cheapest',
  'budget',
  'affordable',
];
export const PREMIUM_WORDS = [
  'cao cap',
  'xin',
  'dat nhat',
  'manh nhat',
  'tot nhat',
  'flagship',
  'premium',
  'best',
  'high end',
  'most expensive',
];

// Questions the bot answers with a fixed text. Checked in this order, before any product search:
// "phí ship laptop" is a shipping question, not a laptop search.
export type FaqIntent =
  'order' | 'contact' | 'returns' | 'payment' | 'shipping' | 'account';
export const FAQ_WORDS: [FaqIntent, string[]][] = [
  [
    'order',
    [
      'don hang',
      'don cua toi',
      'don cua minh',
      'kiem tra don',
      'tra cuu don',
      'theo doi don',
      'huy don',
      'my order',
      'my orders',
      'order status',
      'track',
      'tracking',
      'cancel order',
    ],
  ],
  [
    'contact',
    [
      'lien he',
      'hotline',
      'so dien thoai',
      'sdt',
      'email',
      'dia chi',
      'cua hang',
      'tong dai',
      'contact',
      'phone number',
      'address',
      'call',
      'zalo',
      'messenger',
      'facebook',
      'fanpage',
      'nhan tin',
      'nhan vien',
      'tu van vien',
      'gap nguoi',
      'staff',
      'human',
      'real person',
    ],
  ],
  [
    'returns',
    [
      'doi tra',
      'tra hang',
      'doi hang',
      'hoan tien',
      'bao hanh',
      'loi',
      'return',
      'returns',
      'refund',
      'warranty',
      'exchange',
    ],
  ],
  [
    'payment',
    [
      'thanh toan',
      'cod',
      'chuyen khoan',
      'tra gop',
      'payment',
      'pay',
      'installment',
      'bank transfer',
    ],
  ],
  [
    'shipping',
    [
      'giao hang',
      'ship',
      'phi ship',
      'van chuyen',
      'freeship',
      'mien phi giao',
      'giao bao lau',
      'nhan hang',
      'delivery',
      'shipping',
      'deliver',
    ],
  ],
  [
    'account',
    [
      'dang ky',
      'dang nhap',
      'tai khoan',
      'mat khau',
      'doi mat khau',
      'register',
      'sign up',
      'login',
      'log in',
      'password',
      'account',
    ],
  ],
];
export const GREETING_WORDS = [
  'xin chao',
  'chao',
  'chao ban',
  'alo',
  'shop oi',
  'ad oi',
  'hello',
  'hi',
  'hey',
  'good morning',
];
export const THANKS_WORDS = [
  'cam on',
  'thank',
  'thanks',
  'thank you',
  'tam biet',
  'bye',
  'ok',
  'oke',
];

// Filler words left over after the known phrases are removed. They are not product names.
export const STOP_WORDS = new Set(
  (
    'co con khong ko ban cho minh toi em anh chi shop ad oi muon can tim xem mua hoi gia bao nhieu ' +
    'nao loai gi la va voi hay hoac mot cai chiec duoc nhe a nha the thi dang moi nhat tot dep ' +
    'i me want need show find looking for some any the with and or is are do does have has what which ' +
    'please how much price new good of in to an my ' +
    'hon nua them khac nay do no kia this one it that'
  ).split(' '),
);

// Questions about ONE product: its price, stock, colors or specs ("iphone 17 con hang khong?")
export const PRICE_WORDS = [
  'gia bao nhieu',
  'bao nhieu tien',
  'gia sao',
  'gia the nao',
  'how much',
  'price',
  'cost',
];
export const STOCK_WORDS = [
  'con hang',
  'het hang',
  'co san',
  'con ban',
  'ton kho',
  'in stock',
  'available',
  'out of stock',
  'sold out',
  'stock',
];
export const COLOR_WORDS = [
  'mau',
  'mau sac',
  'mau gi',
  'mau nao',
  'color',
  'colors',
  'colour',
  'colours',
];
export const SPEC_WORDS = [
  'thong so',
  'cau hinh',
  'chi tiet',
  'spec',
  'specs',
  'specifications',
  'details',
  'chip',
  'ram',
  'man hinh',
  'camera',
  'dung luong',
  'bo nho',
  'phien ban',
  'version',
  'versions',
  'storage',
  'battery',
  'screen',
];

// "so sánh A và B": strong words also work without names ("so sánh 2 cái này"),
// weak ones only when the message names two products ("nên mua A hay B")
export const COMPARE_STRONG_WORDS = [
  'so sanh',
  'compare',
  'comparison',
  'vs',
  'versus',
  'khac nhau',
  'khac gi',
  'difference',
  'differences',
];
export const COMPARE_WEAK_WORDS = [
  'nen mua',
  'nen chon',
  'hay hon',
  'should i buy',
  'which one',
];
// What separates the two products: "A va B", "A voi B", "A hay B", "A vs B", "A, B"
export const COMPARE_SEPARATOR =
  /\s+(?:va|voi|hay|hoac|vs|versus|or|and|with)\s+|\s*,\s*/;

// Follow-up questions about the products of the previous answer
export const CHEAPER_WORDS = [
  're hon',
  'gia thap hon',
  'thap hon',
  'mem hon',
  'cheaper',
  'less expensive',
  'lower price',
];
export const PRICIER_WORDS = [
  'dat hon',
  'xin hon',
  'cao cap hon',
  'tot hon',
  'manh hon',
  'more expensive',
  'pricier',
  'better',
  'higher end',
  'more powerful',
];
export const MORE_WORDS = [
  'con nua',
  'them',
  'khac',
  'cai khac',
  'loai khac',
  'more',
  'other',
  'others',
  'another',
  'else',
];

// "cái thứ 2" -> the second product of the previous answer
export const ORDINAL_WORDS: [number, string[]][] = [
  [0, ['cai dau', 'dau tien', 'thu nhat', 'so 1', 'first', '1st']],
  [1, ['thu hai', 'thu 2', 'so 2', 'second', '2nd']],
  [2, ['thu ba', 'thu 3', 'so 3', 'third', '3rd']],
  [3, ['thu tu', 'thu 4', 'so 4', 'fourth', '4th']],
];

// Every word the bot knows, for fixing typing mistakes ("lapptop" -> "laptop")
export const VOCABULARY: ReadonlySet<string> = new Set(
  [
    ...Object.values(CATEGORY_WORDS).flat(),
    ...Object.values(BRAND_WORDS).flat(),
    ...NAME_HINTS.flatMap((hint) => [...hint.triggers, ...hint.names]),
    ...CHEAP_WORDS,
    ...PREMIUM_WORDS,
    ...FAQ_WORDS.flatMap(([, phrases]) => phrases),
    ...GREETING_WORDS,
    ...THANKS_WORDS,
    ...PRICE_WORDS,
    ...STOCK_WORDS,
    ...COLOR_WORDS,
    ...SPEC_WORDS,
    ...COMPARE_STRONG_WORDS,
    ...COMPARE_WEAK_WORDS,
    ...CHEAPER_WORDS,
    ...PRICIER_WORDS,
    ...MORE_WORDS,
    'trieu',
    'nghin',
    'million',
  ]
    .flatMap((phrase) => phrase.split(' '))
    .filter((word) => word.length >= 4),
);

// Common words that look like a known word but must stay as typed
// ("sach" is not a typo of "sac", "thoi gian" is not "thoai")
export const KEEP_WORDS: ReadonlySet<string> = new Set(
  (
    'sach chinh thoi gian hong nhanh trong tien nhung hien biet giup cung nhan dang duoi tren ' +
    'khoang ngan nghe chon tuan ngay thang luon bao nhieu khong duoc muon minh nhat ' +
    'under over with from about than what which this that there have your need want show ' +
    'please much many good best like love buys bought'
  ).split(' '),
);
