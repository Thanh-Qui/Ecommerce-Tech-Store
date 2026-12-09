import type { Lang } from '../common/i18n/translate.js';
import type { OrderStatus } from '../orders/entities/order.entity.js';

// The shop's contact details (the same as the footer of the web app)
export const HOTLINE = '1800 1234';
export const SUPPORT_EMAIL = 'hotro@techstore.local';

// 2000000 -> "2.000.000đ" (vi) or "2,000,000 VND" (en)
export function formatVnd(amount: number, lang: Lang): string {
  return lang === 'en'
    ? `${Math.round(amount).toLocaleString('en-US')} VND`
    : `${Math.round(amount).toLocaleString('vi-VN')}đ`;
}

// 2026-12-08T03:00:00Z -> "08/12/2026" (vi) or "12/08/2026" (en), in Vietnam time
export function formatDate(date: Date, lang: Lang): string {
  return date.toLocaleDateString(lang === 'en' ? 'en-US' : 'vi-VN', {
    timeZone: 'Asia/Ho_Chi_Minh',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

// Labels of the keys stored in Products.specs (same as SPEC_LABELS of the web product page)
const SPEC_LABELS: Record<string, { vi: string; en: string }> = {
  screen: { vi: 'Màn hình', en: 'Display' },
  chip: { vi: 'Chip', en: 'Chip' },
  cpu: { vi: 'CPU', en: 'CPU' },
  gpu: { vi: 'Card đồ hoạ', en: 'Graphics' },
  ram: { vi: 'RAM', en: 'RAM' },
  storage: { vi: 'Bộ nhớ', en: 'Storage' },
  rearCamera: { vi: 'Camera sau', en: 'Rear camera' },
  frontCamera: { vi: 'Camera trước', en: 'Front camera' },
  battery: { vi: 'Pin', en: 'Battery' },
  capacity: { vi: 'Dung lượng', en: 'Capacity' },
  charging: { vi: 'Sạc', en: 'Charging' },
  power: { vi: 'Công suất', en: 'Power' },
  port: { vi: 'Cổng', en: 'Port' },
  ports: { vi: 'Cổng kết nối', en: 'Ports' },
  connection: { vi: 'Kết nối', en: 'Connectivity' },
  standard: { vi: 'Chuẩn', en: 'Standard' },
  type: { vi: 'Loại', en: 'Type' },
  os: { vi: 'Hệ điều hành', en: 'OS' },
  weight: { vi: 'Trọng lượng', en: 'Weight' },
};

// "rearCamera" -> "Camera sau" / "Rear camera". Unknown keys are shown as they are.
export function specLabel(key: string, lang: Lang): string {
  return SPEC_LABELS[key]?.[lang] ?? key;
}

// Texts of the rule-based bot in both languages. Functions receive the values that change.
export const TEXTS = {
  vi: {
    greeting:
      'Xin chào! Mình là trợ lý TechStore. Bạn cần tìm điện thoại, laptop hay muốn hỏi về giao hàng, đổi trả?',
    thanks: 'Không có gì ạ! Bạn cần gì thêm cứ nhắn mình nhé.',
    fallback:
      'Xin lỗi, mình chưa hiểu ý bạn. Bạn thử hỏi kiểu "điện thoại dưới 10 triệu", "so sánh iPhone 17 và Galaxy S25" hoặc "phí giao hàng" nhé.',
    order:
      'Bạn xem trạng thái đơn hàng trong mục "Đơn hàng của tôi" (cần đăng nhập). Đơn đang chờ xác nhận có thể tự huỷ ở đó. Nhắn mã đơn (ví dụ TS261108K3P9QZ) để mình tra giúp nhé.',
    contact: `Hotline ${HOTLINE} (8:00–21:00 mỗi ngày), email ${SUPPORT_EMAIL}. Mình cũng luôn ở đây để giúp bạn!`,
    contactSocial: 'Bạn cũng có thể nhắn trực tiếp cho nhân viên qua:',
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
    cheaper: 'Đây là các lựa chọn rẻ hơn:',
    pricier: 'Đây là các lựa chọn cao cấp hơn:',
    more: 'Đây là vài gợi ý khác:',
    noCheaper:
      'Đó đã là những lựa chọn rẻ nhất phù hợp rồi. Bạn thử chọn danh mục hoặc hãng khác nhé.',
    noPricier: 'Chưa có sản phẩm nào cao cấp hơn trong nhóm này.',
    noMore: 'Mình đã gợi ý hết các sản phẩm phù hợp rồi.',
    // One product
    priceFrom: (name: string, price: string) => `${name}: giá từ ${price}`,
    listPrice: (price: string) => ` (giá gốc ${price})`,
    inStock: 'Còn hàng.',
    outOfStock: 'Tạm hết hàng.',
    colors: (list: string) => `Màu: ${list}.`,
    variants: 'Các phiên bản:',
    soldOut: 'hết hàng',
    specs: 'Thông số chính:',
    seeDetail: 'Xem chi tiết',
    // Two products
    compare: (a: string, b: string) => `So sánh ${a} và ${b}:`,
    price: 'Giá',
    brand: 'Hãng',
    stock: 'Tình trạng',
    inStockShort: 'còn hàng',
    cheaperBy: (name: string, diff: string) => `${name} rẻ hơn ${diff}.`,
    compareHow:
      'Bạn muốn so sánh hai sản phẩm nào? Ví dụ: "so sánh iPhone 17 và Galaxy S25".',
    // Orders
    orderLogin:
      'Bạn đăng nhập để mình tra cứu đơn hàng nhé. Mình chỉ xem được đơn của tài khoản đang đăng nhập.',
    orderNotFound: (code: string) =>
      `Mình không tìm thấy đơn ${code} trong tài khoản của bạn. Bạn kiểm tra lại mã đơn nhé.`,
    orderLine: (
      code: string,
      status: string,
      total: string,
      items: number,
      date: string,
    ) =>
      `Đơn ${code}: ${status}. Tổng ${total}, ${items} sản phẩm, đặt ngày ${date}.`,
    recentOrders: 'Các đơn gần đây của bạn:',
    noOrders: 'Bạn chưa có đơn hàng nào. Ghé xem sản phẩm nhé!',
    status: {
      pending: 'Chờ xác nhận',
      confirmed: 'Đã xác nhận',
      shipping: 'Đang giao',
      completed: 'Hoàn thành',
      cancelled: 'Đã huỷ',
    } satisfies Record<OrderStatus, string>,
    statusHint: {
      pending:
        'Shop sẽ sớm xác nhận đơn. Trong lúc chờ, bạn vẫn có thể tự huỷ đơn trong trang đơn hàng.',
      confirmed: 'Shop đã xác nhận và đang chuẩn bị hàng cho bạn.',
      shipping: 'Đơn đang trên đường giao tới bạn.',
      completed: 'Đơn đã giao thành công. Cảm ơn bạn đã mua hàng!',
      cancelled: 'Đơn này đã được huỷ.',
    } satisfies Record<OrderStatus, string>,
    // Links and buttons
    seeAll: 'Xem tất cả',
    myOrders: 'Đơn hàng của tôi',
    viewOrder: 'Xem đơn hàng',
    account_link: 'Tài khoản',
    login: 'Đăng nhập',
    register: 'Đăng ký',
    messenger: 'Chat qua Messenger',
    zalo: 'Chat qua Zalo',
    facebook: 'Fanpage Facebook',
    suggestions: [
      'Điện thoại dưới 10 triệu',
      'Laptop gaming',
      'Phí giao hàng?',
      'Chính sách đổi trả',
    ],
    afterList: ['Có cái nào rẻ hơn không?', 'So sánh 2 sản phẩm đầu'],
    afterDetail: ['Thông số chi tiết', 'Có cái nào rẻ hơn không?'],
  },
  en: {
    greeting:
      "Hi! I'm the TechStore assistant. Looking for a phone or a laptop, or do you have a question about delivery or returns?",
    thanks: "You're welcome! Message me any time.",
    fallback:
      'Sorry, I did not get that. Try "phones under 10 million", "compare iPhone 17 and Galaxy S25" or "shipping fee".',
    order:
      'You can follow your orders under "My orders" (log in first). Orders waiting for confirmation can be cancelled there. Send me an order code (e.g. TS261108K3P9QZ) and I will look it up.',
    contact: `Hotline ${HOTLINE} (8:00–21:00 every day), email ${SUPPORT_EMAIL}. I'm always here to help too!`,
    contactSocial: 'You can also message our staff directly on:',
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
    cheaper: 'Here are some cheaper options:',
    pricier: 'Here are some higher-end options:',
    more: 'Here are a few more ideas:',
    noCheaper:
      'Those were already the cheapest matching options. Try another category or brand.',
    noPricier: 'There is nothing higher-end in this group yet.',
    noMore: 'I have already shown every matching product.',
    priceFrom: (name: string, price: string) => `${name}: from ${price}`,
    listPrice: (price: string) => ` (list price ${price})`,
    inStock: 'In stock.',
    outOfStock: 'Temporarily out of stock.',
    colors: (list: string) => `Colors: ${list}.`,
    variants: 'Versions:',
    soldOut: 'sold out',
    specs: 'Key specs:',
    seeDetail: 'See details',
    compare: (a: string, b: string) => `${a} vs ${b}:`,
    price: 'Price',
    brand: 'Brand',
    stock: 'Availability',
    inStockShort: 'in stock',
    cheaperBy: (name: string, diff: string) => `${name} is ${diff} cheaper.`,
    compareHow:
      'Which two products should I compare? For example: "compare iPhone 17 and Galaxy S25".',
    orderLogin:
      'Please log in so I can look up your orders. I can only see the orders of the logged-in account.',
    orderNotFound: (code: string) =>
      `I could not find order ${code} in your account. Please check the code.`,
    orderLine: (
      code: string,
      status: string,
      total: string,
      items: number,
      date: string,
    ) =>
      `Order ${code}: ${status}. Total ${total}, ${items} item(s), placed on ${date}.`,
    recentOrders: 'Your latest orders:',
    noOrders: 'You have no orders yet. Have a look at our products!',
    status: {
      pending: 'Waiting for confirmation',
      confirmed: 'Confirmed',
      shipping: 'Shipping',
      completed: 'Completed',
      cancelled: 'Cancelled',
    } satisfies Record<OrderStatus, string>,
    statusHint: {
      pending:
        'The shop will confirm it soon. Until then you can still cancel it on the order page.',
      confirmed: 'The shop has confirmed it and is preparing your package.',
      shipping: 'Your package is on its way.',
      completed: 'Delivered. Thank you for shopping with us!',
      cancelled: 'This order has been cancelled.',
    } satisfies Record<OrderStatus, string>,
    seeAll: 'See all',
    myOrders: 'My orders',
    viewOrder: 'View order',
    account_link: 'Account',
    login: 'Log in',
    register: 'Register',
    messenger: 'Chat on Messenger',
    zalo: 'Chat on Zalo',
    facebook: 'Facebook page',
    suggestions: [
      'Phones under 10 million',
      'Gaming laptops',
      'Shipping fee?',
      'Return policy',
    ],
    afterList: ['Anything cheaper?', 'Compare the first 2'],
    afterDetail: ['Full specs', 'Anything cheaper?'],
  },
};
