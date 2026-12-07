export type SandboxCredential = { id: string; kind: "api" | "webhook"; label: string; endpoint: string | null; suffix: string; created: string };
export function listSandboxCredentials(merchant: string): SandboxCredential[];
export function generateSandboxCredential(merchant: string, kind: SandboxCredential["kind"], label: string, endpoint: string | null): { status: "created"; id: string; secret: string } | { status: "limit" } | { status: "duplicate" };
export function revokeSandboxCredential(merchant: string, id: string): boolean;
