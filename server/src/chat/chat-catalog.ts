import { Injectable, NotFoundException } from '@nestjs/common';
import { PaginationQueryDto } from '../common/dto/pagination-query.dto.js';
import type { Order } from '../orders/entities/order.entity.js';
import { OrdersService } from '../orders/orders.service.js';
import {
  ListProductsQueryDto,
  type ProductSort,
} from '../products/dto/list-products-query.dto.js';
import type { ProductListItem } from '../products/dto/product-list.dto.js';
import type { Product } from '../products/entities/product.entity.js';
import { ProductsService } from '../products/products.service.js';
import { editDistance, hasPhrase, normalize, words } from './chat-text.js';
import { BRAND_WORDS, CATEGORY_WORDS } from './chat-words.js';

export interface CatalogFilters {
  category?: string;
  brand?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: ProductSort;
  // Name parts such as "airpods" or "buds": a product must contain at least one of them
  nameHints?: string[];
  // Words of a product name typed by the customer: "iphone", "17", "pro"
  words?: string[];
}

export interface CatalogResult {
  // Matching products, in the requested order. When words were given:
  // only the products that share the most words with them.
  items: ProductListItem[];
  // How many of the words the best names contain (0 = none, or no words given)
  score: number;
  // Among `items`, the names with the fewest words the customer did not type:
  // "iphone 17 pro" -> iPhone 17 Pro, not iPhone 17 Pro Max
  closest: ProductListItem[];
}

// Read-only access to the shop data the chatbot needs: products and the customer's own orders.
// Used by both assistants (the rule-based one and the Claude one), so they always
// answer with the same, real prices and stock.
@Injectable()
export class ChatCatalog {
  constructor(
    private readonly productsService: ProductsService,
    private readonly ordersService: OrdersService,
  ) {}

  async search(filters: CatalogFilters): Promise<CatalogResult> {
    // The catalog is small (tens of products): load the filtered list once,
    // then rank by name in memory, which also works without accents ("dien thoai" = "điện thoại")
    const query = Object.assign(new ListProductsQueryDto(), {
      category: filters.category,
      brand: filters.brand,
      minPrice: filters.minPrice,
      maxPrice: filters.maxPrice,
      sort: filters.sort ?? 'price_desc',
      page: 1,
      limit: 100,
    });
    let items = (await this.productsService.findAll(query)).items;

    const hints = filters.nameHints ?? [];
    if (hints.length > 0) {
      items = items.filter((item) => hasPhrase(normalize(item.name), hints));
    }

    const wanted = filters.words ?? [];
    if (wanted.length === 0) return { items, score: 0, closest: [] };

    const scored = items.map((item) => ({
      item,
      ...matchName(item.name, wanted),
    }));
    const best = Math.max(0, ...scored.map((entry) => entry.score));
    if (best === 0) return { items, score: 0, closest: [] };

    const top = scored.filter((entry) => entry.score === best);
    const fewestExtra = Math.min(...top.map((entry) => entry.extra));
    return {
      items: top.map((entry) => entry.item),
      score: best,
      closest: top
        .filter((entry) => entry.extra === fewestExtra)
        .map((entry) => entry.item),
    };
  }

  // One product with its variants, specs and images. null when it does not exist (or is hidden).
  async product(slug: string): Promise<Product | null> {
    try {
      return await this.productsService.findBySlug(slug);
    } catch (error) {
      if (error instanceof NotFoundException) return null;
      throw error;
    }
  }

  // Products of earlier answers, in the same order. Missing ones are skipped.
  async products(slugs: string[]): Promise<Product[]> {
    const found = await Promise.all(slugs.map((slug) => this.product(slug)));
    return found.filter((product) => product !== null);
  }

  // An order of this customer only (someone else's order is "not found")
  async order(userId: string, code: string): Promise<Order | null> {
    try {
      return await this.ordersService.findMineByCode(userId, code);
    } catch (error) {
      if (error instanceof NotFoundException) return null;
      throw error;
    }
  }

  async recentOrders(userId: string, limit = 3): Promise<Order[]> {
    const page = Object.assign(new PaginationQueryDto(), { page: 1, limit });
    return (await this.ordersService.findMine(userId, page)).items;
  }
}

// A product card (the list item shape) built from a full product
export function toListItem(product: Product): ProductListItem {
  const variants = product.variants;
  const prices = variants.map((variant) => effectivePrice(variant));
  return {
    id: product.id,
    name: product.name,
    slug: product.slug,
    shortDescription: product.shortDescription,
    thumbnailUrl: product.thumbnailUrl,
    isFeatured: product.isFeatured,
    category: { name: product.category.name, slug: product.category.slug },
    brand: { name: product.brand.name, slug: product.brand.slug },
    fromPrice: prices.length > 0 ? Math.min(...prices) : 0,
    listPrice:
      variants.length > 0
        ? Math.min(...variants.map((variant) => Number(variant.price)))
        : 0,
    inStock: variants.some((variant) => variant.stock > 0),
  };
}

// What a variant costs today: the sale price when there is one
export function effectivePrice(variant: {
  price: number;
  salePrice: number | null;
}): number {
  return Number(variant.salePrice ?? variant.price);
}

// A category slug from what the customer or Claude wrote: "laptop", "Điện thoại", "phones"
export function categorySlug(text: string): string | undefined {
  return tableKey(CATEGORY_WORDS, text);
}

// A brand slug: "Apple", "iphone" -> "apple"
export function brandSlug(text: string): string | undefined {
  return tableKey(BRAND_WORDS, text);
}

function tableKey(
  table: Record<string, string[]>,
  text: string,
): string | undefined {
  const normalized = normalize(text);
  if (!normalized) return undefined;
  const slug = normalized.replace(/\s+/g, '-');
  if (slug in table) return slug;
  const keys = Object.keys(table).filter((key) =>
    hasPhrase(normalized, table[key]),
  );
  // Unknown words: use them as a slug anyway, the shop may have added that category/brand
  return keys.length === 1 ? keys[0] : slug;
}

// How well a product name matches the words the customer typed.
// A word matches a name word when they are equal, or one letter apart for longer words
// without digits ("ipone" ~ "iphone"). Words with digits must be exact: "16" is not "17".
function matchName(
  name: string,
  wanted: string[],
): { score: number; extra: number } {
  const nameWords = words(normalize(name));
  const same = (a: string, b: string) =>
    a === b ||
    (a.length >= 4 &&
      !/\d/.test(a) &&
      !/\d/.test(b) &&
      editDistance(a, b, 1) <= 1);
  const score = wanted.filter((word) =>
    nameWords.some((nameWord) => same(word, nameWord)),
  ).length;
  const extra = nameWords.filter(
    (nameWord) => !wanted.some((word) => same(word, nameWord)),
  ).length;
  return { score, extra };
}
