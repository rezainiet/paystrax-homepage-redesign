import { merchantDatabase } from "./store.mjs";

// The tour belongs to the merchant identity, independently of welcome delivery or session expiry.
function tourDatabase() {
  const db = merchantDatabase();
  db.exec(`CREATE TABLE IF NOT EXISTS merchant_tour (
    merchant TEXT PRIMARY KEY REFERENCES merchant_users(id) ON DELETE CASCADE,
    outcome TEXT NOT NULL CHECK(outcome IN ('skipped','completed'))
  )`);
  return db;
}

export function tourState(merchantId: string) {
  const row = tourDatabase().prepare(`SELECT u.email_verified_at, t.outcome
    FROM merchant_users u LEFT JOIN merchant_tour t ON t.merchant=u.id WHERE u.id=?`).get(merchantId);
  return { verified: Boolean(row?.email_verified_at), finished: Boolean(row?.outcome) };
}

export function finishTour(merchantId: string, outcome: "skipped" | "completed") {
  // Completion takes precedence when two tabs finish a tour in a different order.
  tourDatabase().prepare(`INSERT INTO merchant_tour(merchant,outcome)
    SELECT id,? FROM merchant_users WHERE id=? AND email_verified_at IS NOT NULL
    ON CONFLICT(merchant) DO UPDATE SET outcome='completed' WHERE excluded.outcome='completed'`).run(outcome, merchantId);
}
