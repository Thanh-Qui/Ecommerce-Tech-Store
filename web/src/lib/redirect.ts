// Only follow redirects inside our own site ("/gio-hang"), never "//evil.com" or "https://...".
// Otherwise a link like /dang-nhap?redirect=https://evil.com could send users to a fake site.
export function safeRedirect(value: string | null): string {
  return value && value.startsWith('/') && !value.startsWith('//') ? value : '/'
}
