'use client';
import { useSyncExternalStore } from 'react';

const storageKey = 'commerce-cookie-preferences-v1';
const eventName = 'commerce-cookie-preferences-change';

export function areVideoEmbedsAllowed() {
  if (sessionExternalMedia !== null) return sessionExternalMedia;
  if (typeof window === 'undefined') return true;
  try {
    const saved = localStorage.getItem(storageKey);
    return saved ? JSON.parse(saved).externalMedia !== false : true;
  } catch {
    return true;
  }
}

export function saveCookiePreferences(externalMedia: boolean) {
  try {
    localStorage.setItem(
      storageKey,
      JSON.stringify({
        essential: true,
        externalMedia,
        savedAt: new Date().toISOString(),
      }),
    );
  } catch {
    /* Preferences still apply for this visit when browser storage is unavailable. */
  }
  sessionExternalMedia = externalMedia;
  window.dispatchEvent(new Event(eventName));
}

let sessionExternalMedia: boolean | null = null;
function snapshot() {
  return sessionExternalMedia ?? areVideoEmbedsAllowed();
}
function subscribe(callback: () => void) {
  const storage = (event: StorageEvent) => {
    if (event.key === storageKey || event.key === null) {
      sessionExternalMedia = null;
      callback();
    }
  };
  window.addEventListener(eventName, callback);
  window.addEventListener('storage', storage);
  return () => {
    window.removeEventListener(eventName, callback);
    window.removeEventListener('storage', storage);
  };
}
export function useVideoEmbedPreference() {
  return useSyncExternalStore(subscribe, snapshot, () => true);
}
