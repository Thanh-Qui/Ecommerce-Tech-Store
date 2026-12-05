// "Điện thoại Galaxy S25 Ultra!" -> "dien-thoai-galaxy-s25-ultra"
// Same rule as the API's slug check: lowercase letters, digits and single dashes.
export function slugify(text: string): string {
  return text
    .normalize('NFD') // "ệ" -> "e" + accent marks
    .replace(/[̀-ͯ]/g, '') // drop the accent marks
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-') // anything else becomes a dash
    .replace(/^-+|-+$/g, '') // no dash at the start or the end
}
