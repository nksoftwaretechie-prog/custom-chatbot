export type ChatRole = 'user' | 'bot';

/** Where a bot reply came from. */
export type ReplySource = 'local' | 'api' | 'fallback';

export interface ChatMessage {
  id: string;
  role: ChatRole;
  text: string;
  createdAt: number;
  source?: ReplySource;
}

/** A ready-made answer that works without any API. */
export interface PredefinedResponse {
  /**
   * What to look for in the user's message.
   * - string  -> case-insensitive "contains" ("skills" matches "tell me your skills")
   * - RegExp  -> tested against the message
   * - array   -> matches if ANY item matches
   */
  match: string | RegExp | Array<string | RegExp>;
  /** One reply, or a list (one is picked at random). */
  reply: string | string[];
}

/** Simple HTTP setup. Use this when your backend is a plain GET/POST endpoint. */
export interface HttpApiConfig {
  url: string;
  /** Default: 'POST' */
  method?: 'GET' | 'POST';
  /** Extra headers, e.g. { Authorization: 'Bearer ...' } */
  headers?: Record<string, string>;
  /**
   * POST only. Build the JSON body.
   * Default: { message, history: [{ role, text }, ...] }
   */
  buildBody?: (message: string, history: ChatMessage[]) => unknown;
  /** GET only. Query-string name for the message. Default: 'message' */
  queryParam?: string;
  /**
   * Pull the reply text out of the response.
   * Default: looks for reply / message / answer / response / text / content / output.
   */
  parseResponse?: (data: unknown) => string | null | undefined;
  /** Default: 15000 */
  timeoutMs?: number;
}

/**
 * Full control: your own function that returns the bot's reply.
 * `history` is the conversation BEFORE the new message.
 */
export type SendHandler = (
  message: string,
  history: ChatMessage[],
  signal: AbortSignal
) => Promise<string> | string;

/**
 * - 'local-first': check predefined responses, then call the API, then fallback.
 * - 'api-first'  : call the API, then predefined responses, then fallback.
 */
export type ReplyStrategy = 'local-first' | 'api-first';
