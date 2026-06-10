import type CacheClient from './cache_client.js';

export default abstract class Algorithm {
  protected cacheClient: CacheClient;

  constructor(cacheClient: CacheClient) {
    this.cacheClient = cacheClient;
  }

  public abstract execute(key: string): Promise<boolean>;

  public abstract getLimit(): number;
}
