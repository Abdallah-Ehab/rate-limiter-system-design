import Algorithm from './algorithm.js';
import type CacheClient from './cache_client.js';

export default class SlidingWindowLog extends Algorithm {
  private limit: number;
  private windowMs: number;

  constructor(cacheClient: CacheClient, limit: number, windowMs: number) {
    super(cacheClient);
    this.limit = limit;
    this.windowMs = windowMs;
  }

  public getLimit(): number {
    return this.limit;
  }

  public async execute(key: string): Promise<boolean> {
    const now = Date.now();
    const windowStart = now - this.windowMs;

    const rawLog = await this.cacheClient.get(key);
    let timestamps: number[] = rawLog ? JSON.parse(String(rawLog)) : [];

    timestamps = timestamps.filter(ts => ts > windowStart);

    timestamps.push(now);
    await this.cacheClient.set(key, JSON.stringify(timestamps));

    if (timestamps.length > this.limit) {
      return false;
    }

    return true;
  }
}
