import type { HttpApiConfig, SendHandler } from "../types";

const REPLY_KEYS = [
  "reply",
  "message",
  "answer",
  "response",
  "text",
  "content",
  "output",
];

export function extractReply(data: unknown): string | null {
  if (typeof data === "string") return data.trim() ? data : null;
  if (data && typeof data === "object") {
    const obj = data as Record<string, unknown>;
    for (const key of REPLY_KEYS) {
      const value = obj[key];
      if (typeof value === "string" && value.trim()) return value;
    }
    if ("data" in obj) return extractReply(obj.data);
  }
  return null;
}

export function createHttpAdapter(config: HttpApiConfig): SendHandler {
  const {
    url,
    method = "POST",
    headers,
    buildBody,
    queryParam = "message",
    parseResponse,
    timeoutMs = 15000,
  } = config;

  return async (message, history, signal) => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    const onAbort = () => controller.abort();
    if (signal.aborted) controller.abort();
    signal.addEventListener("abort", onAbort);

    try {
      let target = url;
      const init: RequestInit = { method, headers, signal: controller.signal };

      if (method === "GET") {
        const base =
          typeof window !== "undefined" ? window.location.href : undefined;
        const u = new URL(url, base);
        u.searchParams.set(queryParam, message);
        target = u.toString();
      } else {
        init.headers = { "Content-Type": "application/json", ...headers };
        init.body = JSON.stringify(
          buildBody
            ? buildBody(message, history)
            : {
                message,
                history: history.map(({ role, text }) => ({ role, text })),
              },
        );
      }

      const res = await fetch(target, init);
      if (!res.ok) throw new Error(`Chat API failed with status ${res.status}`);

      const contentType = res.headers.get("content-type") ?? "";

      if (contentType.includes("text/html")) {
        throw new Error(
          "Chat API returned an HTML page instead of a reply. Check the URL.",
        );
      }
      const data: unknown = contentType.includes("json")
        ? await res.json()
        : await res.text();

      const reply = parseResponse ? parseResponse(data) : extractReply(data);
      if (!reply) throw new Error("Chat API response did not contain a reply.");
      return reply;
    } finally {
      clearTimeout(timer);
      signal.removeEventListener("abort", onAbort);
    }
  };
}
