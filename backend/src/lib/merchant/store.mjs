import { randomBytes, randomInt, randomUUID, createHash, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { database, atomic, audit } from '../admin/database.mjs';

const derive = promisify(scrypt);
const digest = token => createHash('sha256').update(token).digest('hex');
const otpDigest = (salt, merchantId, code) =>
  createHash('sha256').update(`${salt}:email_otp:${merchantId}:${code}`).digest('hex');
const resetDigest = token =>
  createHash('sha256').update(`password_reset:${token}`).digest('hex');
const hashPassword = (secret, salt) =>
  derive(secret, salt, 64, { N: 65536, r: 8, p: 1, maxmem: 128 * 1024 * 1024 });

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const OTP_TTL_MS = 10 * 60 * 1000;
const RESET_TTL_MS = 30 * 60 * 1000;
const OTP_MAX_ATTEMPTS = 5;
const SESSION_TTL_MS = 8 * 60 * 60 * 1000;

function issueSession(db, merchantId, now = Date.now()) {
  const token = randomBytes(32).toString('hex');
  db.prepare('DELETE FROM merchant_sessions WHERE expires<=?').run(now);
  db.prepare('INSERT INTO merchant_sessions VALUES(?,?,?)').run(digest(token), merchantId, now + SESSION_TTL_MS);
  return token;
}

let initialized;
export function merchantDatabase() {
  const db = database();
  if (db !== initialized) {
    db.exec(`CREATE TABLE IF NOT EXISTS merchant_users(id TEXT PRIMARY KEY, email TEXT UNIQUE NOT NULL, company TEXT NOT NULL, salt TEXT NOT NULL, hash TEXT NOT NULL, email_verified_at TEXT, api_key_creation_enabled INTEGER NOT NULL DEFAULT 0);
      CREATE TABLE IF NOT EXISTS merchant_sessions(token TEXT PRIMARY KEY, merchant TEXT NOT NULL REFERENCES merchant_users(id), expires INTEGER NOT NULL);
      CREATE INDEX IF NOT EXISTS merchant_session_owner ON merchant_sessions(merchant);
      CREATE TABLE IF NOT EXISTS merchant_tickets(id TEXT PRIMARY KEY, merchant TEXT NOT NULL REFERENCES merchant_users(id), subject TEXT NOT NULL, created TEXT NOT NULL);
      CREATE INDEX IF NOT EXISTS merchant_ticket_owner ON merchant_tickets(merchant,created);
      CREATE TABLE IF NOT EXISTS merchant_messages(id INTEGER PRIMARY KEY, ticket TEXT NOT NULL REFERENCES merchant_tickets(id), author TEXT NOT NULL, body TEXT NOT NULL, created TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS merchant_auth_tokens(
        id TEXT PRIMARY KEY,
        merchant TEXT NOT NULL REFERENCES merchant_users(id) ON DELETE CASCADE,
        purpose TEXT NOT NULL CHECK(purpose IN ('email_otp','password_reset')),
        salt TEXT NOT NULL,
        digest TEXT NOT NULL,
        expires INTEGER NOT NULL,
        attempts INTEGER NOT NULL DEFAULT 0,
        max_attempts INTEGER NOT NULL DEFAULT 5,
        created INTEGER NOT NULL,
        consumed INTEGER
      );
      CREATE INDEX IF NOT EXISTS merchant_auth_tokens_lookup ON merchant_auth_tokens(merchant, purpose, consumed);
      CREATE INDEX IF NOT EXISTS merchant_auth_tokens_digest ON merchant_auth_tokens(purpose, digest);
      CREATE INDEX IF NOT EXISTS merchant_auth_tokens_exp ON merchant_auth_tokens(expires);`);

    // Migrate existing merchant_users tables without breaking pre-existing CLI accounts
    const cols = db.prepare('PRAGMA table_info(merchant_users)').all();
    if (!cols.some(col => col.name === 'email_verified_at')) {
      db.exec(`ALTER TABLE merchant_users ADD COLUMN email_verified_at TEXT;
        UPDATE merchant_users SET email_verified_at = datetime('now') WHERE email_verified_at IS NULL;`);
    }
    if (!cols.some(col => col.name === 'api_key_creation_enabled')) {
      db.exec(`ALTER TABLE merchant_users ADD COLUMN api_key_creation_enabled INTEGER NOT NULL DEFAULT 0;`);
    }
    if (!cols.some(col => col.name === 'business_verified_at')) {
      db.exec(`ALTER TABLE merchant_users ADD COLUMN business_verified_at TEXT;`);
    }
    initialized = db;
  }
  return db;
}

export async function provision(email, company, password) {
  email = email.trim().toLowerCase();
  if (!EMAIL_RE.test(email) || email.length > 254 || password.length < 14 || password.length > 256 || !company.trim() || company.length > 120) {
    throw Error('Check the address, business name and password length (14–256).');
  }
  const salt = randomBytes(16).toString('hex');
  const hash = (await hashPassword(password, salt)).toString('hex');
  const verifiedAt = new Date().toISOString();
  merchantDatabase();
  atomic(db => {
    db.prepare(
      'INSERT INTO merchant_users(id,email,company,salt,hash,email_verified_at) VALUES(?,?,?,?,?,?) ON CONFLICT(email) DO UPDATE SET company=excluded.company,salt=excluded.salt,hash=excluded.hash,email_verified_at=COALESCE(merchant_users.email_verified_at, excluded.email_verified_at)'
    ).run(randomUUID(), email, company.trim(), salt, hash, verifiedAt);
    db.prepare('DELETE FROM merchant_sessions WHERE merchant=(SELECT id FROM merchant_users WHERE email=?)').run(email);
    audit('local operator', 'Provisioned merchant account ' + email);
  });
}

export async function authenticateWithStatus(email, password) {
  const db = merchantDatabase();
  const user = db.prepare('SELECT id,salt,hash FROM merchant_users WHERE email=?').get(email.trim().toLowerCase());
  const actual = await hashPassword(password, user?.salt ?? 'a7367ea0cc1beaef95e8ab4ce082b944');
  const expected = Buffer.from(user?.hash ?? '00'.repeat(64), 'hex');
  if (!timingSafeEqual(actual, expected) || !user) {
    return { ok: false, reason: 'invalid' };
  }
  const issued = atomic(tx => {
    const current = tx.prepare('SELECT hash FROM merchant_users WHERE id=?').get(user.id);
    if (current?.hash !== user.hash) return null;
    const token = issueSession(tx, user.id);
    audit(user.id, 'Merchant sign-in');
    return token;
  });
  return issued ? { ok: true, token: issued } : { ok: false, reason: 'invalid' };
}

export async function authenticate(email, password) {
  const result = await authenticateWithStatus(email, password);
  return result.ok ? result.token : null;
}

export async function preparePasswordHash(password) {
  if (typeof password !== 'string' || password.length < 14 || password.length > 256) {
    throw Error('Password must be between 14 and 256 characters.');
  }
  const salt = randomBytes(16).toString('hex');
  const hash = (await hashPassword(password, salt)).toString('hex');
  return { salt, hash };
}

export function createMerchantAccountTx(db, { email, company, salt, hash }) {
  const normalizedEmail = email.trim().toLowerCase();
  const normalizedCompany = company.trim().slice(0, 120);
  if (!EMAIL_RE.test(normalizedEmail) || normalizedEmail.length > 254 || !normalizedCompany) {
    throw Error('Enter a valid work email and business name.');
  }
  const existing = db.prepare('SELECT 1 FROM merchant_users WHERE email = ?').get(normalizedEmail);
  if (existing) return { status: 'existing' };

  const now = Date.now();
  const code = String(randomInt(0, 1_000_000)).padStart(6, '0');
  const tokenSalt = randomBytes(16).toString('hex');
  db.prepare('DELETE FROM merchant_auth_tokens WHERE expires<=?').run(now);
  const userId = randomUUID();
  const inserted = db.prepare(
    'INSERT INTO merchant_users(id,email,company,salt,hash,email_verified_at,api_key_creation_enabled,business_verified_at) VALUES(?,?,?,?,?,NULL,0,NULL) ON CONFLICT(email) DO NOTHING'
  ).run(userId, normalizedEmail, normalizedCompany, salt, hash);
  if (inserted.changes !== 1) return { status: 'existing' };

  db.prepare(
    'INSERT INTO merchant_auth_tokens(id,merchant,purpose,salt,digest,expires,attempts,max_attempts,created,consumed) VALUES(?,?,?,?,?,?,0,?,?,NULL)'
  ).run(randomUUID(), userId, 'email_otp', tokenSalt, otpDigest(tokenSalt, userId, code), now + OTP_TTL_MS, OTP_MAX_ATTEMPTS, now);
  audit(userId, 'Merchant registration verification code issued');
  return {
    status: 'issued',
    userId,
    email: normalizedEmail,
    company: normalizedCompany,
    code,
    expiresMinutes: Math.round(OTP_TTL_MS / 60000),
    sessionToken: issueSession(db, userId, now),
  };
}

export async function verifyAndIssueSessionForRetry(email, password) {
  return authenticateWithStatus(email, password);
}

export async function registerMerchant(email, company, password) {
  const normalizedEmail = email.trim().toLowerCase();
  const normalizedCompany = company.trim();
  if (!EMAIL_RE.test(normalizedEmail) || normalizedEmail.length > 254 || !normalizedCompany || normalizedCompany.length > 120 || password.length < 14 || password.length > 256) {
    throw Error('Enter a valid work email, business name (1–120 chars), and password (14–256 chars).');
  }
  // Always perform scrypt derivation before checking DB to minimize timing differences
  const salt = randomBytes(16).toString('hex');
  const hash = (await hashPassword(password, salt)).toString('hex');
  const code = String(randomInt(0, 1_000_000)).padStart(6, '0');
  const tokenSalt = randomBytes(16).toString('hex');

  merchantDatabase();
  return atomic(db => {
    const existing = db.prepare('SELECT 1 FROM merchant_users WHERE email = ?').get(normalizedEmail);
    if (existing) return { status: 'existing' };
    const approval = db.prepare(`
      SELECT 1 FROM applications
      WHERE status = 'Approved'
        AND lower(trim(json_extract(payload, '$.email'))) = ?
      LIMIT 1
    `).get(normalizedEmail);
    if (!approval) return { status: 'approval-required' };

    const now = Date.now();
    db.prepare('DELETE FROM merchant_auth_tokens WHERE expires<=?').run(now);
    const userId = randomUUID();
    const inserted = db.prepare(
      'INSERT INTO merchant_users(id,email,company,salt,hash,email_verified_at) VALUES(?,?,?,?,?,NULL) ON CONFLICT(email) DO NOTHING'
    ).run(userId, normalizedEmail, normalizedCompany, salt, hash);
    if (inserted.changes !== 1) return { status: 'existing' };

    db.prepare(
      'INSERT INTO merchant_auth_tokens(id,merchant,purpose,salt,digest,expires,attempts,max_attempts,created,consumed) VALUES(?,?,?,?,?,?,0,?,?,NULL)'
    ).run(randomUUID(), userId, 'email_otp', tokenSalt, otpDigest(tokenSalt, userId, code), now + OTP_TTL_MS, OTP_MAX_ATTEMPTS, now);
    audit(userId, 'Merchant registration verification code issued');
    return {
      status: 'issued',
      userId,
      email: normalizedEmail,
      company: normalizedCompany,
      code,
      expiresMinutes: Math.round(OTP_TTL_MS / 60000),
      sessionToken: issueSession(db, userId, now),
    };
  });
}

export function resendVerificationOtp(email, cooldownMs = 60_000) {
  const normalizedEmail = email.trim().toLowerCase();
  if (!EMAIL_RE.test(normalizedEmail) || normalizedEmail.length > 254) {
    return { status: 'noop' };
  }
  const code = String(randomInt(0, 1_000_000)).padStart(6, '0');
  const tokenSalt = randomBytes(16).toString('hex');

  merchantDatabase();
  return atomic(db => {
    const now = Date.now();
    db.prepare('DELETE FROM merchant_auth_tokens WHERE expires<=?').run(now);
    const user = db.prepare('SELECT id,company,email_verified_at FROM merchant_users WHERE email=?').get(normalizedEmail);
    if (!user || user.email_verified_at) {
      return { status: 'noop' };
    }
    const userId = String(user.id);
    const latest = db
      .prepare("SELECT created FROM merchant_auth_tokens WHERE merchant=? AND purpose='email_otp' ORDER BY created DESC LIMIT 1")
      .get(userId);
    if (latest && now - Number(latest.created) < cooldownMs) {
      return {
        status: 'cooldown',
        retryAfterSeconds: Math.max(1, Math.ceil((Number(latest.created) + cooldownMs - now) / 1000)),
      };
    }
    db.prepare("UPDATE merchant_auth_tokens SET consumed=? WHERE merchant=? AND purpose='email_otp' AND consumed IS NULL").run(now, userId);
    db.prepare(
      'INSERT INTO merchant_auth_tokens(id,merchant,purpose,salt,digest,expires,attempts,max_attempts,created,consumed) VALUES(?,?,?,?,?,?,0,?,?,NULL)'
    ).run(randomUUID(), userId, 'email_otp', tokenSalt, otpDigest(tokenSalt, userId, code), now + OTP_TTL_MS, OTP_MAX_ATTEMPTS, now);
    audit(userId, 'Reissued merchant email verification code');
    return {
      status: 'issued',
      userId,
      email: normalizedEmail,
      company: String(user.company),
      code,
      expiresMinutes: Math.round(OTP_TTL_MS / 60000),
    };
  });
}

export function verifyEmailOtp(email, code) {
  const normalizedEmail = email.trim().toLowerCase();
  const cleanCode = String(code || '').replace(/\s+/g, '');
  if (!EMAIL_RE.test(normalizedEmail) || !/^\d{6}$/.test(cleanCode)) {
    return { ok: false, reason: 'invalid' };
  }

  merchantDatabase();
  return atomic(db => {
    const now = Date.now();
    const user = db.prepare('SELECT id,company,email_verified_at FROM merchant_users WHERE email=?').get(normalizedEmail);
    if (!user || user.email_verified_at) {
      return { ok: false, reason: 'invalid' };
    }
    const userId = String(user.id);
    const tokenRow = db
      .prepare("SELECT id,salt,digest,expires,attempts,max_attempts FROM merchant_auth_tokens WHERE merchant=? AND purpose='email_otp' AND consumed IS NULL ORDER BY created DESC LIMIT 1")
      .get(userId);
    if (!tokenRow) {
      return { ok: false, reason: 'invalid' };
    }
    if (Number(tokenRow.expires) <= now) {
      db.prepare('UPDATE merchant_auth_tokens SET consumed=? WHERE id=?').run(now, tokenRow.id);
      return { ok: false, reason: 'expired' };
    }
    if (Number(tokenRow.attempts) >= Number(tokenRow.max_attempts)) {
      db.prepare('UPDATE merchant_auth_tokens SET consumed=? WHERE id=?').run(now, tokenRow.id);
      return { ok: false, reason: 'locked' };
    }

    const candidateDigest = Buffer.from(otpDigest(String(tokenRow.salt), userId, cleanCode), 'hex');
    const storedDigest = Buffer.from(String(tokenRow.digest), 'hex');
    const matched = candidateDigest.length === storedDigest.length && timingSafeEqual(candidateDigest, storedDigest);

    if (!matched) {
      const nextAttempts = Number(tokenRow.attempts) + 1;
      const locked = nextAttempts >= Number(tokenRow.max_attempts);
      db.prepare('UPDATE merchant_auth_tokens SET attempts=?, consumed=CASE WHEN ? THEN ? ELSE consumed END WHERE id=?').run(
        nextAttempts,
        locked ? 1 : 0,
        now,
        tokenRow.id
      );
      return { ok: false, reason: locked ? 'locked' : 'invalid' };
    }

    const updated = db.prepare('UPDATE merchant_auth_tokens SET consumed=? WHERE id=? AND consumed IS NULL').run(now, tokenRow.id);
    if (updated.changes !== 1) {
      return { ok: false, reason: 'invalid' };
    }
    const verifiedAt = new Date().toISOString();
    db.prepare('UPDATE merchant_users SET email_verified_at=? WHERE id=?').run(verifiedAt, userId);
    audit(userId, 'Verified merchant email address');
    return { ok: true, userId, email: normalizedEmail, company: String(user.company) };
  });
}

export function requestPasswordReset(email, cooldownMs = 60_000) {
  const normalizedEmail = email.trim().toLowerCase();
  if (!EMAIL_RE.test(normalizedEmail) || normalizedEmail.length > 254) {
    return { status: 'noop' };
  }
  const token = randomBytes(32).toString('hex');

  merchantDatabase();
  return atomic(db => {
    const now = Date.now();
    db.prepare('DELETE FROM merchant_auth_tokens WHERE expires<=?').run(now);
    const user = db.prepare('SELECT id,company FROM merchant_users WHERE email=?').get(normalizedEmail);
    if (!user) {
      return { status: 'noop' };
    }
    const userId = String(user.id);
    const latest = db
      .prepare("SELECT created FROM merchant_auth_tokens WHERE merchant=? AND purpose='password_reset' ORDER BY created DESC LIMIT 1")
      .get(userId);
    if (latest && now - Number(latest.created) < cooldownMs) {
      return { status: 'cooldown' };
    }
    db.prepare("UPDATE merchant_auth_tokens SET consumed=? WHERE merchant=? AND purpose='password_reset' AND consumed IS NULL").run(now, userId);
    db.prepare(
      "INSERT INTO merchant_auth_tokens(id,merchant,purpose,salt,digest,expires,attempts,max_attempts,created,consumed) VALUES(?,?,'password_reset','',?,?,0,1,?,NULL)"
    ).run(randomUUID(), userId, resetDigest(token), now + RESET_TTL_MS, now);
    audit(userId, 'Issued password reset link');
    return {
      status: 'issued',
      userId,
      email: normalizedEmail,
      company: String(user.company),
      token,
      expiresMinutes: Math.round(RESET_TTL_MS / 60000),
    };
  });
}

export async function resetPasswordWithToken(token, newPassword) {
  if (typeof token !== 'string' || !/^[a-f0-9]{64}$/.test(token)) {
    return { ok: false, reason: 'invalid' };
  }
  if (typeof newPassword !== 'string' || newPassword.length < 14 || newPassword.length > 256) {
    throw Error('Password must be between 14 and 256 characters.');
  }

  const salt = randomBytes(16).toString('hex');
  const hash = (await hashPassword(newPassword, salt)).toString('hex');
  const candidateDigestHex = resetDigest(token);

  merchantDatabase();
  return atomic(db => {
    const now = Date.now();
    const row = db
      .prepare(
        "SELECT t.id,t.merchant,t.digest,t.expires,u.email,u.company FROM merchant_auth_tokens t JOIN merchant_users u ON u.id=t.merchant WHERE t.purpose='password_reset' AND t.digest=? AND t.consumed IS NULL"
      )
      .get(candidateDigestHex);
    if (!row) {
      return { ok: false, reason: 'invalid' };
    }
    const matched = timingSafeEqual(Buffer.from(String(row.digest), 'hex'), Buffer.from(candidateDigestHex, 'hex'));
    if (!matched || Number(row.expires) <= now) {
      db.prepare('UPDATE merchant_auth_tokens SET consumed=? WHERE id=?').run(now, row.id);
      return { ok: false, reason: 'expired' };
    }
    const consumed = db.prepare('UPDATE merchant_auth_tokens SET consumed=? WHERE id=? AND consumed IS NULL').run(now, row.id);
    if (consumed.changes !== 1) {
      return { ok: false, reason: 'invalid' };
    }

    const userId = String(row.merchant);
    const changedAt = new Date().toISOString();
    db.prepare("UPDATE merchant_auth_tokens SET consumed=? WHERE merchant=? AND purpose='password_reset' AND consumed IS NULL").run(now, userId);
    db.prepare('UPDATE merchant_users SET salt=?, hash=?, email_verified_at=COALESCE(email_verified_at, ?) WHERE id=?').run(
      salt,
      hash,
      changedAt,
      userId
    );
    const revoked = db.prepare('DELETE FROM merchant_sessions WHERE merchant=?').run(userId);
    audit(userId, `Password reset completed; revoked ${revoked.changes} session(s)`);
    return {
      ok: true,
      userId,
      email: String(row.email),
      company: String(row.company),
      revokedSessions: Number(revoked.changes),
      changedAt,
    };
  });
}

export async function changeMerchantPassword(merchantId, currentPassword, newPassword) {
  if (typeof newPassword !== 'string' || newPassword.length < 14 || newPassword.length > 256) {
    throw Error('New password must be between 14 and 256 characters.');
  }
  if (currentPassword === newPassword) {
    throw Error('Choose a new password that differs from your current password.');
  }
  const db = merchantDatabase();
  const user = db.prepare('SELECT id,email,company,salt,hash FROM merchant_users WHERE id=?').get(merchantId);
  const actual = await hashPassword(currentPassword, user?.salt ?? 'a7367ea0cc1beaef95e8ab4ce082b944');
  const expected = Buffer.from(user?.hash ?? '00'.repeat(64), 'hex');
  if (!timingSafeEqual(actual, expected) || !user) {
    return { ok: false, reason: 'invalid_current' };
  }

  const nextSalt = randomBytes(16).toString('hex');
  const nextHash = (await hashPassword(newPassword, nextSalt)).toString('hex');
  const rotatedToken = randomBytes(32).toString('hex');

  return atomic(tx => {
    const current = tx.prepare('SELECT hash FROM merchant_users WHERE id=?').get(merchantId);
    if (current?.hash !== user.hash) return { ok: false, reason: 'invalid_current' };
    const now = Date.now();
    const changedAt = new Date().toISOString();
    tx.prepare('UPDATE merchant_users SET salt=?, hash=? WHERE id=?').run(nextSalt, nextHash, merchantId);
    const revoked = tx.prepare('DELETE FROM merchant_sessions WHERE merchant=?').run(merchantId);
    tx.prepare("UPDATE merchant_auth_tokens SET consumed=? WHERE merchant=? AND purpose='password_reset' AND consumed IS NULL").run(
      now,
      merchantId
    );
    tx.prepare('INSERT INTO merchant_sessions VALUES(?,?,?)').run(digest(rotatedToken), merchantId, now + 8 * 3600000);
    audit(merchantId, `Password changed; rotated session and revoked ${revoked.changes} prior session(s)`);
    return {
      ok: true,
      email: String(user.email),
      company: String(user.company),
      newSessionToken: rotatedToken,
      revokedSessions: Number(revoked.changes),
      changedAt,
    };
  });
}

export function merchantSession(token) {
  if (!token || !/^[a-f0-9]{64}$/.test(token)) return null;
  const db = merchantDatabase();
  const row = db
    .prepare('SELECT u.id,u.email,u.company,u.email_verified_at AS emailVerifiedAt,u.business_verified_at AS businessVerifiedAt,u.api_key_creation_enabled AS apiKeyCreationEnabled FROM merchant_users u JOIN merchant_sessions s ON s.merchant=u.id WHERE s.token=? AND s.expires>?')
    .get(digest(token), Date.now());
  if (!row) return null;
  let appRow = null;
  try {
    appRow = db
      .prepare("SELECT reference, status FROM applications WHERE lower(trim(json_extract(payload, '$.email'))) = lower(?) ORDER BY at DESC LIMIT 1")
      .get(String(row.email));
  } catch {
    appRow = null;
  }
  return {
    id: String(row.id),
    email: String(row.email),
    company: String(row.company),
    emailVerifiedAt: row.emailVerifiedAt ? String(row.emailVerifiedAt) : null,
    businessVerifiedAt: row.businessVerifiedAt ? String(row.businessVerifiedAt) : null,
    apiKeyCreationEnabled: Number(row.apiKeyCreationEnabled) === 1,
    applicationStatus: appRow?.status ? String(appRow.status) : null,
    applicationReference: appRow?.reference ? String(appRow.reference) : null,
  };
}

export function listMerchantsForAdmin() {
  const db = merchantDatabase();
  return db
    .prepare('SELECT id, email, company, email_verified_at AS emailVerifiedAt, business_verified_at AS businessVerifiedAt, api_key_creation_enabled AS apiKeyCreationEnabled FROM merchant_users ORDER BY email ASC LIMIT 500')
    .all()
    .map(row => {
      let appRow = null;
      try {
        appRow = db
          .prepare("SELECT status FROM applications WHERE lower(trim(json_extract(payload, '$.email'))) = lower(?) ORDER BY at DESC LIMIT 1")
          .get(String(row.email));
      } catch {
        appRow = null;
      }
      return {
        id: String(row.id),
        email: String(row.email),
        company: String(row.company),
        emailVerifiedAt: row.emailVerifiedAt ? String(row.emailVerifiedAt) : null,
        businessVerifiedAt: row.businessVerifiedAt ? String(row.businessVerifiedAt) : null,
        apiKeyCreationEnabled: Number(row.apiKeyCreationEnabled) === 1,
        applicationStatus: appRow?.status ? String(appRow.status) : null,
      };
    });
}

export function setMerchantBusinessVerification(merchantId, verified, actorEmail) {
  merchantDatabase();
  return atomic(db => {
    const existing = db.prepare('SELECT id, email FROM merchant_users WHERE id=?').get(merchantId);
    if (!existing) return null;
    const verifiedAt = verified ? new Date().toISOString() : null;
    db.prepare('UPDATE merchant_users SET business_verified_at=? WHERE id=?').run(verifiedAt, merchantId);
    audit(actorEmail || 'admin', `${verified ? 'Verified' : 'Reset'} business verification for ${existing.email}`);
    return { id: String(existing.id), email: String(existing.email), businessVerifiedAt: verifiedAt };
  });
}

export function setMerchantApiKeyPermission(merchantId, enabled, actorEmail) {
  merchantDatabase();
  return atomic(db => {
    const existing = db.prepare('SELECT id, email FROM merchant_users WHERE id=?').get(merchantId);
    if (!existing) return null;
    db.prepare('UPDATE merchant_users SET api_key_creation_enabled=? WHERE id=?').run(enabled ? 1 : 0, merchantId);
    audit(actorEmail || 'admin', `${enabled ? 'Granted' : 'Revoked'} API key creation permission for ${existing.email}`);
    return { id: String(existing.id), email: String(existing.email), apiKeyCreationEnabled: Boolean(enabled) };
  });
}

export function signOut(token) {
  if (token) merchantDatabase().prepare('DELETE FROM merchant_sessions WHERE token=?').run(digest(token));
}

export function listTickets(merchant) {
  const db = merchantDatabase();
  return db
    .prepare('SELECT id,subject,created FROM merchant_tickets WHERE merchant=? ORDER BY created DESC LIMIT 50')
    .all(merchant)
    .map(ticket => ({
      ...ticket,
      messages: db.prepare('SELECT author,body,created FROM merchant_messages WHERE ticket=? ORDER BY id')
        .all(ticket.id)
        .map(message => ({ ...message })),
    }));
}

export function createTicket(merchant, subject, body) {
  if (!subject.trim() || subject.length > 120 || !body.trim() || body.length > 3000) {
    throw Error('A subject and message are required.');
  }
  merchantDatabase();
  return atomic(db => {
    const id = randomUUID(),
      now = new Date().toISOString();
    db.prepare('INSERT INTO merchant_tickets VALUES(?,?,?,?)').run(id, merchant, subject.trim(), now);
    db.prepare('INSERT INTO merchant_messages(ticket,author,body,created) VALUES(?,?,?,?)').run(id, 'Merchant', body.trim(), now);
    audit(merchant, 'Opened support request ' + id);
    return id;
  });
}
