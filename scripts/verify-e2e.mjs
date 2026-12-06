import fs from "node:fs";
import os from "node:os";
import net from "node:net";
import path from "node:path";
import crypto from "node:crypto";
import { spawn, spawnSync } from "node:child_process";
import { promisify } from "node:util";
import { pathToFileURL } from "node:url";
import { chromium } from "playwright";

const scrypt = promisify(crypto.scrypt);
const CLONE_ROOT = process.cwd();
const CLONE_OUT = path.resolve(CLONE_ROOT, "out");
const PLATFORM_DIR =
  process.env.PLATFORM_DIR || "C:\\Users\\masud\\OneDrive\\Desktop\\devs\\circuspay-platform";

function assert(cond, msg) {
  if (!cond) throw new Error(`ASSERTION FAILED: ${msg}`);
}

function getFreePort() {
  return new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.unref();
    srv.on("error", reject);
    srv.listen(0, "127.0.0.1", () => {
      const addr = srv.address();
      const port = typeof addr === "object" && addr ? addr.port : 0;
      srv.close(() => resolve(port));
    });
  });
}

async function waitForHttp(url, expectedStatuses, timeoutMs = 45000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (expectedStatuses.includes(res.status)) return res.status;
    } catch {
      // Service not ready yet
    }
    await new Promise((r) => setTimeout(r, 350));
  }
  throw new Error(`Timed out waiting for ${url} to become ready.`);
}

function killProcessTree(proc) {
  if (!proc || proc.exitCode !== null || !proc.pid) return;
  if (process.platform === "win32") {
    spawnSync("taskkill", ["/PID", String(proc.pid), "/T", "/F"], {
      stdio: "ignore",
      windowsHide: true,
    });
  } else {
    try {
      process.kill(-proc.pid, "SIGKILL");
    } catch {
      try {
        proc.kill("SIGKILL");
      } catch {}
    }
  }
}

async function removeTempDirWithRetry(dir) {
  for (let i = 0; i < 8; i++) {
    try {
      fs.rmSync(dir, { recursive: true, force: true });
      return;
    } catch {
      await new Promise((r) => setTimeout(r, 200));
    }
  }
}

async function attachHarnessApiBridge(ctx, baseUrl) {
  await ctx.route("http://localhost:4180/api/**", async (route) => {
    const req = route.request();
    const u = new URL(req.url());
    const target = `${baseUrl}${u.pathname}${u.search}`;
    const headers = { ...req.headers(), origin: baseUrl };
    delete headers.host;
    delete headers["content-length"];
    const res = await ctx.request.fetch(target, {
      method: req.method(),
      headers,
      data: req.postDataBuffer() ?? undefined,
    });
    await route.fulfill({
      status: res.status(),
      headers: res.headers(),
      body: await res.body(),
    });
  });
}

async function main() {
  // 1. Verify production release build excludes /preview/
  for (const forbidden of ["preview", "preview.html", "preview.txt"]) {
    assert(
      !fs.existsSync(path.join(CLONE_OUT, forbidden)),
      `Experimental route ${forbidden} should not exist in out/`
    );
  }

  const runId = crypto.randomBytes(4).toString("hex");
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), `paystrax-e2e-${runId}-`));
  const tempDbPath = path.join(tempDir, `e2e-${runId}.sqlite`);
  process.env.CIRCUSPAY_DB_PATH = tempDbPath;

  const backendPort = await getFreePort();
  const previewPort = await getFreePort();
  const baseUrl = `http://localhost:${previewPort}`;

  let backendProc = null;
  let previewProc = null;
  let db = null;
  let browser = null;
  const prevCwd = process.cwd();

  try {
    // 2. Start harness-owned backend and preview proxy with fresh temporary SQLite DB
    backendProc = spawn(
      process.platform === "win32" ? "cmd.exe" : "npx",
      process.platform === "win32"
        ? ["/c", "npx.cmd", "next", "dev", "--port", String(backendPort), "--hostname", "127.0.0.1"]
        : ["next", "dev", "--port", String(backendPort), "--hostname", "127.0.0.1"],
      {
        cwd: PLATFORM_DIR,
        env: {
          ...process.env,
          CIRCUSPAY_DB_PATH: tempDbPath,
          CIRCUSPAY_ORIGIN: baseUrl,
          CIRCUSPAY_LOCAL_PREVIEW: "true",
          CIRCUSPAY_MAIL_TRANSPORT: "capture",
        },
        stdio: "ignore",
        windowsHide: true,
      }
    );

    previewProc = spawn(process.execPath, [path.join(CLONE_ROOT, "scripts", "local-preview.mjs")], {
      cwd: CLONE_ROOT,
      env: {
        ...process.env,
        PREVIEW_PORT: String(previewPort),
        BACKEND_HOST: "127.0.0.1",
        BACKEND_PORT: String(backendPort),
      },
      stdio: "ignore",
      windowsHide: true,
    });

    // Verify harness-owned services are ready BEFORE creating fixtures
    await waitForHttp(`http://127.0.0.1:${backendPort}/api/merchant/me`, [401]);
    await waitForHttp(`${baseUrl}/app/login/`, [200]);

    // 3. Load backend store modules and confirm runner uses the exact same tempDbPath
    process.chdir(PLATFORM_DIR);
    const store = await import(
      pathToFileURL(path.join(PLATFORM_DIR, "src/lib/merchant/store.mjs")).href
    );
    const dbMod = await import(
      pathToFileURL(path.join(PLATFORM_DIR, "src/lib/admin/database.mjs")).href
    );
    const runnerDbPath = path.resolve(dbMod.databasePath());
    assert(
      runnerDbPath.toLowerCase() === path.resolve(tempDbPath).toLowerCase(),
      `Runner DB mismatch: expected ${tempDbPath}, got ${runnerDbPath}`
    );

    const testPw = `PaystraxE2E!${crypto.randomBytes(8).toString("hex")}`;
    const adminEmail = `e2e-${runId}-admin@paystrax.test`;
    const merchA = `e2e-${runId}-a@paystrax.test`;
    const merchB = `e2e-${runId}-b@paystrax.test`;

    db = dbMod.database();
    await store.provision(merchA, `E2E Alpha ${runId}`, testPw);
    await store.provision(merchB, `E2E Beta ${runId}`, testPw);

    const salt = crypto.randomBytes(16).toString("hex");
    const hash = (
      await scrypt(testPw, salt, 64, { N: 65536, r: 8, p: 1, maxmem: 128 * 1024 * 1024 })
    ).toString("hex");
    db.prepare(
      "INSERT INTO admins(email,role,salt,hash) VALUES(?,?,?,?) ON CONFLICT(email) DO UPDATE SET role=excluded.role,salt=excluded.salt,hash=excluded.hash"
    ).run(adminEmail, "publisher", salt, hash);
    db.prepare("UPDATE merchant_users SET api_key_creation_enabled=0 WHERE email IN (?,?)").run(
      merchA,
      merchB
    );

    browser = await chromium.launch({ channel: "chrome" });
    const report = {
      isolatedHarness: true,
      runId,
      backendPort,
      previewPort,
      releasePreviewExcluded: true,
      mobileCallouts: {},
      returnDestinationRegression: {},
      unifiedAuth: {},
      isolation: {},
    };

    // 4. Probe login to confirm harness-owned backend shares this exact tempDbPath
    const probeCtx = await browser.newContext();
    await attachHarnessApiBridge(probeCtx, baseUrl);
    const probePage = await probeCtx.newPage();
    await probePage.goto(`${baseUrl}/app/login/`, { waitUntil: "networkidle" });
    const probeStatus = await probePage.evaluate(
      async ({ email, password }) => {
        const r = await fetch("/api/merchant/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ email, password }),
        });
        return r.status;
      },
      { email: merchA, password: testPw }
    );
    await probeCtx.close();
    assert(probeStatus === 200, `Backend DB verification failed (login returned ${probeStatus})`);

    // 5. Check 320px and 390px mobile hero callouts
    const mobCtx = await browser.newContext({ viewport: { width: 320, height: 844 } });
    const mobPage = await mobCtx.newPage();
    await mobPage.goto(`${baseUrl}/`, { waitUntil: "networkidle" });
    await mobPage.evaluate(() => document.fonts.ready);
    for (const width of [320, 390]) {
      await mobPage.setViewportSize({ width, height: 844 });
      await mobPage.waitForTimeout(150);
      report.mobileCallouts[width] = await mobPage.evaluate(() => {
        const overflow = document.documentElement.scrollWidth > window.innerWidth;
        const pills = [...document.querySelectorAll(".hp-hero-pill")].map((el) => {
          const r = el.getBoundingClientRect();
          return {
            text: el.innerText.replace(/\s+/g, " ").trim(),
            clipped: el.scrollWidth > el.clientWidth + 1,
            height: Math.round(r.height),
            top: Math.round(r.top),
          };
        });
        return { overflow, pills };
      });
      assert(!report.mobileCallouts[width].overflow, `Horizontal overflow at ${width}px`);
      assert(
        report.mobileCallouts[width].pills.every((p) => !p.clipped),
        `Hero callout text clipped at ${width}px`
      );
    }
    await mobCtx.close();

    // 6. Regression coverage for login return destination validation
    const rejectedNextCases = [
      { name: "external", query: "next=https%3A%2F%2Fevil.example%2Fdashboard" },
      { name: "protocolRelative", query: "next=%2F%2Fevil.example%2Fdashboard" },
      { name: "nonDashboard", query: "next=%2Fadmin%2Fmerchants" },
      { name: "traversal", query: "next=%2Fdashboard%2F..%2Fadmin" },
    ];
    for (const tc of rejectedNextCases) {
      const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      await attachHarnessApiBridge(ctx, baseUrl);
      const p = await ctx.newPage();
      await p.goto(`${baseUrl}/app/login/?${tc.query}`, { waitUntil: "networkidle" });
      await p.fill("#auth-email", merchA);
      await p.fill("#auth-password", testPw);
      await Promise.all([
        p.waitForURL("**/dashboard**", { timeout: 30000 }),
        p.click('button[type="submit"]'),
      ]);
      const landedPath = new URL(p.url()).pathname;
      assert(
        landedPath === "/dashboard",
        `Rejected next (${tc.name}) landed on ${landedPath} instead of /dashboard`
      );
      report.returnDestinationRegression[tc.name] = landedPath;
      await ctx.close();
    }

    const ctxAllowed = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    await attachHarnessApiBridge(ctxAllowed, baseUrl);
    const pageAllowed = await ctxAllowed.newPage();
    await pageAllowed.goto(
      `${baseUrl}/app/login/?next=%2Fdashboard%2Fdevelopers%3Ftab%3Dapi`,
      { waitUntil: "networkidle" }
    );
    await pageAllowed.fill("#auth-email", merchA);
    await pageAllowed.fill("#auth-password", testPw);
    await Promise.all([
      pageAllowed.waitForURL("**/dashboard/developers**", { timeout: 30000 }),
      pageAllowed.click('button[type="submit"]'),
    ]);
    const allowedUrl = new URL(pageAllowed.url());
    assert(
      allowedUrl.pathname === "/dashboard/developers" && allowedUrl.search === "?tab=api",
      `Allowed dashboard return failed: ${pageAllowed.url()}`
    );
    report.returnDestinationRegression.allowedSubroute = `${allowedUrl.pathname}${allowedUrl.search}`;
    await ctxAllowed.close();

    // 7. Unified sign-in journey + two-merchant isolation
    const ctxA = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    await attachHarnessApiBridge(ctxA, baseUrl);
    const pageA = await ctxA.newPage();

    await pageA.goto(`${baseUrl}/dashboard/developers`, { waitUntil: "networkidle" });
    report.unifiedAuth.signedOutRedirect = new URL(pageA.url()).pathname + new URL(pageA.url()).search;
    assert(
      pageA.url().includes("/app/login/?next=%2Fdashboard%2Fdevelopers"),
      "Signed-out /dashboard/developers should redirect to /app/login/?next=..."
    );

    await pageA.fill("#auth-email", merchA);
    await pageA.fill("#auth-password", testPw);
    await Promise.all([
      pageA.waitForURL("**/dashboard/developers**", { timeout: 30000 }),
      pageA.click('button[type="submit"]'),
    ]);
    await pageA.reload({ waitUntil: "networkidle" });
    report.unifiedAuth.returnedToValidatedNext = new URL(pageA.url()).pathname;

    const defaultStatusA = await pageA.evaluate(async () => {
      const r = await fetch("/api/merchant/generate-api-key", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ label: "unapproved-a" }),
      });
      return r.status;
    });
    assert(defaultStatusA === 403, `Expected 403 by default, got ${defaultStatusA}`);
    report.isolation.defaultDeniedA = defaultStatusA;

    const ctxB = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    await attachHarnessApiBridge(ctxB, baseUrl);
    const pageB = await ctxB.newPage();
    await pageB.goto(`${baseUrl}/app/login/`, { waitUntil: "networkidle" });
    await pageB.fill("#auth-email", merchB);
    await pageB.fill("#auth-password", testPw);
    await Promise.all([
      pageB.waitForURL("**/dashboard**", { timeout: 30000 }),
      pageB.click('button[type="submit"]'),
    ]);

    const ctxAdmin = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const pageAdmin = await ctxAdmin.newPage();
    await pageAdmin.goto(`${baseUrl}/admin/login`, { waitUntil: "networkidle" });
    await pageAdmin.evaluate(
      async ({ adminEmail, testPw }) => {
        const r = await fetch("/api/admin/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: adminEmail, password: testPw }),
        });
        if (!r.ok) throw new Error("Admin login failed");
      },
      { adminEmail, testPw }
    );
    await pageAdmin.goto(`${baseUrl}/admin/merchants`, { waitUntil: "load", timeout: 60000 });
    await pageAdmin.waitForSelector("text=Merchant API key permissions", { timeout: 30000 });
    for (const email of [merchA, merchB]) {
      const row = pageAdmin.locator("tr", { hasText: email });
      await row.getByRole("button", { name: "Grant API key access" }).click();
      await pageAdmin.waitForSelector(`tr:has-text("${email}"):has-text("Granted")`);
    }
    report.isolation.bothGrantedByAdmin = true;

    const resA = await pageA.evaluate(async () => {
      const r = await fetch("/api/merchant/generate-api-key", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ label: "alpha-sandbox-key" }),
      });
      const j = await r.json();
      return { status: r.status, id: j.id, prefix: String(j.secret || "").slice(0, 8) };
    });
    const resB = await pageB.evaluate(async () => {
      const r = await fetch("/api/merchant/generate-api-key", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ label: "beta-sandbox-key" }),
      });
      const j = await r.json();
      return { status: r.status, id: j.id, prefix: String(j.secret || "").slice(0, 8) };
    });
    assert(resA.status === 201 && resA.prefix === "cp_test_", "Merchant A key creation failed");
    assert(resB.status === 201 && resB.prefix === "cp_test_", "Merchant B key creation failed");
    report.isolation.merchantACreated = { status: resA.status, prefix: resA.prefix };
    report.isolation.merchantBCreated = { status: resB.status, prefix: resB.prefix };

    const meA = await pageA.evaluate(async () => (await fetch("/api/merchant/me")).json());
    const meB = await pageB.evaluate(async () => (await fetch("/api/merchant/me")).json());
    assert(
      meA.credentials.some((c) => c.label === "alpha-sandbox-key") &&
        !meA.credentials.some((c) => c.label === "beta-sandbox-key"),
      "Merchant A saw Merchant B's key"
    );
    assert(
      meB.credentials.some((c) => c.label === "beta-sandbox-key") &&
        !meB.credentials.some((c) => c.label === "alpha-sandbox-key"),
      "Merchant B saw Merchant A's key"
    );
    const crossRevokeStatus = await pageA.evaluate(async (idB) => {
      const r = await fetch("/api/merchant/revoke-credential", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: idB }),
      });
      return r.status;
    }, resB.id);
    assert(crossRevokeStatus === 404, `Cross-merchant revoke should return 404, got ${crossRevokeStatus}`);
    report.isolation.crossMerchantListIsolated = true;
    report.isolation.crossMerchantRevokeStatus = crossRevokeStatus;

    const rowA = pageAdmin.locator("tr", { hasText: merchA });
    await rowA.getByRole("button", { name: "Revoke API key access" }).click();
    await pageAdmin.waitForSelector(`tr:has-text("${merchA}"):has-text("Denied (default)")`);

    const blockedAfterRevokeA = await pageA.evaluate(async () => {
      const r = await fetch("/api/merchant/generate-api-key", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ label: "alpha-after-revoke" }),
      });
      return r.status;
    });
    const retainedB = await pageB.evaluate(async () => {
      const r = await fetch("/api/merchant/generate-api-key", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ label: "beta-still-allowed" }),
      });
      return r.status;
    });
    assert(blockedAfterRevokeA === 403, "Revoked Merchant A must be denied (403)");
    assert(retainedB === 201, "Merchant B must retain access (201)");

    const meAAfterRevoke = await pageA.evaluate(async () => (await fetch("/api/merchant/me")).json());
    assert(
      meAAfterRevoke.credentials.some((c) => c.id === resA.id),
      "Existing key for A should remain preserved after permission revocation"
    );
    const revokeOwnAfter = await pageA.evaluate(async (idA) => {
      const r = await fetch("/api/merchant/revoke-credential", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: idA }),
      });
      return r.status;
    }, resA.id);
    assert(revokeOwnAfter === 200, "Merchant A should still be able to revoke their own existing key");

    report.isolation.afterRevokeABlockedStatus = blockedAfterRevokeA;
    report.isolation.afterRevokeBRetainedStatus = retainedB;
    report.isolation.existingKeyPreservedAndRevocable = true;

    await pageA.getByRole("button", { name: /Sign out/i }).first().click().catch(async () => {
      await pageA.evaluate(async () => {
        await fetch("/api/merchant/logout", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: "{}",
        });
      });
      await pageA.goto(`${baseUrl}/dashboard`, { waitUntil: "networkidle" });
    });
    await pageA.waitForURL("**/app/login/**", { timeout: 15000 });
    report.unifiedAuth.logoutRedirect = new URL(pageA.url()).pathname + new URL(pageA.url()).search;

    console.log(JSON.stringify(report, null, 2));
  } finally {
    if (browser) {
      await browser.close().catch(() => {});
    }
    if (db) {
      try {
        db.close?.();
      } catch {}
    }
    killProcessTree(previewProc);
    killProcessTree(backendProc);
    process.chdir(prevCwd);
    await removeTempDirWithRetry(tempDir);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
