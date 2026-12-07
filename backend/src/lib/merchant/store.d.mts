import type { DatabaseSync } from "node:sqlite";

interface Merchant {
  id: string;
  email: string;
  company: string;
  emailVerifiedAt: string | null;
  businessVerifiedAt: string | null;
  apiKeyCreationEnabled: boolean;
  applicationStatus: string | null;
  applicationReference: string | null;
}

export interface AdminMerchantRecord {
  id: string;
  email: string;
  company: string;
  emailVerifiedAt: string | null;
  businessVerifiedAt: string | null;
  apiKeyCreationEnabled: boolean;
  applicationStatus: string | null;
}

interface Ticket {
  id: string;
  subject: string;
  created: string;
  messages: { author: string; body: string; created: string }[];
}

export type AuthStatusResult =
  | { ok: true; token: string }
  | { ok: false; reason: "invalid" };

export type RegisterResult =
  | { status: "approval-required" }
  | { status: "existing" }
  | { status: "issued"; userId: string; email: string; company: string; code: string; expiresMinutes: number; sessionToken: string };

export type ResendOtpResult =
  | { status: "noop" }
  | { status: "cooldown"; retryAfterSeconds: number }
  | { status: "issued"; userId: string; email: string; company: string; code: string; expiresMinutes: number };

export type VerifyOtpResult =
  | { ok: true; userId: string; email: string; company: string }
  | { ok: false; reason: "invalid" | "expired" | "locked" };

export type PasswordResetRequestResult =
  | { status: "noop" | "cooldown" }
  | { status: "issued"; userId: string; email: string; company: string; token: string; expiresMinutes: number };

export type ResetPasswordResult =
  | { ok: false; reason: "invalid" | "expired" }
  | { ok: true; userId: string; email: string; company: string; revokedSessions: number; changedAt: string };

export type ChangePasswordResult =
  | { ok: false; reason: "invalid_current" }
  | { ok: true; email: string; company: string; newSessionToken: string; revokedSessions: number; changedAt: string };

export function merchantDatabase(): DatabaseSync;
export function provision(email: string, company: string, password: string): Promise<void>;
export function authenticate(email: string, password: string): Promise<string | null>;
export function authenticateWithStatus(email: string, password: string): Promise<AuthStatusResult>;
export function preparePasswordHash(password: string): Promise<{ salt: string; hash: string }>;
export function createMerchantAccountTx(
  db: DatabaseSync,
  input: { email: string; company: string; salt: string; hash: string }
): Exclude<RegisterResult, { status: "approval-required" }>;
export function verifyAndIssueSessionForRetry(email: string, password: string): Promise<AuthStatusResult>;
export function registerMerchant(email: string, company: string, password: string): Promise<RegisterResult>;
export function resendVerificationOtp(email: string, cooldownMs?: number): ResendOtpResult;
export function verifyEmailOtp(email: string, code: string): VerifyOtpResult;
export function requestPasswordReset(email: string, cooldownMs?: number): PasswordResetRequestResult;
export function resetPasswordWithToken(token: string, newPassword: string): Promise<ResetPasswordResult>;
export function changeMerchantPassword(merchantId: string, currentPassword: string, newPassword: string): Promise<ChangePasswordResult>;
export function merchantSession(token: string | undefined): Merchant | null;
export function listMerchantsForAdmin(): AdminMerchantRecord[];
export function setMerchantApiKeyPermission(
  merchantId: string,
  enabled: boolean,
  actorEmail?: string
): { id: string; email: string; apiKeyCreationEnabled: boolean } | null;
export function setMerchantBusinessVerification(
  merchantId: string,
  verified: boolean,
  actorEmail?: string
): { id: string; email: string; businessVerifiedAt: string | null } | null;
export function signOut(token: string | undefined): void;
export function listTickets(merchant: string): Ticket[];
export function createTicket(merchant: string, subject: string, body: string): string;
