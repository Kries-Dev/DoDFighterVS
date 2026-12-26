import { initializeApp } from 'firebase/app';
import { browserLocalPersistence, browserPopupRedirectResolver, connectAuthEmulator, createUserWithEmailAndPassword, deleteUser, GoogleAuthProvider, indexedDBLocalPersistence, initializeAuth, onAuthStateChanged, sendEmailVerification, sendPasswordResetEmail, signInWithEmailAndPassword, signInWithPopup, signOut, type Auth, type User } from 'firebase/auth';
import { connectFirestoreEmulator, doc, getDoc, getFirestore, runTransaction, serverTimestamp, type Firestore } from 'firebase/firestore/lite';
import { ADMINS } from '../admin';
import { LADDER } from '../net/room';
import { blank, merge, tidy, type Stats } from './record';

// These values only say which project this is; what anybody may do is decided by firebase/firestore.rules.
const CONFIG = { apiKey: 'AIzaSyCFmwZOG1-0oFL9RNVxiwDGYl8-cUbyi60', authDomain: 'dod-fighter.firebaseapp.com', projectId: 'dod-fighter', storageBucket: 'dod-fighter.firebasestorage.app', messagingSenderId: '424605362005', appId: '1:424605362005:web:f8fe55c7fe1416458a71dc' };
const KEEP = 'dod-stats-1';
export const NAME = /^[A-Za-z0-9](?:[A-Za-z0-9_-]{1,12})[A-Za-z0-9]$/;
const SAID: Record<string, string> = {
  'auth/invalid-email': 'That is not an email address.', 'auth/missing-email': 'Fill in your email address.', 'auth/missing-password': 'Fill in your password.', 'auth/email-already-in-use': 'There is already an account with this email address. Log in instead.',
  'auth/weak-password': 'Choose a password of at least 6 characters.', 'auth/password-does-not-meet-requirements': 'Choose a longer password.', 'auth/invalid-credential': 'The email address or the password is wrong.', 'auth/invalid-login-credentials': 'The email address or the password is wrong.', 'auth/wrong-password': 'The email address or the password is wrong.', 'auth/user-not-found': 'The email address or the password is wrong.',
  'auth/too-many-requests': 'Too many tries. Wait a few minutes.', 'auth/popup-blocked': 'Your browser blocked the Google window. Allow pop-ups for this page.', 'auth/popup-closed-by-user': '', 'auth/cancelled-popup-request': '',
  'auth/network-request-failed': 'No connection. Accounts do not work inside Claude: open the game on its own web page.', 'auth/unauthorized-domain': 'Google login only works on fighter.thedodclan.com.', 'auth/requires-recent-login': 'Log out, log in again, and then delete the account.', taken: 'That name is taken.', noladder: 'The ladder cannot be reached right now, so nothing was deleted. Try again later.', name: 'Use 3 to 14 letters, digits, - or _.', 'permission-denied': 'The server refused this. Try again later.', unavailable: 'No connection to the server.',
};

/** Who is playing. Without an account everything is kept in this browser and goes along when somebody makes one. */
export class Account {
  /** out: nobody; mail: the address is not confirmed yet; name: no player name yet; in: all set. */
  state: 'wait' | 'out' | 'mail' | 'name' | 'in' = 'wait'; busy = false; trouble = ''; said = ''; name = ''; since = 0;
  private auth: Auth | null = null; private db!: Firestore; private user: User | null = null; private total = blank(); private fresh = blank(); private sending: Promise<void> | null = null;
  constructor(private changed: () => void) { try { this.fresh = tidy(JSON.parse(localStorage.getItem(KEEP) ?? 'null')); } catch { /* starts empty */ } }
  /** May use the testing room. */
  get admin() { return this.state === 'in' && ADMINS.includes(this.user?.uid ?? ''); }
  get email() { return this.user?.email ?? ''; }
  get stats(): Stats { return merge(this.total, this.fresh); }
  open() {
    if (this.auth) return;
    try {
      const app = initializeApp(CONFIG); this.auth = initializeAuth(app, { persistence: [indexedDBLocalPersistence, browserLocalPersistence] }); this.db = getFirestore(app);
      if (import.meta.env.DEV && new URLSearchParams(location.search).has('emu')) { connectAuthEmulator(this.auth, 'http://127.0.0.1:9099', { disableWarnings: true }); connectFirestoreEmulator(this.db, '127.0.0.1', 8088); }
      onAuthStateChanged(this.auth, u => void this.arrive(u));
    } catch { this.auth = null; this.state = 'out'; this.changed(); }
  }
  private async arrive(u: User | null) {
    this.user = u; if (!u) { this.state = 'out'; this.name = ''; this.total = blank(); this.changed(); return; }
    if (!u.emailVerified && u.providerData.some(p => p.providerId === 'password')) { this.state = 'mail'; this.changed(); return; }
    try {
      const d = await getDoc(doc(this.db, 'users', u.uid)); if (this.user !== u) return;
      if (!d.exists()) this.state = 'name'; else { const v = d.data(); this.name = String(v.name); this.since = v.made?.toMillis?.() ?? 0; this.total = tidy(v.stats); this.state = 'in'; void this.save(); }
    } catch (e) { this.state = 'out'; this.trouble = this.words(e); }
    this.changed();
  }
  private words(e: unknown) { const c = (e as { code?: string }).code ?? (e as Error).message; return SAID[c] ?? 'That did not work. Try again.'; }
  private async run(what: () => Promise<unknown>, said = '') {
    if (this.busy) return; this.busy = true; this.trouble = this.said = ''; this.changed();
    try { this.open(); if (!this.auth) throw new Error('unavailable'); await what(); this.said = said; } catch (e) { this.trouble = this.words(e); }
    this.busy = false; this.changed();
  }
  login(mail: string, word: string) { return this.run(() => signInWithEmailAndPassword(this.auth!, mail.trim(), word)); }
  join(mail: string, word: string) { return this.run(async () => { const c = await createUserWithEmailAndPassword(this.auth!, mail.trim(), word); await sendEmailVerification(c.user); }); }
  google() { return this.run(() => signInWithPopup(this.auth!, new GoogleAuthProvider(), browserPopupRedirectResolver)); }
  forgot(mail: string) { return this.run(() => sendPasswordResetEmail(this.auth!, mail.trim()), 'If there is an account with this address, a mail to choose a new password is on its way.'); }
  again() { return this.run(() => sendEmailVerification(this.user!), 'Sent. Look in your spam folder too.'); }
  /** The link in the mail has been opened. */
  confirmed() { return this.run(async () => { const u = this.user!; await u.reload(); if (!u.emailVerified) { this.trouble = ''; this.said = 'Not confirmed yet. Open the link in the mail first.'; throw Object.assign(new Error(), { code: 'auth/popup-closed-by-user' }); } await u.getIdToken(true); await this.arrive(u); }); }
  async leave() { await this.save(); return this.run(() => signOut(this.auth!)); }
  /** Proves to the referee who is playing. */
  async token() { if (this.state !== 'in' || !this.user) throw new Error('login'); return this.user.getIdToken(); }
  /** Takes a name nobody else has. The name and the profile are written together or not at all. */
  call(name: string) {
    return this.run(async () => {
      name = name.trim(); if (!NAME.test(name)) throw new Error('name'); const u = this.user!, mine = doc(this.db, 'users', u.uid), key = doc(this.db, 'names', name.toLowerCase());
      await runTransaction(this.db, async t => {
        const held = await t.get(key), old = await t.get(mine); if (held.exists() && held.data().uid !== u.uid) throw new Error('taken');
        const was = old.exists() ? String(old.data().name).toLowerCase() : ''; if (was && was !== name.toLowerCase()) t.delete(doc(this.db, 'names', was));
        if (!held.exists()) t.set(key, { uid: u.uid }); if (old.exists()) t.update(mine, { name }); else t.set(mine, { name, made: serverTimestamp(), stats: blank() });
      });
      if (this.name) await fetch(`${LADDER}/me`, { method: 'PUT', headers: { authorization: `Bearer ${await u.getIdToken()}` } }).catch(() => {}); // the ladder shows the new name too, at the latest in the next ranked match
      await this.arrive(u);
    });
  }
  erase() {
    return this.run(async () => {
      const u = this.user!; if (Date.now() - Date.parse(u.metadata.lastSignInTime ?? '') > 240000) throw Object.assign(new Error(), { code: 'auth/requires-recent-login' }); // or the profile would go and the login stay
      { const r = await fetch(`${LADDER}/me`, { method: 'DELETE', headers: { authorization: `Bearer ${await u.getIdToken()}` } }).catch(() => null); if (r?.status !== 200 && r?.status !== 404) throw new Error('noladder'); } // out of the ladder too
      await runTransaction(this.db, async t => { const mine = doc(this.db, 'users', u.uid), old = await t.get(mine); if (old.exists()) { t.delete(doc(this.db, 'names', String(old.data().name).toLowerCase())); t.delete(mine); } });
      await deleteUser(u);
    });
  }
  /** A fight is over. */
  add(s: Stats) { this.fresh = merge(this.fresh, s); this.store(); void this.save(); }
  private store() { try { localStorage.setItem(KEEP, JSON.stringify(this.fresh)); } catch { /* only until the page closes */ } }
  /** Adds what is new to the profile; without a connection it stays here for the next time. */
  save(): Promise<void> {
    if (this.sending) return this.sending; if (this.state !== 'in' || !this.user || !this.fresh.secs) return Promise.resolve();
    const sent = this.fresh, mine = doc(this.db, 'users', this.user.uid), u = this.user; this.fresh = blank(); this.total = merge(this.total, sent);
    return this.sending = runTransaction(this.db, async t => { const d = await t.get(mine), all = merge(tidy(d.data()?.stats), sent); t.update(mine, { stats: all }); return all; })
      .then(all => { if (this.user === u) this.total = all; this.store(); }, () => { this.fresh = merge(sent, this.fresh); if (this.user === u) this.total = blank(); return getDoc(mine).then(d => { if (this.user === u) this.total = tidy(d.data()?.stats); }, () => {}); })
      .finally(() => { this.sending = null; });
  }
}
