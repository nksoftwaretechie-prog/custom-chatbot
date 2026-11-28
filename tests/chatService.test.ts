import { afterEach, describe, expect, it, vi } from 'vitest';
import { DEFAULT_FALLBACK, resolveReply } from '../src/services/chatService';
import { createHttpAdapter, extractReply } from '../src/adapters/httpAdapter';
import { findLocalReply } from '../src/adapters/localAdapter';
import type { PredefinedResponse } from '../src/types';

const signal = new AbortController().signal;

const responses: PredefinedResponse[] = [
  { match: ['skills', 'tech stack'], reply: 'React and Node' },
  { match: /^(hi|hello)\b/i, reply: 'Hello!' },
];

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('findLocalReply', () => {
  it('matches strings case-insensitively and as "contains"', () => {
    expect(findLocalReply('Tell me your SKILLS please', responses)).toBe('React and Node');
  });

  it('matches regex rules, including repeated calls with a global flag', () => {
    const rules: PredefinedResponse[] = [{ match: /hello/gi, reply: 'Hi!' }];
    expect(findLocalReply('hello', rules)).toBe('Hi!');
    expect(findLocalReply('hello again', rules)).toBe('Hi!');
  });

  it('returns null when nothing matches', () => {
    expect(findLocalReply('what is the weather', responses)).toBeNull();
  });

  it('ignores empty match strings instead of matching everything', () => {
    expect(findLocalReply('anything', [{ match: '', reply: 'x' }])).toBeNull();
  });

  it('picks one of several replies', () => {
    const rules: PredefinedResponse[] = [{ match: 'hi', reply: ['a', 'b'] }];
    expect(['a', 'b']).toContain(findLocalReply('hi', rules));
  });
});

describe('resolveReply', () => {
  it('answers locally and does not call the handler (local-first)', async () => {
    const handler = vi.fn().mockResolvedValue('from api');
    const r = await resolveReply('skills?', [], { responses, handler }, signal);
    expect(r).toEqual({ text: 'React and Node', source: 'local' });
    expect(handler).not.toHaveBeenCalled();
  });

  it('uses the API when no predefined rule matches', async () => {
    const handler = vi.fn().mockResolvedValue('from api');
    const r = await resolveReply('random question', [], { responses, handler }, signal);
    expect(r).toEqual({ text: 'from api', source: 'api' });
  });

  it('falls back (and reports the error) when the API fails', async () => {
    const onError = vi.fn();
    const handler = vi.fn().mockRejectedValue(new Error('boom'));
    const r = await resolveReply(
      'random question',
      [],
      { responses, handler, onError, fallbackMessage: 'custom fallback' },
      signal
    );
    expect(r).toEqual({ text: 'custom fallback', source: 'fallback' });
    expect(onError).toHaveBeenCalledOnce();
  });

  it('uses the default fallback when nothing is configured', async () => {
    const r = await resolveReply('anything', [], {}, signal);
    expect(r).toEqual({ text: DEFAULT_FALLBACK, source: 'fallback' });
  });

  it('api-first: API wins over a matching rule', async () => {
    const handler = vi.fn().mockResolvedValue('from api');
    const r = await resolveReply('skills?', [], { responses, handler, strategy: 'api-first' }, signal);
    expect(r.source).toBe('api');
  });

  it('api-first: predefined rule is used when the API fails', async () => {
    const handler = vi.fn().mockRejectedValue(new Error('down'));
    const r = await resolveReply('skills?', [], { responses, handler, strategy: 'api-first' }, signal);
    expect(r).toEqual({ text: 'React and Node', source: 'local' });
  });

  it('treats an empty API reply as a failure', async () => {
    const handler = vi.fn().mockResolvedValue('   ');
    const r = await resolveReply('zzz', [], { handler }, signal);
    expect(r.source).toBe('fallback');
  });
});

describe('extractReply', () => {
  it('finds common reply keys and nested data', () => {
    expect(extractReply({ reply: 'a' })).toBe('a');
    expect(extractReply({ answer: 'b' })).toBe('b');
    expect(extractReply({ data: { message: 'c' } })).toBe('c');
    expect(extractReply('plain')).toBe('plain');
    expect(extractReply({ nope: 1 })).toBeNull();
  });
});

describe('createHttpAdapter', () => {
  const json = (body: unknown, init?: ResponseInit) =>
    new Response(JSON.stringify(body), {
      headers: { 'content-type': 'application/json' },
      ...init,
    });

  it('POSTs { message, history } and reads the reply', async () => {
    const fetchMock = vi.fn().mockResolvedValue(json({ reply: 'hi there' }));
    vi.stubGlobal('fetch', fetchMock);

    const send = createHttpAdapter({ url: 'https://api.test/chat' });
    const text = await send('hello', [{ id: '1', role: 'bot', text: 'hey', createdAt: 0 }], signal);

    expect(text).toBe('hi there');
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe('https://api.test/chat');
    expect(init.method).toBe('POST');
    expect(JSON.parse(init.body as string)).toEqual({
      message: 'hello',
      history: [{ role: 'bot', text: 'hey' }],
    });
  });

  it('supports GET with a query parameter', async () => {
    const fetchMock = vi.fn().mockResolvedValue(json({ answer: 'ok' }));
    vi.stubGlobal('fetch', fetchMock);

    const send = createHttpAdapter({ url: 'https://api.test/chat', method: 'GET', queryParam: 'q' });
    expect(await send('hello world', [], signal)).toBe('ok');
    const [url] = fetchMock.mock.calls[0] as [string];
    expect(url).toContain('q=hello+world');
  });

  it('supports custom body and parser', async () => {
    const fetchMock = vi.fn().mockResolvedValue(json({ choices: [{ text: 'custom' }] }));
    vi.stubGlobal('fetch', fetchMock);

    const send = createHttpAdapter({
      url: 'https://api.test/chat',
      buildBody: (message) => ({ prompt: message }),
      parseResponse: (d) => (d as { choices: { text: string }[] }).choices[0].text,
    });
    expect(await send('x', [], signal)).toBe('custom');
    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(JSON.parse(init.body as string)).toEqual({ prompt: 'x' });
  });

  it('throws on a non-OK status', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(json({}, { status: 500 })));
    await expect(createHttpAdapter({ url: 'https://api.test/chat' })('x', [], signal)).rejects.toThrow('500');
  });

  it('throws when the server answers with an HTML page', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(new Response('<html></html>', { headers: { 'content-type': 'text/html' } }))
    );
    await expect(createHttpAdapter({ url: 'https://api.test/chat' })('x', [], signal)).rejects.toThrow('HTML');
  });
});
