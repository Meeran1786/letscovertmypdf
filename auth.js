/* Extra ways to sign in, next to Google:

   - Microsoft (Entra ID work accounts and personal Microsoft accounts).
     The browser does the OAuth code flow with PKCE against Microsoft and hands
     us the ID token; we check its signature against Microsoft's published keys,
     its audience (our client ID), issuer and expiry. No client secret.
   - Email link: we email a one-time link that signs the person in. The link
     carries a random token; we keep only its SHA-256 hash, it works once and
     expires after 15 minutes.

   Email goes out through Resend's HTTPS API (RESEND_API_KEY), because the
   droplet's outbound SMTP is blocked. */
const crypto = require('crypto');

const MS_CONSUMER_TENANT = '9188040d-6c67-4c5b-b112-36a304b66dad';
const MS_KEYS_URL = 'https://login.microsoftonline.com/common/discovery/v2.0/keys';
let msKeys = { at: 0, keys: [] };

async function microsoftKeys(force) {
  if (!force && msKeys.keys.length && Date.now() - msKeys.at < 6 * 3600_000) return msKeys.keys;
  const r = await fetch(MS_KEYS_URL);
  if (!r.ok) throw new Error(`Microsoft keys: HTTP ${r.status}`);
  const j = await r.json();
  msKeys = { at: Date.now(), keys: j.keys || [] };
  return msKeys.keys;
}

const b64json = s => JSON.parse(Buffer.from(s, 'base64url').toString('utf8'));

/** Checks a Microsoft ID token and returns { email, name, tenantId, consumer }.
 *  Throws with a readable message when it can't be trusted. */
async function verifyMicrosoftIdToken(idToken, clientId, { now = Date.now() } = {}) {
  const parts = String(idToken || '').split('.');
  if (parts.length !== 3) throw new Error('Malformed Microsoft token.');
  const [h, p, s] = parts;
  const header = b64json(h), payload = b64json(p);
  if (header.alg !== 'RS256' || !header.kid) throw new Error('Unexpected Microsoft token type.');
  let jwk = (await microsoftKeys()).find(k => k.kid === header.kid);
  if (!jwk) jwk = (await microsoftKeys(true)).find(k => k.kid === header.kid);
  if (!jwk) throw new Error('Unknown Microsoft signing key.');
  const key = crypto.createPublicKey({ key: { kty: jwk.kty, n: jwk.n, e: jwk.e }, format: 'jwk' });
  if (!crypto.verify('RSA-SHA256', Buffer.from(`${h}.${p}`), key, Buffer.from(s, 'base64url'))) throw new Error('Microsoft token signature is invalid.');
  if (payload.aud !== clientId) throw new Error('Microsoft token is for another app.');
  if (!payload.tid || payload.iss !== `https://login.microsoftonline.com/${payload.tid}/v2.0`) throw new Error('Microsoft token issuer is invalid.');
  const t = Math.floor(now / 1000);
  if (!payload.exp || payload.exp < t - 300) throw new Error('Microsoft sign-in expired. Please try again.');
  if (payload.nbf && payload.nbf > t + 300) throw new Error('Microsoft token is not valid yet.');

  const consumer = payload.tid === MS_CONSUMER_TENANT;
  const email = String(payload.email || (consumer ? payload.preferred_username : '') || '').trim().toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw new Error('Your Microsoft account did not share an email address. Use the email link instead.');
  // Any organisation can create a Microsoft tenant and type any email on a user.
  // Accept a work-account email only when Microsoft says the tenant owns that
  // domain (the xms_edov claim); personal Microsoft accounts are verified by Microsoft.
  const domainVerified = consumer || payload.xms_edov === true || payload.xms_edov === 'true' || payload.xms_edov === 1 || payload.xms_edov === '1';
  if (!domainVerified) throw Object.assign(new Error('Microsoft could not confirm that your organisation owns this email domain. Use the email link to sign in instead.'), { status: 403 });
  return { email, name: payload.name || '', tenantId: payload.tid, consumer };
}

/* ─── Email links ─── */
const LINK_TTL = 15 * 60_000;
const links = new Map();      // sha256(token) -> { email, expires, back }
const perEmail = new Map();   // email -> [timestamps]
const sha = t => crypto.createHash('sha256').update(t).digest('hex');

function createEmailLink(email, back) {
  const now = Date.now();
  const recent = (perEmail.get(email) || []).filter(x => now - x < LINK_TTL);
  if (recent.length >= 3) throw Object.assign(new Error('We already sent you a few links. Check your inbox and spam folder, or wait 15 minutes.'), { status: 429 });
  perEmail.set(email, [...recent, now]);
  for (const [k, v] of links) if (v.expires < now) links.delete(k);
  const token = crypto.randomBytes(32).toString('base64url');
  links.set(sha(token), { email, expires: now + LINK_TTL, back: typeof back === 'string' && back.startsWith('/') && !back.startsWith('//') ? back.slice(0, 200) : '/' });
  return token;
}

/** Returns { email, back } for a valid link and burns it, or null. */
function useEmailLink(token) {
  const k = sha(String(token || ''));
  const row = links.get(k);
  links.delete(k);
  if (!row || row.expires < Date.now()) return null;
  return row;
}

/* ─── Sending email through Resend ─── */
const resendKey = () => process.env.RESEND_API_KEY || '';
const emailFrom = () => process.env.EMAIL_FROM || 'LetsConvertPDF <no-reply@letsconvertpdf.com>';

async function resendSend({ to, subject, text, html, replyTo }) {
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${resendKey()}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: emailFrom(),
      to: Array.isArray(to) ? to : String(to).split(',').map(s => s.trim()).filter(Boolean),
      subject, text, html, ...(replyTo ? { reply_to: replyTo } : {}),
    }),
  });
  if (!r.ok) throw new Error(`Resend: HTTP ${r.status} ${(await r.text()).slice(0, 200)}`);
  return r.json();
}

/** A nodemailer-shaped transporter backed by Resend, so the existing
 *  transporter.sendMail(...) calls keep working. */
const resendTransport = () => (resendKey() ? { sendMail: opts => resendSend(opts), verify: async () => true, resend: true } : null);

function linkEmail(url) {
  const text = `Sign in to LetsConvertPDF\n\nOpen this link to sign in. It works once and expires in 15 minutes:\n${url}\n\nIf you didn't ask for this, you can ignore this email. Nobody can sign in without the link.`;
  const html = `<div style="font-family:system-ui,sans-serif;max-width:480px;margin:auto;padding:24px;color:#0f172a">
<h2 style="margin:0 0 12px">Sign in to LetsConvertPDF</h2>
<p>Click the button to sign in. The link works once and expires in 15 minutes.</p>
<p style="margin:24px 0"><a href="${url}" style="background:#2563EB;color:#fff;padding:12px 20px;border-radius:10px;text-decoration:none;font-weight:600">Sign in</a></p>
<p style="color:#64748b;font-size:13px">If you didn't ask for this, ignore this email. Nobody can sign in without the link.</p></div>`;
  return { subject: 'Your LetsConvertPDF sign-in link', text, html };
}

module.exports = { verifyMicrosoftIdToken, createEmailLink, useEmailLink, resendTransport, linkEmail, MS_CONSUMER_TENANT };
