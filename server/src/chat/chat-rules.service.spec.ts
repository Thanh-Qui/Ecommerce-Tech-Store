import type { ProductListItem } from '../products/dto/product-list.dto.js';
import type { ProductsService } from '../products/products.service.js';
import { ChatService } from './chat.service.js';

// A product as the list endpoint returns it
function product(
  name: string,
  category: string,
  brand: string,
  price: number,
): ProductListItem {
  return {
    id: price,
    name,
    slug: name.toLowerCase().replace(/\s+/g, '-'),
    shortDescription: null,
    thumbnailUrl: null,
    isFeatured: false,
    category: { name: category, slug: category },
    brand: { name: brand, slug: brand },
    fromPrice: price,
    listPrice: price,
    inStock: true,
  };
}

const CATALOG = [
  product('iPhone 17 Pro Max', 'dien-thoai', 'apple', 37_990_000),
  product('iPhone 17 Pro', 'dien-thoai', 'apple', 30_990_000),
  product('iPhone 17', 'dien-thoai', 'apple', 22_990_000),
  product('Samsung Galaxy A56 5G', 'dien-thoai', 'samsung', 9_490_000),
  product('ASUS ROG Strix G16', 'laptop', 'asus', 45_990_000),
  product('Lenovo Legion 5', 'laptop', 'lenovo', 36_990_000),
  product('Dell Inspiron 15 3530', 'laptop', 'dell', 15_990_000),
  product('AirPods 4', 'phu-kien', 'apple', 3_190_000),
  product('Tai nghe Sony WH-1000XM6', 'phu-kien', 'sony', 9_990_000),
  product('Chuột Logitech MX Master 3S', 'phu-kien', 'logitech', 2_290_000),
];

describe('ChatService', () => {
  // Fake ProductsService.findAll: applies category, brand and price like the real query
  const findAll = vi.fn(
    (query: {
      category?: string;
      brand?: string;
      minPrice?: number;
      maxPrice?: number;
    }) => {
      const items = CATALOG.filter(
        (item) =>
          (!query.category || item.category.slug === query.category) &&
          (!query.brand || item.brand.slug === query.brand) &&
          (query.minPrice === undefined || item.fromPrice >= query.minPrice) &&
          (query.maxPrice === undefined || item.fromPrice <= query.maxPrice),
      );
      return Promise.resolve({
        items,
        total: items.length,
        page: 1,
        limit: 100,
      });
    },
  );
  const service = new ChatService({ findAll } as unknown as ProductsService);
  const names = (reply: { products?: ProductListItem[] }) =>
    reply.products?.map((item) => item.name);

  beforeEach(() => {
    findAll.mockClear();
  });

  it('answers shipping questions with the real fee rule, without searching', async () => {
    const reply = await service.answer('Phí ship laptop bao nhiêu?', 'vi');
    expect(reply.reply).toContain('2.000.000đ');
    expect(reply.reply).toContain('30.000đ');
    expect(findAll).not.toHaveBeenCalled();
  });

  it('answers in English', async () => {
    const reply = await service.answer('what is the return policy', 'en');
    expect(reply.reply).toContain('30 days');
  });

  it('treats "số điện thoại" as a contact question, not a phone search', async () => {
    const reply = await service.answer('cho mình xin số điện thoại shop', 'vi');
    expect(reply.reply).toContain('1800 1234');
    expect(reply.products).toBeUndefined();
  });

  it('links order questions to the order page', async () => {
    const reply = await service.answer('kiem tra don hang', 'vi');
    expect(reply.links).toEqual([
      { label: 'Đơn hàng của tôi', url: '/tai-khoan/don-hang' },
    ]);
  });

  it('searches phones under a price, without accents', async () => {
    const reply = await service.answer('dien thoai duoi 10 trieu', 'vi');
    expect(findAll).toHaveBeenCalledWith(
      expect.objectContaining({ category: 'dien-thoai', maxPrice: 10_000_000 }),
    );
    expect(names(reply)).toEqual(['Samsung Galaxy A56 5G']);
    expect(reply.links?.[0].url).toBe(
      '/san-pham?category=dien-thoai&maxPrice=10000000',
    );
  });

  it('narrows to the model named in the message', async () => {
    const reply = await service.answer('iPhone 17 Pro giá bao nhiêu', 'vi');
    expect(names(reply)).toEqual(['iPhone 17 Pro Max', 'iPhone 17 Pro']);
  });

  it('finds gaming laptops by their product lines', async () => {
    const reply = await service.answer('laptop gaming', 'vi');
    expect(names(reply)).toEqual(['ASUS ROG Strix G16', 'Lenovo Legion 5']);
  });

  it('finds headphones whose names do not say "tai nghe"', async () => {
    const reply = await service.answer('tai nghe', 'vi');
    expect(names(reply)).toEqual(['AirPods 4', 'Tai nghe Sony WH-1000XM6']);
  });

  it('sorts cheapest first when asked for cheap products', async () => {
    await service.answer('laptop giá rẻ cho sinh viên', 'vi');
    expect(findAll).toHaveBeenCalledWith(
      expect.objectContaining({ category: 'laptop', sort: 'price_asc' }),
    );
  });

  it('says so when nothing matches', async () => {
    const reply = await service.answer('điện thoại dưới 1 triệu', 'vi');
    expect(reply.products).toBeUndefined();
    expect(reply.reply).toContain('chưa có sản phẩm');
  });

  it('greets back and falls back to suggestions', async () => {
    expect((await service.answer('Xin chào', 'vi')).reply).toContain(
      'trợ lý TechStore',
    );
    const unknown = await service.answer('thời tiết hôm nay thế nào', 'vi');
    expect(unknown.reply).toContain('chưa hiểu');
    expect(unknown.suggestions).toHaveLength(4);
  });
});
