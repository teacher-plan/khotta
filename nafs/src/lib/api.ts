export type ServerStatus = 'not-linked' | 'ok' | 'unreachable';

export async function checkServer(
  baseUrl: string | undefined = import.meta.env.VITE_API_BASE_URL,
  fetcher: typeof fetch = fetch,
): Promise<ServerStatus> {
  const base = baseUrl?.trim().replace(/\/+$/, '');
  if (!base) return 'not-linked';
  try {
    const res = await fetcher(`${base}/health`, {
      credentials: 'omit',
      cache: 'no-store',
      signal: AbortSignal.timeout(6000),
    });
    const body: unknown = res.ok ? await res.json() : null;
    return (body as { ok?: boolean } | null)?.ok === true ? 'ok' : 'unreachable';
  } catch {
    return 'unreachable';
  }
}
