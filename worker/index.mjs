import { generateRequestDetails } from 'web-push';

const allowedHosts = new Set(['fcm.googleapis.com', 'updates.push.services.mozilla.com', 'web.push.apple.com']);
const reply = (status) => new Response(null, { status });
const sevenDays = 7 * 86400000;

export function validSubscription(value) {
  try {
    const endpoint = new URL(value.endpoint);
    return endpoint.protocol === 'https:' && !endpoint.port && !endpoint.username && !endpoint.password &&
      allowedHosts.has(endpoint.hostname) && endpoint.pathname.length < 1500 &&
      /^[\w-]{80,130}={0,2}$/.test(value.keys.p256dh) && /^[\w-]{20,30}={0,2}$/.test(value.keys.auth);
  } catch { return false; }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/push/key' && request.method === 'GET') {
      return env.VAPID_PUBLIC_KEY && env.VAPID_PRIVATE_KEY && env.VAPID_SUBJECT
        ? Response.json({ publicKey: env.VAPID_PUBLIC_KEY }, { headers: { 'Cache-Control': 'no-store' } }) : reply(503);
    }
    if (url.pathname !== '/api/push/schedule' || request.method !== 'PUT') return reply(404);
    if (request.headers.get('Origin') !== url.origin) return reply(403);
    const installation = request.headers.get('Authorization')?.match(/^Bearer ([a-f0-9]{64})$/)?.[1];
    if (!installation) return reply(401);
    const reader = request.body?.getReader();
    if (!reader) return reply(400);
    const decoder = new TextDecoder();
    let raw = '';
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      raw += decoder.decode(value, { stream: true });
      if (raw.length > 40_000) { await reader.cancel(); return reply(413); }
    }
    let plan;
    try { plan = JSON.parse(raw + decoder.decode()); } catch { return reply(400); }
    const { subscription, reminders, clear } = plan ?? {};
    if (!Array.isArray(reminders) || reminders.length > 60 || (reminders.length && !validSubscription(subscription))) return reply(400);
    const now = Date.now();
    const jobs = new Map();
    for (const item of reminders) {
      if (!item || !Number.isSafeInteger(item.at) || item.at > now + sevenDays || typeof item.id !== 'string' || !/^[\w:-]{1,160}$/.test(item.id)
        || typeof item.target !== 'string' || !/^(today|focus|(?:routine|task):[\w-]{1,100})$/.test(item.target)
        || typeof item.title !== 'string' || typeof item.body !== 'string') return reply(400);
      if (item.at > now) jobs.set(item.id, item);
    }
    const statements = [clear === true
      ? env.DB.prepare('DELETE FROM reminders WHERE installation = ?').bind(installation)
      : env.DB.prepare('DELETE FROM reminders WHERE installation = ? AND due > ?').bind(installation, now)];
    for (const item of jobs.values()) {
      statements.push(env.DB.prepare('INSERT OR REPLACE INTO reminders VALUES (?,?,?,?,?)').bind(
        installation, item.id, item.at, JSON.stringify(subscription), JSON.stringify({
          id: item.id, target: item.target.slice(0, 110), title: item.title.slice(0, 160), body: item.body.slice(0, 240),
        }),
      ));
    }
    await env.DB.batch(statements);
    return reply(204);
  },
  async scheduled(_event, env) {
    const now = Date.now();
    const { results } = await env.DB.prepare('SELECT * FROM reminders WHERE due <= ? ORDER BY due LIMIT 40').bind(now).all();
    await Promise.all(results.map(async (row) => {
      if (row.due >= now - 3600000) {
        try {
          const details = generateRequestDetails(JSON.parse(row.subscription), row.message, {
            TTL: 3600, vapidDetails: { subject: env.VAPID_SUBJECT, publicKey: env.VAPID_PUBLIC_KEY, privateKey: env.VAPID_PRIVATE_KEY },
          });
          const response = await fetch(details.endpoint, { method: 'POST', headers: details.headers, body: details.body, redirect: 'error' });
          if (response.status === 404 || response.status === 410) {
            await env.DB.prepare('DELETE FROM reminders WHERE installation = ?').bind(row.installation).run();
            return;
          }
          if (response.status === 429 || response.status >= 500) return;
        } catch { return; }
      }
      await env.DB.prepare('DELETE FROM reminders WHERE installation = ? AND id = ? AND due = ? AND message = ?')
        .bind(row.installation, row.id, row.due, row.message).run();
    }));
  },
};
