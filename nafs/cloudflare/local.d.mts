import type { DatabaseSync } from 'node:sqlite';
export function localVault(): { vault: { fetch(request: Request): Promise<Response> }; db: DatabaseSync; env: object };
