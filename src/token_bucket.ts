import Algorithm from './algorithm.js';
import type CacheClient from './cache_client.js';

export default class TokenBucket extends Algorithm {
  private limit: number;
  private fillRate: number;

  constructor(cacheClient: CacheClient, limit: number, fillRate: number) {
    super(cacheClient);
    this.limit = limit;
    this.fillRate = fillRate;
  }

  public getLimit(): number {
    return this.limit;
  }

  public async execute(key: string): Promise<boolean> {
    await this.refill(key);
    const newCount = await this.cacheClient.increment(key);
    return newCount <= this.limit;
  }

  private async refill(key: string): Promise<void> {
    const now = Date.now();
    const lastRefillRaw = await this.cacheClient.get(`${key}:refill`);

    if (lastRefillRaw === null) {
      await this.cacheClient.set(`${key}:refill`, now);
      return;
    }

    const lastRefill = Number(lastRefillRaw);
    const windowMs = (this.limit / this.fillRate) * 1000;
    if (now - lastRefill >= windowMs) {
      await this.cacheClient.set(key, 0);
      await this.cacheClient.set(`${key}:refill`, now);
    }
  }
}
