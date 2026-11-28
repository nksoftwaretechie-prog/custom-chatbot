import { useState } from 'react';
import type { CSSProperties } from 'react';
import { ChatbotWidget } from '../src';
import type { Corner, PredefinedResponse, ReplyStrategy } from '../src';
import './App.css';

const CORNERS: Corner[] = [
  'top-left',
  'top-right',
  'bottom-left',
  'bottom-right',
];

const ACCENT_PRESETS = [
  { label: 'Violet', value: '#6d4aff' },
  { label: 'Emerald', value: '#0f766e' },
  { label: 'Ocean', value: '#2563eb' },
  { label: 'Rose', value: '#e11d48' },
];

const INSTALL_COMMANDS = {
  npm: 'npm install @naveenkumar-developer/custom-chatbot',
  pnpm: 'pnpm add @naveenkumar-developer/custom-chatbot',
  yarn: 'yarn add @naveenkumar-developer/custom-chatbot',
} as const;

type PackageManager = keyof typeof INSTALL_COMMANDS;
type ApiTab = 'http' | 'custom';

const DOC_RESPONSES: PredefinedResponse[] = [
  {
    match: ['install', 'setup', 'start', 'import', 'npm'],
    reply:
      "1) Run: npm install @naveenkumar-developer/custom-chatbot\n2) Import the widget and CSS:\nimport { ChatbotWidget } from '@naveenkumar-developer/custom-chatbot';\nimport '@naveenkumar-developer/custom-chatbot/style.css';\n3) Render <ChatbotWidget responses={[...]} /> anywhere in your React app.",
  },
  {
    match: ['work', 'strategy', 'flow', 'fallback', 'local-first', 'api-first'],
    reply:
      "By default ('local-first'), CustomChatbot checks your predefined `responses` first, calls `onSend` or `api` if nothing matches, and falls back to `fallbackMessage` if the API fails. Set strategy=\"api-first\" to check your backend first instead.",
  },
  {
    match: ['api', 'backend', 'endpoint', 'fetch', 'onsend', 'openai', 'llm'],
    reply:
      "You have two ways to connect a backend:\n• Simple HTTP: pass api={{ url: '/api/chat', headers: {...} }} for automatic POST/GET calls.\n• Full control: pass onSend={async (message, history, signal) => ...} for streaming proxies, auth refresh, or custom SDKs.",
  },
  {
    match: ['theme', 'style', 'css', 'color', 'dark', 'light', 'customize'],
    reply:
      "Use theme=\"light\" or theme=\"dark\", and override any --cc-* CSS variable (like --cc-primary, --cc-bg, --cc-radius) via the `style` prop or your stylesheet. Try changing the accent color in the Playground above!",
  },
  {
    match: ['headless', 'usechat', 'hook', 'children', 'custom ui'],
    reply:
      'Need your own UI? Import { useChat } from "customchatbot" for headless message state, typing status, and reset(), OR pass a render function to <ChatbotWidget>{({ messages, send, reset, close }) => ...}</ChatbotWidget>.',
  },
  {
    match: ['mobile', 'drag', 'movable', 'responsive'],
    reply:
      'CustomChatbot clamps the launcher and window inside the viewport automatically, shrinks cleanly on small mobile screens, and uses touch-friendly pointer dragging when `movable` is enabled.',
  },
  {
    match: /^(hi|hello|hey)\b/i,
    reply: [
      'Hey! 👋 Ask me how to install, connect an API, theme, or use headless mode.',
      'Hello! Try clicking a quick-reply chip below to explore CustomChatbot.',
    ],
  },
];

const QUICK_START_CODE = `import { ChatbotWidget } from '@naveenkumar-developer/custom-chatbot';
import '@naveenkumar-developer/custom-chatbot/style.css';

export function App() {
  return (
    <ChatbotWidget
      title="Support Bot"
      theme="light"
      welcomeMessage="Hi! How can I help you today?"
      quickReplies={['Pricing', 'Setup', 'Contact']}
      responses={[
        { match: ['pricing', 'cost'], reply: 'Free tier included; Pro is $19/mo.' },
        { match: /^(hi|hello)\\b/i, reply: ['Hello!', 'Hey there!'] },
      ]}
      fallbackMessage="I'm not sure yet—try one of the quick replies."
    />
  );
}`;

const HTTP_API_CODE = `<ChatbotWidget
  strategy="api-first"
  api={{
    url: 'https://your-api.com/chat',
    method: 'POST', // or 'GET'
    headers: { Authorization: 'Bearer YOUR_TOKEN' },
    // Optional: customize request body & response extraction
    buildBody: (message, history) => ({
      prompt: message,
      history: history.map((m) => ({ role: m.role, text: m.text })),
    }),
    parseResponse: (data) => (data as { reply?: string }).reply,
    timeoutMs: 15000,
  }}
  responses={[
    { match: 'hours', reply: 'Support is online Mon–Fri, 9am–6pm UTC.' },
  ]}
  onError={(err) => console.warn('API failed, using fallback:', err)}
/>`;

const CUSTOM_ONSEND_CODE = `<ChatbotWidget
  strategy="api-first"
  onSend={async (message, history, signal) => {
    const res = await fetch('/api/assistant', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message,
        history: history.map(({ role, text }) => ({ role, text })),
      }),
      signal, // automatically aborts on reset or unmount
    });

    if (!res.ok) throw new Error(\`HTTP \${res.status}\`);
    const data = (await res.json()) as { answer: string };
    return data.answer;
  }}
/>`;

const THEME_AND_HEADLESS_CODE = `import type { CSSProperties } from 'react';
import { ChatbotWidget, useChat } from '@naveenkumar-developer/custom-chatbot';
import '@naveenkumar-developer/custom-chatbot/style.css';

// 1. Override CSS tokens on any widget instance
const brandStyle = {
  '--cc-primary': '#0f766e',
  '--cc-primary-contrast': '#ffffff',
  '--cc-radius': '20px',
} as CSSProperties;

export function BrandedWidget() {
  return <ChatbotWidget style={brandStyle} theme="light" showReset />;
}

// 2. Or build a completely custom UI with the headless hook
export function HeadlessChat() {
  const { messages, isTyping, send, reset } = useChat({
    welcomeMessage: 'Ask me anything!',
    responses: [{ match: 'ping', reply: 'pong' }],
  });

  return (
    <div>
      {messages.map((m) => (
        <p key={m.id}>{m.role}: {m.text}</p>
      ))}
      <button onClick={() => void send('ping')} disabled={isTyping}>Send</button>
      <button onClick={reset}>Reset</button>
    </div>
  );
}`;

const PROPS_ROWS = [
  { prop: 'movable', type: 'boolean', def: 'false', desc: 'Allows dragging the launcher anywhere via pointer/touch.' },
  { prop: 'position', type: 'Corner', def: "'bottom-right'", desc: "'top-left' | 'top-right' | 'bottom-left' | 'bottom-right'" },
  { prop: 'offset', type: 'number', def: '24', desc: 'Distance in px from the screen corner.' },
  { prop: 'buttonSize', type: 'number', def: '60', desc: 'Launcher circle diameter in px.' },
  { prop: 'buttonIcon / buttonCloseIcon', type: 'string | ReactNode', def: 'Default SVG', desc: 'Image URL or custom React node for launcher icons.' },
  { prop: 'windowWidth / windowHeight', type: 'number', def: '380 / 560', desc: 'Desired chat window size (auto-shrinks on mobile).' },
  { prop: 'title', type: 'string', def: "'Chat'", desc: 'Header title text.' },
  { prop: 'theme', type: "'light' | 'dark'", def: "'light'", desc: 'Built-in light or dark color scheme.' },
  { prop: 'welcomeMessage', type: 'string', def: "'Hi! How can I help you today?'", desc: "Initial bot greeting (pass '' to disable)." },
  { prop: 'placeholder', type: 'string', def: "'Type a message…'", desc: 'Input field placeholder text.' },
  { prop: 'quickReplies', type: 'string[]', def: '[]', desc: 'Clickable suggestion chips shown above the input.' },
  { prop: 'responses', type: 'PredefinedResponse[]', def: '[]', desc: 'Local match rules (string, RegExp, or array). First match wins.' },
  { prop: 'fallbackMessage', type: 'string', def: '"Sorry, I don\'t have an answer..."', desc: 'Shown when no local rule matches and the API fails.' },
  { prop: 'api', type: 'HttpApiConfig', def: 'undefined', desc: 'Zero-boilerplate GET/POST HTTP endpoint config.' },
  { prop: 'onSend', type: 'SendHandler', def: 'undefined', desc: 'Custom async reply handler; takes priority over `api`.' },
  { prop: 'strategy', type: "'local-first' | 'api-first'", def: "'local-first'", desc: 'Lookup order between predefined `responses` and API.' },
  { prop: 'typingDelay', type: 'number', def: '600', desc: 'Minimum typing indicator duration in ms.' },
  { prop: 'showReset', type: 'boolean', def: 'false', desc: 'Shows a reset conversation button in the header.' },
  { prop: 'allowEscapeClose', type: 'boolean', def: 'true', desc: 'Closes the chat dialog when pressing Escape.' },
  { prop: 'defaultOpen / open / onOpenChange', type: 'boolean / fn', def: 'false', desc: 'Uncontrolled or controlled window open state.' },
  { prop: 'children', type: 'ReactNode | (ctx) => ReactNode', def: 'undefined', desc: 'Replace the inner chat body while keeping the shell.' },
];

function CodeBlock({
  title,
  code,
  id,
  copiedId,
  onCopy,
}: {
  title?: string;
  code: string;
  id: string;
  copiedId: string | null;
  onCopy: (id: string, text: string) => void;
}) {
  return (
    <div className="code-card">
      <div className="code-card__bar">
        <span className="code-card__title">{title ?? 'TSX'}</span>
        <button
          type="button"
          className="copy-btn"
          onClick={() => onCopy(id, code)}
        >
          {copiedId === id ? 'Copied!' : 'Copy'}
        </button>
      </div>
      <pre className="code-card__pre">
        <code>{code}</code>
      </pre>
    </div>
  );
}

export default function App() {
  const [pkgMgr, setPkgMgr] = useState<PackageManager>('npm');
  const [apiTab, setApiTab] = useState<ApiTab>('http');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Live Playground widget state
  const [widgetOpen, setWidgetOpen] = useState(false);
  const [movable, setMovable] = useState(true);
  const [position, setPosition] = useState<Corner>('bottom-right');
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [accent, setAccent] = useState('#6d4aff');
  const [buttonSize, setButtonSize] = useState(60);
  const [showReset, setShowReset] = useState(true);
  const [useImage, setUseImage] = useState(false);
  const [strategy, setStrategy] = useState<ReplyStrategy>('local-first');
  const [brokenApi, setBrokenApi] = useState(false);

  const handleCopy = (id: string, text: string) => {
    void navigator.clipboard?.writeText(text);
    setCopiedId(id);
    window.setTimeout(() => {
      setCopiedId((prev) => (prev === id ? null : prev));
    }, 1800);
  };

  const generatedSnippet = `<ChatbotWidget
  title="Docs Assistant"
  position="${position}"
  movable={${movable}}
  theme="${theme}"
  buttonSize={${buttonSize}}${useImage ? '\n  buttonIcon="/favicon.svg"' : ''}
  showReset={${showReset}}
  strategy="${strategy}"${accent !== '#6d4aff' ? `\n  style={{ '--cc-primary': '${accent}' } as React.CSSProperties}` : ''}${brokenApi ? `\n  api={{ url: '/api/chat' }}` : ''}
  quickReplies={['How to install', 'How it works', 'Connect an API']}
  responses={responses}
/>`;

  const widgetStyle =
    accent !== '#6d4aff'
      ? ({ '--cc-primary': accent } as CSSProperties)
      : undefined;

  return (
    <div className="site">
      <header className="topbar">
        <div className="topbar__inner">
          <a href="#top" className="brand">
            <span className="brand__dot" aria-hidden="true" />
            <span>customchatbot</span>
            <span className="brand__ver">v0.1.0</span>
          </a>

          <nav className="nav" aria-label="Documentation sections">
            <a href="#playground">Playground</a>
            <a href="#setup">Setup</a>
            <a href="#how-it-works">How It Works</a>
            <a href="#connect-api">Connect API</a>
            <a href="#theming">Theming &amp; Hook</a>
            <a href="#props">Props</a>
          </nav>
        </div>
      </header>

      <main id="top" className="container">
        {/* Hero */}
        <section className="hero">
          <div className="hero__badges">
            <span className="badge">React 18 &amp; 19</span>
            <span className="badge">Zero Runtime Deps</span>
            <span className="badge">TypeScript Ready</span>
            <span className="badge">Mobile Friendly</span>
          </div>

          <h1 className="hero__title">
            A drop-in, customizable React chatbot widget for any website.
          </h1>
          <p className="hero__sub">
            Add a floating AI or FAQ assistant in under two minutes. Works offline with
            predefined rules, connects to any REST or LLM backend, and stays cleanly
            inside mobile and desktop viewports.
          </p>

          <div className="install-box">
            <div className="install-box__tabs" role="tablist" aria-label="Package manager">
              {(['npm', 'pnpm', 'yarn'] as const).map((pm) => (
                <button
                  key={pm}
                  type="button"
                  role="tab"
                  aria-selected={pkgMgr === pm}
                  className={`tab-btn ${pkgMgr === pm ? 'is-active' : ''}`}
                  onClick={() => setPkgMgr(pm)}
                >
                  {pm}
                </button>
              ))}
            </div>
            <div className="install-box__cmd">
              <code>{INSTALL_COMMANDS[pkgMgr]}</code>
              <button
                type="button"
                className="copy-btn"
                onClick={() => handleCopy('install', INSTALL_COMMANDS[pkgMgr])}
              >
                {copiedId === 'install' ? 'Copied!' : 'Copy'}
              </button>
            </div>
          </div>

          <div className="hero__actions">
            <button
              type="button"
              className="btn-primary"
              onClick={() => setWidgetOpen((o) => !o)}
            >
              {widgetOpen ? 'Close Live Bot' : 'Try Live Bot'}
            </button>
            <a href="#setup" className="btn-secondary">
              Read Setup Guide
            </a>
          </div>
        </section>

        {/* Interactive Playground */}
        <section id="playground" className="section">
          <div className="section__head">
            <h2>Interactive Playground</h2>
            <p>
              Tweak options below to customize the live floating widget in the corner,
              then copy the generated JSX into your app.
            </p>
          </div>

          <div className="playground-grid">
            <div className="panel controls-panel">
              <h3>Widget Controls</h3>

              <div className="control-row">
                <label className="field">
                  <span>Corner Position</span>
                  <select
                    value={position}
                    onChange={(e) => setPosition(e.target.value as Corner)}
                  >
                    {CORNERS.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="field">
                  <span>Theme</span>
                  <select
                    value={theme}
                    onChange={(e) => setTheme(e.target.value as 'light' | 'dark')}
                  >
                    <option value="light">light</option>
                    <option value="dark">dark</option>
                  </select>
                </label>
              </div>

              <div className="control-row">
                <label className="field">
                  <span>Launcher Size ({buttonSize}px)</span>
                  <input
                    type="range"
                    min={48}
                    max={76}
                    step={2}
                    value={buttonSize}
                    onChange={(e) => setButtonSize(Number(e.target.value))}
                  />
                </label>

                <label className="field">
                  <span>Reply Strategy</span>
                  <select
                    value={strategy}
                    onChange={(e) => setStrategy(e.target.value as ReplyStrategy)}
                  >
                    <option value="local-first">local-first</option>
                    <option value="api-first">api-first</option>
                  </select>
                </label>
              </div>

              <div className="field">
                <span>Primary Color (--cc-primary)</span>
                <div className="swatches">
                  {ACCENT_PRESETS.map((p) => (
                    <button
                      key={p.value}
                      type="button"
                      className={`swatch ${accent === p.value ? 'is-selected' : ''}`}
                      style={{ background: p.value }}
                      onClick={() => setAccent(p.value)}
                      aria-label={`Set color ${p.label}`}
                      title={p.label}
                    />
                  ))}
                  <input
                    type="color"
                    value={accent}
                    onChange={(e) => setAccent(e.target.value)}
                    aria-label="Custom primary color"
                    className="swatch-picker"
                  />
                </div>
              </div>

              <div className="toggles">
                <label className="check">
                  <input
                    type="checkbox"
                    checked={movable}
                    onChange={(e) => setMovable(e.target.checked)}
                  />
                  <span>movable (drag launcher on desktop &amp; mobile)</span>
                </label>

                <label className="check">
                  <input
                    type="checkbox"
                    checked={showReset}
                    onChange={(e) => setShowReset(e.target.checked)}
                  />
                  <span>showReset (header clear button)</span>
                </label>

                <label className="check">
                  <input
                    type="checkbox"
                    checked={useImage}
                    onChange={(e) => setUseImage(e.target.checked)}
                  />
                  <span>use custom SVG buttonIcon</span>
                </label>

                <label className="check">
                  <input
                    type="checkbox"
                    checked={brokenApi}
                    onChange={(e) => setBrokenApi(e.target.checked)}
                  />
                  <span>simulate failing API (unmatched prompts hit fallback)</span>
                </label>
              </div>
            </div>

            <CodeBlock
              id="generated"
              title="Generated JSX"
              code={generatedSnippet}
              copiedId={copiedId}
              onCopy={handleCopy}
            />
          </div>
        </section>

        {/* 1. Setup */}
        <section id="setup" className="section">
          <div className="section__head">
            <h2>1. Setup &amp; Quick Start</h2>
            <p>
              Install the package, import the stylesheet once in your app entry or layout,
              and render <code>&lt;ChatbotWidget /&gt;</code>.
            </p>
          </div>

          <div className="steps-grid">
            <div className="step-card">
              <span className="step-num">Step 1</span>
              <h3>Install Package</h3>
              <p>
                Works with React 18 and React 19. Bundles ESM, CommonJS, UMD, and full
                TypeScript <code>.d.ts</code> declarations.
              </p>
            </div>
            <div className="step-card">
              <span className="step-num">Step 2</span>
              <h3>Import Stylesheet</h3>
              <p>
                Import <code>&apos;customchatbot/style.css&apos;</code> once. Styles are
                scoped under <code>.cc-root</code> so they won&apos;t leak into your site.
              </p>
            </div>
            <div className="step-card">
              <span className="step-num">Step 3</span>
              <h3>Add Rules or API</h3>
              <p>
                Start immediately with local <code>responses</code>, or plug in{' '}
                <code>api</code> / <code>onSend</code> for live AI or support backends.
              </p>
            </div>
          </div>

          <CodeBlock
            id="quickstart"
            title="App.tsx"
            code={QUICK_START_CODE}
            copiedId={copiedId}
            onCopy={handleCopy}
          />
        </section>

        {/* 2. How it works */}
        <section id="how-it-works" className="section">
          <div className="section__head">
            <h2>2. How It Works</h2>
            <p>
              Every user message passes through a predictable, non-throwing reply
              pipeline so your users never get stuck on a broken request.
            </p>
          </div>

          <div className="flow-grid">
            <div className="flow-card">
              <h3>local-first (Default)</h3>
              <div className="flow-chain">
                <span>Predefined Rules</span>
                <span aria-hidden="true">→</span>
                <span>API / onSend</span>
                <span aria-hidden="true">→</span>
                <span>Fallback</span>
              </div>
              <p>
                Instant answers for FAQs and greetings without hitting your server. Calls
                the API only when no rule matches.
              </p>
            </div>

            <div className="flow-card">
              <h3>api-first</h3>
              <div className="flow-chain">
                <span>API / onSend</span>
                <span aria-hidden="true">→</span>
                <span>Predefined Rules</span>
                <span aria-hidden="true">→</span>
                <span>Fallback</span>
              </div>
              <p>
                Ideal for AI assistants. Sends every prompt to your backend first, and
                uses local rules if the network is down.
              </p>
            </div>
          </div>

          <ul className="feature-list">
            <li>
              <strong>XSS-safe rendering:</strong> Bot and user replies render as plain
              text, never raw HTML.
            </li>
            <li>
              <strong>Mobile &amp; viewport aware:</strong> Window dimensions clamp
              automatically to fit small screens without overlapping the launcher button,
              and input font-size switches to 16px on touch devices to prevent iOS zoom.
            </li>
            <li>
              <strong>Cancellable requests:</strong> Closing or resetting the chat aborts
              in-flight requests cleanly via <code>AbortSignal</code>.
            </li>
          </ul>
        </section>

        {/* 3. Connect API */}
        <section id="connect-api" className="section">
          <div className="section__head">
            <h2>3. How to Connect an API</h2>
            <p>
              Use the built-in <code>api</code> config for standard REST endpoints, or{' '}
              <code>onSend</code> when you need full control.
            </p>
          </div>

          <div className="api-tabs" role="tablist" aria-label="API connection method">
            <button
              type="button"
              role="tab"
              aria-selected={apiTab === 'http'}
              className={`tab-btn ${apiTab === 'http' ? 'is-active' : ''}`}
              onClick={() => setApiTab('http')}
            >
              Option A: Simple HTTP (`api` prop)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={apiTab === 'custom'}
              className={`tab-btn ${apiTab === 'custom' ? 'is-active' : ''}`}
              onClick={() => setApiTab('custom')}
            >
              Option B: Custom Function (`onSend`)
            </button>
          </div>

          {apiTab === 'http' ? (
            <CodeBlock
              id="api-http"
              title="HTTP Adapter Config"
              code={HTTP_API_CODE}
              copiedId={copiedId}
              onCopy={handleCopy}
            />
          ) : (
            <CodeBlock
              id="api-custom"
              title="Custom onSend Handler"
              code={CUSTOM_ONSEND_CODE}
              copiedId={copiedId}
              onCopy={handleCopy}
            />
          )}

          <p className="note">
            <strong>Auto-parsing:</strong> By default, <code>api</code> reads replies
            from JSON keys <code>reply</code>, <code>message</code>, <code>answer</code>,{' '}
            <code>response</code>, <code>text</code>, <code>content</code>,{' '}
            <code>output</code>, nested <code>data.*</code>, or plain text responses.
          </p>
        </section>

        {/* 4. Theming & Headless */}
        <section id="theming" className="section">
          <div className="section__head">
            <h2>4. Theming &amp; Headless Hook</h2>
            <p>
              Customize colors, radius, shadows, and fonts with CSS variables—or use{' '}
              <code>useChat()</code> directly to build a completely custom UI.
            </p>
          </div>

          <CodeBlock
            id="theme-headless"
            title="Theming & useChat()"
            code={THEME_AND_HEADLESS_CODE}
            copiedId={copiedId}
            onCopy={handleCopy}
          />
        </section>

        {/* 5. Props Reference */}
        <section id="props" className="section">
          <div className="section__head">
            <h2>5. Props Reference</h2>
            <p>All props on <code>&lt;ChatbotWidget /&gt;</code> are optional.</p>
          </div>

          <div className="table-wrap">
            <table className="props-table">
              <thead>
                <tr>
                  <th>Prop</th>
                  <th>Type</th>
                  <th>Default</th>
                  <th>Description</th>
                </tr>
              </thead>
              <tbody>
                {PROPS_ROWS.map((row) => (
                  <tr key={row.prop}>
                    <td>
                      <code>{row.prop}</code>
                    </td>
                    <td>
                      <code>{row.type}</code>
                    </td>
                    <td>
                      <code>{row.def}</code>
                    </td>
                    <td>{row.desc}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>

      <footer className="footer">
        <p>
          Built with React &amp; TypeScript · Ready for npm publishing · Ask the live
          bot in the corner to test!
        </p>
      </footer>

      <ChatbotWidget
        open={widgetOpen}
        onOpenChange={setWidgetOpen}
        movable={movable}
        position={position}
        theme={theme}
        style={widgetStyle}
        buttonSize={buttonSize}
        buttonIcon={useImage ? '/favicon.svg' : undefined}
        title="CustomChatbot Docs Bot"
        welcomeMessage="Hi! 👋 I'm powered by CustomChatbot. Ask how to install, connect an API, theme, or try any quick reply!"
        quickReplies={[
          'How to install',
          'How it works',
          'Connect an API',
          'Custom theme',
          'Headless hook',
        ]}
        responses={DOC_RESPONSES}
        strategy={strategy}
        showReset={showReset}
        fallbackMessage="I don't have a specific rule for that yet—check the Setup or API Guide above, or try one of the quick replies!"
        api={brokenApi ? { url: '/api/chat' } : undefined}
        onError={(err) =>
          console.warn('[customchatbot docs] Simulated API failed, using fallback:', err)
        }
      />
    </div>
  );
}
