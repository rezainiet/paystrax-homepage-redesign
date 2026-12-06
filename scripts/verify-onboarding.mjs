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
const PLATFORM_DIR =
  process.env.PLATFORM_DIR || "C:\\Users\\masud\\OneDrive\\Desktop\\devs\\circuspay-platform";
const SCREENSHOT_DIR =
  "C:\\Users\\masud\\.gemini\\antigravity\\brain\\68b2f63c-252b-498e-b4cf-8184678ace66\\comparison";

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
    } catch {}
    await new Promise((r) => setTimeout(r, 350));
  }
  throw new Error(`Timed out waiting for ${url}`);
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
    } catch {}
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

function findCapturedOtp(mailDir, email) {
  if (!fs.existsSync(mailDir)) return null;
  const files = fs
    .readdirSync(mailDir)
    .map((f) => path.join(mailDir, f))
    .sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs);
  for (const f of files) {
    const content = fs.readFileSync(f, "utf8");
    if (content.toLowerCase().includes(email.toLowerCase())) {
      const m = content.match(/\b(\d{6})\b/);
      if (m) return m[1];
    }
  }
  return null;
}

async function main() {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
  const runId = crypto.randomBytes(4).toString("hex");
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), `paystrax-onboard-${runId}-`));
  const tempDbPath = path.join(tempDir, `onboard-${runId}.sqlite`);
  const mailDir = path.join(tempDir, "captured-mail");
  fs.mkdirSync(mailDir, { recursive: true });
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
          CIRCUSPAY_MAIL_CAPTURE_DIR: mailDir,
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

    await waitForHttp(`http://127.0.0.1:${backendPort}/api/merchant/me`, [401]);
    await waitForHttp(`${baseUrl}/app/login/`, [200]);

    process.chdir(PLATFORM_DIR);
    const dbMod = await import(
      pathToFileURL(path.join(PLATFORM_DIR, "src/lib/admin/database.mjs")).href
    );
    db = dbMod.database();

    const adminPw = `PaystraxAdm!${crypto.randomBytes(8).toString("hex")}`;
    const editorEmail = `editor-${runId}@paystrax.test`;
    const publisherEmail = `publisher-${runId}@paystrax.test`;
    for (const [em, role] of [
      [editorEmail, "editor"],
      [publisherEmail, "publisher"],
    ]) {
      const salt = crypto.randomBytes(16).toString("hex");
      const hash = (
        await scrypt(adminPw, salt, 64, { N: 65536, r: 8, p: 1, maxmem: 128 * 1024 * 1024 })
      ).toString("hex");
      db.prepare("INSERT INTO admins(email,role,salt,hash) VALUES(?,?,?,?)").run(
        em,
        role,
        salt,
        hash
      );
    }

    browser = await chromium.launch({ channel: "chrome" });
    const report = {
      communicationSettings: {},
      onboardingFlow: {},
      dashboardWalkthrough: [],
      apiKeyRestriction: {},
    };

    // --- 1. Admin Communication Settings (Editor saves -> Publisher publishes -> live reload) ---
    const ctxEditor = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const pageEditor = await ctxEditor.newPage();
    await pageEditor.goto(`${baseUrl}/admin/login`, { waitUntil: "load" });
    await pageEditor.evaluate(
      async ({ email, password }) => {
        const r = await fetch("/api/admin/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password }),
        });
        if (!r.ok) throw new Error("Editor login failed");
      },
      { email: editorEmail, password: adminPw }
    );
    await pageEditor.goto(`${baseUrl}/admin/settings`, { waitUntil: "load", timeout: 60000 });
    await pageEditor.waitForSelector('input[placeholder="https://t.me/paystrax_support"]');
    await pageEditor.fill('input[placeholder="https://t.me/paystrax_support"]', "https://t.me/paystrax_qa_test");
    await pageEditor.fill('input[placeholder="contact@paystrax.example"]', "contact@qa-paystrax.test");
    await pageEditor.fill('input[placeholder="support@paystrax.example"]', "support@qa-paystrax.test");
    await pageEditor.getByRole("button", { name: "Save draft" }).click();
    await pageEditor.waitForSelector("text=Draft saved.");

    const ctxPub = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const pagePub = await ctxPub.newPage();
    await pagePub.goto(`${baseUrl}/admin/login`, { waitUntil: "load" });
    await pagePub.evaluate(
      async ({ email, password }) => {
        const r = await fetch("/api/admin/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password }),
        });
        if (!r.ok) throw new Error("Publisher login failed");
      },
      { email: publisherEmail, password: adminPw }
    );
    await pagePub.goto(`${baseUrl}/admin/settings`, { waitUntil: "load", timeout: 60000 });
    await pagePub.waitForSelector("text=Ready for independent publication");
    await pagePub.locator("input[type='checkbox']").check();
    await pagePub.getByRole("button", { name: "Publish communication settings" }).click();
    await pagePub.waitForSelector("text=Communication settings published");

    // Confirm homepage & /contact/ reflect updated settings on reload without rebuild
    const ctxVisitor = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    await attachHarnessApiBridge(ctxVisitor, baseUrl);
    const pageV = await ctxVisitor.newPage();
    await pageV.goto(`${baseUrl}/`, { waitUntil: "networkidle" });
    await pageV.waitForSelector('a[href="https://t.me/paystrax_qa_test"]');
    report.communicationSettings.homepageUpdatedWithoutRebuild = true;
    await pageV.goto(`${baseUrl}/contact/`, { waitUntil: "networkidle" });
    await pageV.waitForSelector('a[href="mailto:contact@qa-paystrax.test"]');
    await pageV.waitForSelector('a[href="mailto:support@qa-paystrax.test"]');
    report.communicationSettings.contactPageUpdatedWithoutRebuild = true;

    // --- 2. Homepage Application -> Admin Receipt -> Approval ---
    await pageV.goto(`${baseUrl}/`, { waitUntil: "networkidle" });
    const merchantEmail = `founder-${runId}@qa-merchant.test`;
    const merchantCompany = `QA Onboarding Corp ${runId}`;
    const merchantPw = `PaystraxMerch!${crypto.randomBytes(8).toString("hex")}`;

    await pageV.locator(".hp-hero").getByRole("button", { name: "Get started" }).click();
    await pageV.waitForSelector("#apply-modal-title");
    await pageV.fill('input[placeholder="Acme Commerce Ltd"]', merchantCompany);
    await pageV.fill('input[placeholder="founder@company.com"]', merchantEmail);
    await pageV.fill('input[placeholder="https://company.com"]', "https://qa-merchant.example");
    await pageV.screenshot({ path: path.join(SCREENSHOT_DIR, "onboarding-application-form.png") });
    await pageV.getByRole("button", { name: "Submit merchant application" }).click();
    await pageV.waitForSelector("text=Application received");
    report.onboardingFlow.applicationSubmitted = true;

    // Pending application cannot sign up yet (403)
    const pendingSignupStatus = await pageV.evaluate(
      async ({ email, company, password }) => {
        const r = await fetch("/api/merchant/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, company, password }),
        });
        return r.status;
      },
      { email: merchantEmail, company: merchantCompany, password: merchantPw }
    );
    assert(pendingSignupStatus === 403, `Expected 403 for pending application, got ${pendingSignupStatus}`);
    report.onboardingFlow.pendingSignupBlocked = pendingSignupStatus;

    // Admin approves application
    await pagePub.goto(`${baseUrl}/admin/merchants`, { waitUntil: "load", timeout: 60000 });
    await pagePub.waitForSelector(`button:has-text("${merchantCompany}")`);
    await pagePub.getByRole("button", { name: merchantCompany }).click();
    await pagePub.getByRole("button", { name: "Approve merchant signup" }).click();
    await pagePub.waitForSelector(`tr:has-text("${merchantCompany}"):has-text("Approved")`);
    await pagePub.screenshot({ path: path.join(SCREENSHOT_DIR, "onboarding-admin-approval.png") });
    report.onboardingFlow.adminApproved = true;

    // --- 3. Signup -> Captured OTP -> Automatic /dashboard Entry ---
    await pageV.goto(`${baseUrl}/app/login/`, { waitUntil: "networkidle" });
    await pageV.getByRole("tab", { name: "Create account" }).click();
    await pageV.fill("#auth-business", merchantCompany);
    await pageV.fill("#auth-email", merchantEmail);
    await pageV.fill("#auth-password", merchantPw);
    await Promise.all([
      pageV.waitForURL("**/verify-email**", { timeout: 30000 }),
      pageV.click('button[type="submit"]'),
    ]);
    report.onboardingFlow.signupRedirectedToVerify = true;

    // Wait briefly for after() email capture
    let otp = null;
    for (let i = 0; i < 20; i++) {
      otp = findCapturedOtp(mailDir, merchantEmail);
      if (otp) break;
      await new Promise((r) => setTimeout(r, 250));
    }
    assert(otp, "Captured 6-digit verification OTP not found in mail capture directory");
    report.onboardingFlow.otpCapturedLocally = true;

    await pageV.fill('input[name="code"]', otp);
    await Promise.all([
      pageV.waitForURL("**/dashboard**", { timeout: 30000 }),
      pageV.click('button[type="submit"]'),
    ]);
    await pageV.reload({ waitUntil: "load", timeout: 30000 });
    const dashText = await pageV.evaluate(() => document.body.innerText);
    assert(dashText.includes(merchantCompany), "Dashboard should display merchant company");
    await pageV.screenshot({ path: path.join(SCREENSHOT_DIR, "onboarding-first-dashboard.png") });
    report.onboardingFlow.autoDashboardEntryAndReloadPassed = true;

    // --- 4. Dashboard Section & Tab Walkthrough (Desktop + Mobile) ---
    const sections = [
      { path: "/dashboard", name: "Overview" },
      { path: "/dashboard/payments", name: "Payments" },
      { path: "/dashboard/accounts", name: "Merchant accounts" },
      { path: "/dashboard/methods", name: "Payment methods" },
      { path: "/dashboard/payouts", name: "Crypto & payouts" },
      { path: "/dashboard/checkout", name: "Checkout Studio" },
      { path: "/dashboard/verification", name: "Business verification" },
      { path: "/dashboard/analytics", name: "Analytics & reports" },
      { path: "/dashboard/developers", name: "Developers" },
      { path: "/dashboard/settings", name: "Settings" },
      { path: "/dashboard/support", name: "Support" },
    ];
    for (const s of sections) {
      await pageV.setViewportSize({ width: 1440, height: 900 });
      await pageV.goto(`${baseUrl}${s.path}`, { waitUntil: "load", timeout: 30000 });
      const desktopOverflow = await pageV.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth
      );
      await pageV.setViewportSize({ width: 390, height: 844 });
      await pageV.waitForTimeout(100);
      const mobileOverflow = await pageV.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth
      );
      report.dashboardWalkthrough.push({
        section: s.name,
        path: s.path,
        desktopOverflow,
        mobileOverflow,
      });
    }

    // --- 5. API Key Restriction Inside Dashboard ---
    await pageV.setViewportSize({ width: 1440, height: 900 });
    await pageV.goto(`${baseUrl}/dashboard/developers`, { waitUntil: "load", timeout: 30000 });
    await pageV.getByRole("tab", { name: "API keys" }).click();
    await pageV.waitForSelector(
      "text=Business verification and admin approval are required before you can generate an API key."
    );
    await pageV.screenshot({ path: path.join(SCREENSHOT_DIR, "onboarding-api-key-restriction.png") });
    const keyBtnDisabled = await pageV.getByRole("button", { name: "Generate API key" }).isDisabled();
    const directKeyStatus = await pageV.evaluate(async () => {
      const r = await fetch("/api/merchant/generate-api-key", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ label: "unapproved-new-merchant" }),
      });
      return r.status;
    });
    assert(keyBtnDisabled && directKeyStatus === 403, "API key creation must remain restricted (403)");
    report.apiKeyRestriction = {
      inlineMessageShown: true,
      buttonDisabled: keyBtnDisabled,
      directApiStatus: directKeyStatus,
    };

    console.log(JSON.stringify(report, null, 2));
  } finally {
    if (browser) await browser.close().catch(() => {});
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
