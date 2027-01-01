export interface Sub { endpoint: string; p256dh: string; auth: string }
export function toB64(bytes: ArrayBuffer | Uint8Array): string;
export function fromB64(s: string): Uint8Array<ArrayBuffer>;
export function validSub(s: unknown): boolean;
export function seal(sub: Pick<Sub, 'p256dh' | 'auth'>, text: string, fixed?: { pair: CryptoKeyPair; salt: Uint8Array }): Promise<Uint8Array<ArrayBuffer>>;
