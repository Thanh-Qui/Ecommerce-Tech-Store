import { Injectable } from '@nestjs/common';
import type { Lang } from '../common/i18n/translate.js';
import { FREE_SHIPPING_FROM, SHIPPING_FEE } from '../orders/orders.service.js';
import {
  ListProductsQueryDto,
  type ProductSort,
} from '../products/dto/list-products-query.dto.js';
import type { ProductListItem } from '../products/dto/product-list.dto.js';
import { ProductsService } from '../products/products.service.js';
import {
  hasPhrase,
  normalize,
  parsePrice,
  removePhrases,
  words,
  type PriceRange,
} from './chat-text.js';

export interface ChatLink {
  label: string;
  url: string;
}

// What the widget shows: a text bubble, optional product cards, links and quick replies
export interface ChatReply {
  reply: string;
  products?: ProductListItem[];
  links?: ChatLink[];
  suggestions?: string[];
}

// Most products shown in one answer
const MAX_PRODUCTS = 4;

// The shop's contact details (the same as the footer of the web app)
const HOTLINE = '1800 1234';
const SUPPORT_EMAIL = 'hotro@techstore.local';

// Words that point to a category (all normalized: lower case, no accents)
const CATEGORY_WORDS: Record<string, string[]> = {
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
const BRAND_WORDS: Record<string, string[]> = {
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
const GAMING_HINT = {
  triggers: ['gaming', 'choi game', 'game', 'games'],
  names: ['rog', 'legion', 'nitro', 'victus'],
};
const NAME_HINTS: { triggers: string[]; names: string[] }[] = [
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
const PRODUCT_LINE_WORDS = ['iphone', 'ipad', 'ipads', 'macbook', 'airpods'];

const CHEAP_WORDS = [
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
const PREMIUM_WORDS = [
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
type FaqIntent =
  'order' | 'contact' | 'returns' | 'payment' | 'shipping' | 'account';
const FAQ_WORDS: [FaqIntent, string[]][] = [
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
const GREETING_WORDS = [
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
const THANKS_WORDS = [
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
const STOP_WORDS = new Set(
  (
    'co con khong ko ban cho minh toi em anh chi shop ad oi muon can tim xem mua hoi gia bao nhieu ' +
    'nao loai gi la va voi hay hoac mot cai chiec duoc nhe a nha the thi dang moi nhat tot dep ' +
    'i me want need show find looking for some any the with and or is are do does have has what which ' +
    'please how much price new good of in to an my'
  ).split(' '),
);

// Texts in both languages. Functions receive the values that change.
const TEXTS = {
  vi: {
    greeting:
      'Xin chào! Mình là trợ lý TechStore. Bạn cần tìm điện thoại, laptop hay muốn hỏi về giao hàng, đổi trả?',
    thanks: 'Không có gì ạ! Bạn cần gì thêm cứ nhắn mình nhé.',
    fallback:
      'Xin lỗi, mình chưa hiểu ý bạn. Bạn thử hỏi kiểu "điện thoại dưới 10 triệu", "laptop gaming" hoặc "phí giao hàng" nhé.',
    order:
      'Bạn xem trạng thái đơn hàng trong mục "Đơn hàng của tôi" (cần đăng nhập). Đơn đang chờ xác nhận có thể tự huỷ ở đó.',
    contact: `Hotline ${HOTLINE} (8:00–21:00 mỗi ngày), email ${SUPPORT_EMAIL}. Mình cũng luôn ở đây để giúp bạn!`,
    returns:
      'TechStore đổi trả trong 30 ngày nếu sản phẩm lỗi do nhà sản xuất. Mọi sản phẩm đều chính hãng và được bảo hành theo hãng.',
    payment:
      'Bạn có thể thanh toán khi nhận hàng (COD) hoặc chuyển khoản ngân hàng. Hiện shop chưa hỗ trợ trả góp online.',
    shipping: (free: string, fee: string) =>
      `Miễn phí giao hàng cho đơn từ ${free}, đơn nhỏ hơn phí ${fee}. Thời gian giao thường 1–3 ngày tuỳ khu vực.`,
    account:
      'Bạn đăng ký tài khoản bằng email để đặt hàng và theo dõi đơn. Trong trang Tài khoản có thể đổi thông tin, mật khẩu và ảnh đại diện.',
    found: (count: number) => `Mình tìm được ${count} sản phẩm phù hợp:`,
    foundMore: (shown: number, total: number) =>
      `Mình tìm được ${total} sản phẩm, đây là ${shown} gợi ý:`,
    notFound:
      'Tiếc quá, chưa có sản phẩm nào khớp yêu cầu. Bạn thử nới khoảng giá hoặc chọn hãng khác nhé.',
    seeAll: 'Xem tất cả',
    myOrders: 'Đơn hàng của tôi',
    account_link: 'Tài khoản',
    login: 'Đăng nhập',
    register: 'Đăng ký',
    suggestions: [
      'Điện thoại dưới 10 triệu',
      'Laptop gaming',
      'Phí giao hàng?',
      'Chính sách đổi trả',
    ],
  },
  en: {
    greeting:
      "Hi! I'm the TechStore assistant. Looking for a phone or a laptop, or do you have a question about delivery or returns?",
    thanks: "You're welcome! Message me any time.",
    fallback:
      'Sorry, I did not get that. Try "phones under 10 million", "gaming laptop" or "shipping fee".',
    order:
      'You can follow your orders under "My orders" (log in first). Orders waiting for confirmation can be cancelled there.',
    contact: `Hotline ${HOTLINE} (8:00–21:00 every day), email ${SUPPORT_EMAIL}. I'm always here to help too!`,
    returns:
      'TechStore accepts returns within 30 days for manufacturing defects. Every product is genuine and has the official warranty.',
    payment:
      'You can pay cash on delivery (COD) or by bank transfer. Online installments are not available yet.',
    shipping: (free: string, fee: string) =>
      `Free delivery for orders from ${free}; smaller orders pay ${fee}. Delivery usually takes 1–3 days depending on the area.`,
    account:
      'Register with your email to place orders and follow them. On the Account page you can change your details, password and avatar.',
    found: (count: number) => `I found ${count} matching products:`,
    foundMore: (shown: number, total: number) =>
      `I found ${total} products, here are ${shown} picks:`,
    notFound:
      'Sorry, nothing matches yet. Try a wider price range or another brand.',
    seeAll: 'See all',
    myOrders: 'My orders',
    account_link: 'Account',
    login: 'Log in',
    register: 'Register',
    suggestions: [
      'Phones under 10 million',
      'Gaming laptops',
      'Shipping fee?',
      'Return policy',
    ],
  },
};

// What the customer is looking for, read from the message
interface SearchPlan extends PriceRange {
  category?: string;
  brand?: string;
  sort?: ProductSort;
  // Name parts from NAME_HINTS: a product must contain at least one of them
  nameHints: string[];
  // Other words of the message (model names such as "s25", "17", "pro")
  words: string[];
}

// Rule-based shop assistant: no AI service, no API key, no cost.
// It answers common questions with fixed texts and searches products by keywords.
@Injectable()
export class ChatService {
  constructor(private readonly productsService: ProductsService) {}

  async answer(message: string, lang: Lang): Promise<ChatReply> {
    const t = TEXTS[lang];
    const text = normalize(message);

    const faq = FAQ_WORDS.find(([, phrases]) => hasPhrase(text, phrases));
    if (faq) return this.faqReply(faq[0], lang);

    const plan = this.readPlan(text);
    const result = await this.searchProducts(plan);
    if (result) {
      if (result.items.length === 0) {
        return { reply: t.notFound, suggestions: t.suggestions };
      }
      const shown = result.items.slice(0, MAX_PRODUCTS);
      return {
        reply:
          result.items.length > shown.length
            ? t.foundMore(shown.length, result.items.length)
            : t.found(shown.length),
        products: shown,
        links: [{ label: t.seeAll, url: this.listUrl(plan) }],
      };
    }

    if (hasPhrase(text, GREETING_WORDS)) {
      return { reply: t.greeting, suggestions: t.suggestions };
    }
    if (hasPhrase(text, THANKS_WORDS)) return { reply: t.thanks };
    return { reply: t.fallback, suggestions: t.suggestions };
  }

  private faqReply(intent: FaqIntent, lang: Lang): ChatReply {
    const t = TEXTS[lang];
    switch (intent) {
      case 'shipping':
        return {
          reply: t.shipping(
            formatVnd(FREE_SHIPPING_FROM, lang),
            formatVnd(SHIPPING_FEE, lang),
          ),
        };
      case 'order':
        return {
          reply: t.order,
          links: [{ label: t.myOrders, url: '/tai-khoan/don-hang' }],
        };
      case 'account':
        return {
          reply: t.account,
          links: [
            { label: t.account_link, url: '/tai-khoan' },
            { label: t.register, url: '/dang-ky' },
          ],
        };
      default:
        return { reply: t[intent] };
    }
  }

  // Turn the message into filters: category, brand, price, sort and name words
  readPlan(text: string): SearchPlan {
    const { minPrice, maxPrice, rest } = parsePrice(text);
    let remaining = rest;

    const category = this.single(CATEGORY_WORDS, remaining);
    // "gaming" means gaming laptops, unless the customer asked for another category
    const hints = NAME_HINTS.filter(
      (hint) =>
        hasPhrase(remaining, hint.triggers) &&
        (hint !== GAMING_HINT || !category || category === 'laptop'),
    );
    const nameHints = hints.flatMap((hint) => hint.names);

    const brand = this.single(BRAND_WORDS, remaining);
    const sort: ProductSort | undefined = hasPhrase(remaining, CHEAP_WORDS)
      ? 'price_asc'
      : hasPhrase(remaining, PREMIUM_WORDS)
        ? 'price_desc'
        : undefined;

    // Remove every word already understood; what is left may be a model name
    remaining = removePhrases(remaining, [
      ...hints.flatMap((hint) => hint.triggers),
      ...Object.values(CATEGORY_WORDS)
        .flat()
        .filter((word) => !PRODUCT_LINE_WORDS.includes(word)),
      ...CHEAP_WORDS,
      ...PREMIUM_WORDS,
    ]);
    const leftover = words(remaining).filter((word) => !STOP_WORDS.has(word));

    return {
      minPrice,
      maxPrice,
      category:
        category ?? (hints.includes(GAMING_HINT) ? 'laptop' : undefined),
      brand,
      sort,
      nameHints,
      words: leftover,
    };
  }

  // The key whose words appear in the text, when exactly one key matches.
  // "iphone hay samsung" names two brands: better not to filter by brand at all.
  private single(
    table: Record<string, string[]>,
    text: string,
  ): string | undefined {
    const keys = Object.keys(table).filter((key) =>
      hasPhrase(text, table[key]),
    );
    return keys.length === 1 ? keys[0] : undefined;
  }

  // Run the search, or return null when the message is not about products at all
  private async searchProducts(
    plan: SearchPlan,
  ): Promise<{ items: ProductListItem[] } | null> {
    const hasFilters =
      plan.category !== undefined ||
      plan.brand !== undefined ||
      plan.minPrice !== undefined ||
      plan.maxPrice !== undefined ||
      plan.nameHints.length > 0;
    if (!hasFilters && plan.words.length === 0) return null;

    // The catalog is small (tens of products): load the filtered list once,
    // then rank by name in memory, which also works without accents ("dien thoai" = "điện thoại")
    const query = Object.assign(new ListProductsQueryDto(), {
      category: plan.category,
      brand: plan.brand,
      minPrice: plan.minPrice,
      maxPrice: plan.maxPrice,
      sort: plan.sort ?? 'price_desc',
      page: 1,
      limit: 100,
    });
    let items = (await this.productsService.findAll(query)).items;

    if (plan.nameHints.length > 0) {
      items = items.filter((item) =>
        hasPhrase(normalize(item.name), plan.nameHints),
      );
    }

    // Keep the products whose name shares the most words with the message:
    // "iphone 17 pro" -> iPhone 17 Pro and iPhone 17 Pro Max, not every iPhone
    if (plan.words.length > 0) {
      const scored = items.map((item) => {
        const nameWords = new Set(words(normalize(item.name)));
        return {
          item,
          score: plan.words.filter((word) => nameWords.has(word)).length,
        };
      });
      const best = Math.max(0, ...scored.map((entry) => entry.score));
      if (best > 0) {
        items = scored
          .filter((entry) => entry.score === best)
          .map((entry) => entry.item);
      } else if (!hasFilters) {
        return null; // only unknown words: not a product question
      }
    }
    return { items };
  }

  // Link to the product list page with the same filters, e.g. /san-pham?category=laptop&maxPrice=20000000
  private listUrl(plan: SearchPlan): string {
    const params = new URLSearchParams();
    if (plan.category) params.set('category', plan.category);
    if (plan.brand) params.set('brand', plan.brand);
    if (plan.minPrice !== undefined)
      params.set('minPrice', String(plan.minPrice));
    if (plan.maxPrice !== undefined)
      params.set('maxPrice', String(plan.maxPrice));
    if (plan.sort) params.set('sort', plan.sort);
    const search = params.toString();
    return search ? `/san-pham?${search}` : '/san-pham';
  }
}

// 2000000 -> "2.000.000đ" (vi) or "2,000,000 VND" (en)
function formatVnd(amount: number, lang: Lang): string {
  return lang === 'en'
    ? `${amount.toLocaleString('en-US')} VND`
    : `${amount.toLocaleString('vi-VN')}đ`;
}
