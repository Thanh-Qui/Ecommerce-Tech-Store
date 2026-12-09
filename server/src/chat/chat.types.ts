import type { Lang } from '../common/i18n/translate.js';
import type { ProductListItem } from '../products/dto/product-list.dto.js';

export interface ChatLink {
  label: string;
  // "/san-pham/..." opens inside the web app, "https://..." opens a new tab (Messenger, Zalo)
  url: string;
}

// What the widget shows: a text bubble, optional product cards, links and quick replies
export interface ChatReply {
  reply: string;
  products?: ProductListItem[];
  links?: ChatLink[];
  suggestions?: string[];
  // Who wrote the answer: Claude ('ai') or the built-in rules ('rules')
  source?: 'ai' | 'rules';
}

// One earlier message of the conversation, sent back by the widget so the bot
// understands follow-ups such as "cái nào rẻ hơn?"
export interface ChatTurn {
  role: 'user' | 'assistant';
  text: string;
  // Slugs of the product cards shown with an assistant message
  products?: string[];
}

export interface ChatInput {
  message: string;
  lang: Lang;
  // Oldest first, without the new message
  history: ChatTurn[];
  // Set when the customer is logged in: only then can the bot look up orders
  userId?: string;
}
