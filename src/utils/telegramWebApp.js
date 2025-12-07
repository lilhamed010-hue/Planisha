/*
Utility to initialize Telegram Web App and forward initData to your backend.

Usage:
import { initTelegramWebApp, isTelegramWebApp } from './utils/telegramWebApp';

// call once on page load or when the component mounts
initTelegramWebApp({ endpoint: '/api/auth' })
  .then(info => console.log('Telegram WebApp init:', info))
  .catch(err => console.warn('Telegram WebApp init failed:', err));

Notes:
- The module reads `window.Telegram.WebApp` when available.
- It sends `initData` and `initDataUnsafe.user` to your backend `endpoint` (POST JSON).
- If you want to send directly to the bot via Bot API from the browser, you MUST NOT embed a bot token in client-side code; it's shown here only for completeness (NOT recommended).
*/

export function isTelegramWebApp() {
  return typeof window !== 'undefined' && !!(window.Telegram && window.Telegram.WebApp);
}

export async function initTelegramWebApp({
  endpoint = '/api/auth',
  autoSend = true, // if true, POST init data to `endpoint`
  sendDirectToBot = false, // NOT recommended: send a message via Bot API from browser
  botToken = null, // required if sendDirectToBot === true (security risk!)
  onSuccess = () => {},
  onError = () => {},
} = {}) {
  if (!isTelegramWebApp()) {
    // Fallback: send a basic client ping to your endpoint so server can still gather some telemetry.
    const fallbackPayload = {
      platform: 'web',
      userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : null,
      url: typeof window !== 'undefined' ? window.location.href : null,
      telegram_webapp_present: false,
    };

    if (endpoint && autoSend) {
      try {
        await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(fallbackPayload),
          credentials: 'same-origin',
        });
      } catch (err) {
        // ignore
      }
    }

    return null;
  }

  const webapp = window.Telegram.WebApp;
  // Optional: expand the web app view to full height on open
  try { webapp.expand && webapp.expand(); } catch (e) { /* ignore */ }

  const initData = webapp.initData || null; // signed string
  const initDataUnsafe = webapp.initDataUnsafe || {}; // contains user info if available
  const user = initDataUnsafe.user || null;

  const payload = {
    platform: 'telegram_webapp',
    origin: typeof window !== 'undefined' ? window.location.origin : null,
    initData,
    user,
    language_code: webapp?.language || webapp?.language_code || null,
  };

  // Send to backend endpoint if configured
  if (endpoint && autoSend) {
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        credentials: 'same-origin',
      });

      let body = null;
      try { body = await res.json(); } catch (e) { body = await res.text().catch(() => null); }

      onSuccess(body);
    } catch (err) {
      onError(err);
      // do not throw here — return payload so caller can handle
      return payload;
    }
  }

  // Optionally send a message via Bot API directly from client (NOT RECOMMENDED)
  if (sendDirectToBot) {
    if (!botToken) {
      const err = new Error('Bot token required when sendDirectToBot is true');
      onError(err);
      throw err;
    }

    if (!user || !user.id) {
      const err = new Error('User id unavailable in initDataUnsafe — cannot send direct message');
      onError(err);
      throw err;
    }

    // WARNING: Exposes bot token in client-side -> security risk. Prefer sending to your backend instead.
    const botApiUrl = `https://api.telegram.org/bot${botToken}/sendMessage`;
    try {
      await fetch(botApiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: user.id,
          text: `Hello ${user.first_name || 'user'}, you opened the Web App at ${payload.origin}`,
        }),
      });
    } catch (err) {
      onError(err);
      // continue — we still return payload
    }
  }

  return payload;
}

// Example convenience auto-init (uncomment if you want automatic behavior on import)
// If you prefer explicit control, don't auto-initialize on import.
// if (isTelegramWebApp()) initTelegramWebApp({ endpoint: '/api/auth' }).catch(() => {});
