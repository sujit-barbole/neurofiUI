/**
 * Which home page to show. The backend decides, with the same switch the app uses
 * (APP_EXPERIENCE on the server): "pfm" = whole financial life, "mf" = mutual funds first.
 */
export type Experience = 'pfm' | 'mf';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080';

/** Visitors never wait longer than this; after it they get "pfm". */
const WAIT_MS = 2000;

/** Never throws: anything other than a clear "mf" means "pfm". */
export async function loadExperience(): Promise<Experience> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), WAIT_MS);
  try {
    const res = await fetch(`${API_BASE_URL}/api/user/experience`, { signal: controller.signal, cache: 'no-store' });
    if (!res.ok) return 'pfm';
    const body: { experience?: string } | null = await res.json();
    return body?.experience === 'mf' ? 'mf' : 'pfm';
  } catch {
    return 'pfm';
  } finally {
    clearTimeout(timer);
  }
}
