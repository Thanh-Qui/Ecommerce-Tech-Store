import type { Request } from 'express';
import { EN_MESSAGES, EN_PATTERNS } from './en-messages.js';

export type Lang = 'vi' | 'en';

// The language the client asked for. The web app sends "Accept-Language: en" or "vi";
// a browser sends something like "en-US,en;q=0.9". Anything not starting with "en" means Vietnamese.
export function requestLang(request: Pick<Request, 'headers'>): Lang {
  const header = request.headers['accept-language'] ?? '';
  return header.trim().toLowerCase().startsWith('en') ? 'en' : 'vi';
}

// One Vietnamese message -> English. Unknown messages come back unchanged.
export function translateMessage(message: string): string {
  // Errors inside a list of objects come with their path in front:
  // "history.0.role chỉ nhận: ..." -> translate "role chỉ nhận: ...", keep "history.0."
  const nested = /^((?:[A-Za-z]+\.\d+\.)+)(.+)$/.exec(message);
  if (nested) return nested[1] + translateMessage(nested[2]);

  const exact = EN_MESSAGES[message];
  if (exact) return exact;
  for (const [pattern, toEnglish] of EN_PATTERNS) {
    const match = pattern.exec(message);
    if (match) return toEnglish(...match.slice(1));
  }
  return message;
}

// NestJS error body: { message: string | string[], error, statusCode }.
// Validation errors carry a list of messages, every other error a single one.
export function localizeErrorBody(body: string | object, lang: Lang): object {
  // new HttpException('text', 400) has a plain string as its body
  const normalized: Record<string, unknown> =
    typeof body === 'string' ? { message: body } : { ...body };
  if (lang === 'vi') return normalized;

  const { message } = normalized;
  if (typeof message === 'string') {
    normalized.message = translateMessage(message);
  } else if (Array.isArray(message)) {
    normalized.message = message.map((item: unknown) =>
      typeof item === 'string' ? translateMessage(item) : item,
    );
  }
  return normalized;
}
