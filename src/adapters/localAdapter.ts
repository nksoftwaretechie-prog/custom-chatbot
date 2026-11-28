import type { PredefinedResponse } from "../types";

const normalize = (s: string) => s.toLowerCase().replace(/\s+/g, " ").trim();

const pick = (reply: string | string[]): string =>
  Array.isArray(reply)
    ? (reply[Math.floor(Math.random() * reply.length)] ?? "")
    : reply;

function matches(
  pattern: string | RegExp,
  message: string,
  normalized: string,
): boolean {
  if (typeof pattern === "string") {
    const p = normalize(pattern);
    return p.length > 0 && normalized.includes(p);
  }
  pattern.lastIndex = 0;
  return pattern.test(message);
}

export function findLocalReply(
  message: string,
  responses: PredefinedResponse[],
): string | null {
  const normalized = normalize(message);
  for (const rule of responses) {
    const patterns = Array.isArray(rule.match) ? rule.match : [rule.match];
    if (patterns.some((p) => matches(p, message, normalized))) {
      const reply = pick(rule.reply);
      if (reply) return reply;
    }
  }
  return null;
}
