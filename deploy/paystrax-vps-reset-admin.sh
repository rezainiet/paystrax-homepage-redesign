set -euo pipefail
cd /opt/paystrax/app
runuser -u paystrax -- env CIRCUSPAY_DB_PATH=/opt/paystrax/data/operations.sqlite NODE_ENV=production node --input-type=module <<'JS'
import { randomBytes, scryptSync, createHash } from "node:crypto";
import { atomic, audit } from "./src/lib/admin/database.mjs";

const email = "admin@paystrax.live";
const password = randomBytes(24).toString("base64url");
const salt = randomBytes(16).toString("hex");
const hash = scryptSync(password, salt, 64, { N:65536, r:8, p:1, maxmem:128*1024*1024 }).toString("hex");
atomic(db => {
  const account = db.prepare("SELECT role FROM admins WHERE email=?").get(email);
  if (account?.role !== "publisher") throw new Error("Expected publisher account missing; no reset applied.");
  const changed = db.prepare("UPDATE admins SET salt=?,hash=? WHERE email=?").run(salt,hash,email);
  if (changed.changes !== 1) throw new Error("Exactly one account must be updated.");
  db.prepare("DELETE FROM sessions WHERE email=?").run(email);
  const loginBucket = "login:account:" + createHash("sha256").update(email).digest("hex");
  db.prepare("DELETE FROM throttle WHERE bucket=?").run(loginBucket);
  audit(email,"Admin password reset through authorized VPS maintenance; existing sessions revoked");
});
console.log("ADMIN_PASSWORD_LOCAL_ONLY=" + password);
const base = "http://127.0.0.1:3010";
const origin = "https://pay-strax.com";
const login = await fetch(base + "/api/admin/login",{
  method:"POST",
  headers:{ Origin:origin, "Content-Type":"application/json" },
  body:JSON.stringify({ email,password }),
});
console.log("Admin sign-in HTTP status:",login.status);
if (login.status !== 200) throw new Error("New login could not be confirmed.");
const cookie = login.headers.get("set-cookie")?.split(";")[0];
if (!cookie) throw new Error("Missing Admin session cookie.");
try {
  const queue = await fetch(base + "/api/admin/applications",{headers:{Cookie:cookie}});
  console.log("Authenticated application queue HTTP status:",queue.status);
  if (queue.status !== 200) throw new Error("Application queue could not be confirmed.");
} finally {
  const logout = await fetch(base + "/api/admin/logout", {method:"POST",headers:{Origin:origin,Cookie:cookie}});
  if (!logout.ok) throw new Error("Verification session logout failed.");
}
JS
