import { useSyncExternalStore } from 'react';

/** Which home page to show: "pfm" is the whole financial life, "mf" is mutual funds first. */
export type Experience = 'pfm' | 'mf';

/** What every visitor sees until they switch. */
const DEFAULT: Experience = 'mf';
const KEY = 'neurofi-experience';

/** SHA-256 of the 10-digit switch code. Keep the code itself out of this public repo. */
const CODE_HASH = 'e48b5a87fe7beffa2867bfe2dffe6ebe36211e57dc1f545a8a5f73b615399a52';

const listeners = new Set<() => void>();
let current = saved();

function saved(): Experience {
  try {
    const value = localStorage.getItem(KEY);
    return value === 'pfm' || value === 'mf' ? value : DEFAULT;
  } catch {
    return DEFAULT; // Storage is blocked: the switch then lasts until the page is reloaded.
  }
}

export function useExperience() {
  return useSyncExternalStore((listener) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  }, () => current);
}

/** Swaps the home page in this browser only, if the code is right. */
export async function switchExperience(code: string): Promise<boolean> {
  const digits = new TextEncoder().encode(code.replace(/\D/g, ''));
  const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', digits));
  if (Array.from(hash, (b) => b.toString(16).padStart(2, '0')).join('') !== CODE_HASH) return false;

  current = current === 'mf' ? 'pfm' : 'mf';
  try {
    localStorage.setItem(KEY, current);
  } catch {
    // See saved().
  }
  listeners.forEach((listener) => listener());
  return true;
}
