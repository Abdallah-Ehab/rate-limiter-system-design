import type CacheClient from './cache_client.js';

export default abstract class Algorithm {
  protected cacheClient: CacheClient;
  protected limit: number;

  constructor(cacheClient: CacheClient, limit: number) {
    this.cacheClient = cacheClient;
    this.limit = limit;
  }

  public abstract execute(key: string): Promise<boolean>;

  public getLimit(): number {
    return this.limit;
  }
}
