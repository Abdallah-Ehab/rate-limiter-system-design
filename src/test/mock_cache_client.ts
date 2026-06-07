import type CacheClient from '../cache_client.js';

export default class MockCacheClient implements CacheClient {
  private store = new Map<string, number>();

  public async get(key: string): Promise<number | null> {
    return this.store.get(key) ?? null;
  }

  public async set(key: string, value: number): Promise<void> {
    this.store.set(key, value);
  }

  public async increment(key: string): Promise<number> {
    const current = this.store.get(key) ?? 0;
    const newValue = current + 1;
    this.store.set(key, newValue);
    return newValue;
  }
}
