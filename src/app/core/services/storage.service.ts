import { Injectable } from '@angular/core';

/**
 * Thin, failure-tolerant wrapper around localStorage.
 * Storage can throw (private browsing, quota exceeded, disabled storage); the app keeps
 * working with in-memory state when that happens.
 */
@Injectable({ providedIn: 'root' })
export class StorageService {
  get<T>(key: string, fallback: T): T {
    try {
      const raw = localStorage.getItem(key);
      return raw ? (JSON.parse(raw) as T) : fallback;
    } catch {
      return fallback;
    }
  }

  set(key: string, value: unknown): void {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore: state stays in memory for this session.
    }
  }
}
