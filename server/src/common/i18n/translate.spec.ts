import {
  localizeErrorBody,
  requestLang,
  translateMessage,
} from './translate.js';

describe('requestLang', () => {
  it.each([
    ['en', 'en'],
    ['en-US,en;q=0.9', 'en'],
    ['vi', 'vi'],
    ['fr-FR', 'vi'],
    [undefined, 'vi'],
  ])('%s -> %s', (header, lang) => {
    expect(requestLang({ headers: { 'accept-language': header } })).toBe(lang);
  });
});

describe('translateMessage', () => {
  it('translates fixed messages', () => {
    expect(translateMessage('Bạn cần đăng nhập')).toBe('Please log in');
  });

  it('translates messages with values inside', () => {
    expect(translateMessage('Không tìm thấy sản phẩm id=5')).toBe(
      'Product id=5 not found',
    );
    expect(translateMessage('Không tìm thấy đơn hàng TS123')).toBe(
      'Order TS123 not found',
    );
    expect(translateMessage('SKU "IP17-256" đã được dùng')).toBe(
      'SKU "IP17-256" is already in use',
    );
    expect(translateMessage('"iPhone 17 256GB" chỉ còn 2 sản phẩm')).toBe(
      'Only 2 left of "iPhone 17 256GB"',
    );
  });

  it('leaves unknown messages alone', () => {
    expect(translateMessage('Something else')).toBe('Something else');
  });

  it('keeps the path of errors inside a list', () => {
    expect(translateMessage('history.0.role chỉ nhận: user, assistant')).toBe(
      'history.0.role must be one of: user, assistant',
    );
  });
});

describe('localizeErrorBody', () => {
  const body = {
    message: ['Email không hợp lệ', 'Mật khẩu tối thiểu 8 ký tự'],
    error: 'Bad Request',
    statusCode: 400,
  };

  it('translates every validation message for English', () => {
    expect(localizeErrorBody(body, 'en')).toEqual({
      ...body,
      message: ['Invalid email', 'Password must be at least 8 characters'],
    });
  });

  it('keeps Vietnamese as is', () => {
    expect(localizeErrorBody(body, 'vi')).toEqual(body);
  });
});
