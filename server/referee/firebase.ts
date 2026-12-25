import { createSign, createVerify } from 'node:crypto';
import { readFileSync } from 'node:fs';

const PROJECT = 'dod-fighter', CERTS = 'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com';
const TEST_AUTH = process.env.FIREBASE_AUTH_EMULATOR_HOST, BASE = process.env.FIRESTORE_EMULATOR_HOST ? `http://${process.env.FIRESTORE_EMULATOR_HOST}` : 'https://firestore.googleapis.com', DOCS = `${BASE}/v1/projects/${PROJECT}/databases/(default)/documents`;
let certs: Record<string, string> = {}, until = 0;
const read = (s: string) => JSON.parse(Buffer.from(s, 'base64url').toString()) as Record<string, unknown>;
/** Who is this? The login is signed by Google; nobody can make one himself. Null if it is not good. */
export async function whois(token: unknown): Promise<string | null> {
  try {
    const [h, p, s] = String(token).split('.'), head = read(h), body = read(p), now = Date.now() / 1000;
    if (!TEST_AUTH) {
      if (head.alg !== 'RS256' || typeof head.kid !== 'string') return null;
      if (Date.now() > until || !certs[head.kid]) { if (Date.now() > until - 3500000) { const r = await fetch(CERTS); if (r.ok) { certs = await r.json() as Record<string, string>; until = Date.now() + 3600000; } } }
      const cert = Object.hasOwn(certs, head.kid) ? certs[head.kid] : ''; if (!cert || !createVerify('RSA-SHA256').update(`${h}.${p}`).verify(cert, Buffer.from(s, 'base64url'))) return null;
    }
    if (body.aud !== PROJECT || body.iss !== `https://securetoken.google.com/${PROJECT}` || Number(body.exp) < now || Number(body.iat) > now + 300 || typeof body.sub !== 'string' || !body.sub) return null;
    return body.email_verified === true ? body.sub : null;
  } catch { return null; }
}
/** The player's name, as in his profile. */
export async function nameOf(uid: string): Promise<string | null> { const r = await fetch(`${DOCS}/users/${encodeURIComponent(uid)}?mask.fieldPaths=name`, { signal: AbortSignal.timeout(8000) }); if (!r.ok) return null; const d = await r.json() as { fields?: { name?: { stringValue?: string } } }; return d.fields?.name?.stringValue ?? null; }

/** A copy of the ladder in Firestore, in case the server is lost. Only with the key Kries puts on the server himself; without it the ladder lives on the server alone. */
export class Backup {
  private key: { client_email: string; private_key: string } | null = null; private pass = ''; private ends = 0; private busy = false; private next: string | null = null;
  constructor(file: string) { try { this.key = JSON.parse(readFileSync(file, 'utf8')); } catch { /* no copy */ } }
  get on() { return !!this.key; }
  private async token() {
    if (Date.now() < this.ends) return this.pass; const now = Math.floor(Date.now() / 1000), b = (o: object) => Buffer.from(JSON.stringify(o)).toString('base64url');
    const what = `${b({ alg: 'RS256', typ: 'JWT' })}.${b({ iss: this.key!.client_email, scope: 'https://www.googleapis.com/auth/datastore', aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600 })}`;
    const r = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: `${what}.${createSign('RSA-SHA256').update(what).sign(this.key!.private_key).toString('base64url')}` }) });
    if (!r.ok) throw new Error('login ' + r.status); this.pass = (await r.json() as { access_token: string }).access_token; this.ends = Date.now() + 3000000; return this.pass;
  }
  /** The newest state always gets there; those in between may be skipped. */
  async save(text: string) {
    if (!this.key) return; this.next = text; if (this.busy) return; this.busy = true;
    try { while (this.next !== null) { const t: string = this.next; this.next = null; const r = await fetch(`${DOCS}/backup/ladder`, { method: 'PATCH', headers: { authorization: `Bearer ${await this.token()}`, 'content-type': 'application/json' }, body: JSON.stringify({ fields: { book: { stringValue: t } } }) }); if (!r.ok) throw new Error('save ' + r.status); } } catch (e) { console.error('Backup failed:', (e as Error).message); }
    this.busy = false;
  }
  /** Null: there is no copy. An error means that nobody knows, and then the ladder must not start empty. */
  async load(): Promise<string | null> { if (!this.key) return null; const r = await fetch(`${DOCS}/backup/ladder`, { headers: { authorization: `Bearer ${await this.token()}` } }); if (r.status === 404) return null; if (!r.ok) throw new Error('load ' + r.status); return (await r.json() as { fields: { book: { stringValue: string } } }).fields.book.stringValue; }
}
