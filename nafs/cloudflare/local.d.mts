import type { DatabaseSync } from 'node:sqlite';
export function localVault(net?: (url: string, init: RequestInit) => Promise<Response>): {
  vault: { fetch(request: Request): Promise<Response>; alarm(): Promise<void> };
  db: DatabaseSync;
  clock: { alarm: number | null };
  env: object;
};
