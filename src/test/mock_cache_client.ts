import type CacheClient from '../cache_client.js';

export default class MockCacheClient implements CacheClient {
  private store = new Map<string, string>();

  public async get(key: string): Promise<string | null> {
    return this.store.get(key) ?? null;
  }

  public async set(key: string, value: string | number): Promise<void> {
    this.store.set(key, String(value));
  }

  public async increment(key: string): Promise<number> {
    const current = Number(this.store.get(key) ?? 0);
    const newValue = current + 1;
    this.store.set(key, String(newValue));
    return newValue;
  }
}
