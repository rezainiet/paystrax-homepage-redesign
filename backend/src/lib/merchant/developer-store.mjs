import { createHash, randomBytes, randomUUID } from "node:crypto";
import { atomic } from "../admin/database.mjs";
import { merchantDatabase } from "./store.mjs";

function credentialsDb() {
  const db = merchantDatabase();
  db.exec(`CREATE TABLE IF NOT EXISTS merchant_sandbox_credentials(
    id TEXT PRIMARY KEY,
    merchant TEXT NOT NULL REFERENCES merchant_users(id) ON DELETE CASCADE,
    kind TEXT NOT NULL CHECK(kind IN ('api','webhook')),
    label TEXT NOT NULL,
    endpoint TEXT,
    suffix TEXT NOT NULL,
    digest TEXT NOT NULL UNIQUE,
    created TEXT NOT NULL,
    UNIQUE(merchant, kind, label)
  );`);
  return db;
}

export function listSandboxCredentials(merchant) {
  return credentialsDb().prepare(
    "SELECT id, kind, label, endpoint, suffix, created FROM merchant_sandbox_credentials WHERE merchant=? ORDER BY created DESC"
  ).all(merchant).map(row => ({ ...row }));
}

export function generateSandboxCredential(merchant, kind, label, endpoint) {
  credentialsDb();
  return atomic(db => {
    if (db.prepare("SELECT count(*) AS total FROM merchant_sandbox_credentials WHERE merchant=? AND kind=?").get(merchant, kind).total >= 20) return { status: "limit" };
    if (db.prepare("SELECT id FROM merchant_sandbox_credentials WHERE merchant=? AND kind=? AND label=?").get(merchant, kind, label)) return { status: "duplicate" };
    const id = randomUUID();
    const secret = (kind === "api" ? "cp_test_" : "whsec_test_") + randomBytes(32).toString("base64url");
    db.prepare("INSERT INTO merchant_sandbox_credentials VALUES(?,?,?,?,?,?,?,?)").run(
      id, merchant, kind, label, endpoint, secret.slice(-6), createHash("sha256").update(secret).digest("hex"), new Date().toISOString()
    );
    return { status: "created", id, secret };
  });
}

export function revokeSandboxCredential(merchant, id) {
  return credentialsDb().prepare("DELETE FROM merchant_sandbox_credentials WHERE merchant=? AND id=?").run(merchant, id).changes === 1;
}
