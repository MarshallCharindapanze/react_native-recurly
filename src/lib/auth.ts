/**
 * Local, on-device auth service.
 *
 * There is no backend yet, so accounts and sessions live in SecureStore
 * (localStorage on web). Every screen goes through these functions, so swapping
 * this file for real API calls later won't touch the UI.
 *
 * Passwords are salted + SHA-256 hashed. That's fine for a local prototype but
 * NOT a substitute for server-side auth with a slow hash (bcrypt/argon2).
 */
import * as Crypto from "expo-crypto";

import { getItem, removeItem, setItem } from "./storage";

const SESSION_KEY = "recurly.session";
const USER_KEY_PREFIX = "recurly.user.";
const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 days

export type User = {
  id: string;
  name: string;
  email: string;
};

type StoredUser = User & {
  salt: string;
  passwordHash: string;
  createdAt: string;
};

export type Session = {
  token: string;
  user: User;
  createdAt: number;
  expiresAt: number;
};

export class AuthError extends Error {}

const normalizeEmail = (email: string) => email.trim().toLowerCase();

const toHex = (bytes: Uint8Array) =>
  Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");

const sha256 = (value: string) =>
  Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, value);

// SecureStore keys may only contain alphanumerics, ".", "-" and "_",
// so the email is hashed into the key.
async function userKey(email: string) {
  return USER_KEY_PREFIX + (await sha256(normalizeEmail(email)));
}

async function hashPassword(password: string, salt: string) {
  return sha256(`${salt}:${password}`);
}

function createSession(user: User): Session {
  const now = Date.now();
  return {
    token: toHex(Crypto.getRandomBytes(32)),
    user,
    createdAt: now,
    expiresAt: now + SESSION_TTL_MS,
  };
}

export function isSessionValid(session: Session | null): session is Session {
  return !!session && session.expiresAt > Date.now();
}

export async function signUp(name: string, email: string, password: string): Promise<Session> {
  const trimmedName = name.trim();
  const normalized = normalizeEmail(email);

  if (!trimmedName) throw new AuthError("Please enter your name.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) {
    throw new AuthError("Please enter a valid email address.");
  }
  if (password.length < 8) throw new AuthError("Password must be at least 8 characters.");

  const key = await userKey(normalized);
  if (await getItem(key)) throw new AuthError("An account with this email already exists.");

  const salt = toHex(Crypto.getRandomBytes(16));
  const stored: StoredUser = {
    id: Crypto.randomUUID(),
    name: trimmedName,
    email: normalized,
    salt,
    passwordHash: await hashPassword(password, salt),
    createdAt: new Date().toISOString(),
  };
  await setItem(key, JSON.stringify(stored));

  return startSession({ id: stored.id, name: stored.name, email: stored.email });
}

export async function signIn(email: string, password: string): Promise<Session> {
  const raw = await getItem(await userKey(email));
  // Same message for unknown email and wrong password, so accounts can't be probed.
  const invalid = new AuthError("Incorrect email or password.");
  if (!raw) throw invalid;

  const stored = JSON.parse(raw) as StoredUser;
  if ((await hashPassword(password, stored.salt)) !== stored.passwordHash) throw invalid;

  return startSession({ id: stored.id, name: stored.name, email: stored.email });
}

async function startSession(user: User): Promise<Session> {
  const session = createSession(user);
  await setItem(SESSION_KEY, JSON.stringify(session));
  return session;
}

/** Restores the saved session, discarding it if it is expired or corrupt. */
export async function loadSession(): Promise<Session | null> {
  const raw = await getItem(SESSION_KEY);
  if (!raw) return null;
  try {
    const session = JSON.parse(raw) as Session;
    if (isSessionValid(session)) return session;
  } catch {
    // fall through and clear it
  }
  await removeItem(SESSION_KEY);
  return null;
}

export async function signOut(): Promise<void> {
  await removeItem(SESSION_KEY);
}
