import type { Request } from 'express';
import Algorithm from './algorithm.js';
import type CacheClient from './cache_client.js';

// this file is for the token bucket algorithm implementation
// what happens in this algorithm is that we have a bucket that can hold a certain number of tokens, and each time a request comes in,
// we check if there are enough tokens in the bucket to allow the request to go through. If there are enough tokens, we remove the tokens from the bucket and allow the request to go through.
// If there are not enough tokens, we reject the request.
// but what about the fill-rate and the bucket size?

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

  public async execute(req: Request): Promise<boolean> {
    // we will use the cache client to check the number of tokens
    // if the number of tokens is > 0
    // the request is allowed to go through and we will remove the tokens from the bucket
    // if not return false
    // the key should be the client's IP address
    // the value should be the number of tokens in the bucket
    // but is the token itself an entity or is it just a number that we decrement?
    // I will consider it a number for now

    const ip = this.getClientKey(req);
    await this.refill(ip);
    const newCount = await this.cacheClient.increment(ip);
    return newCount <= this.limit;
  }

  private async refill(ip: string): Promise<void> {
    // we refill the bucket every (limit / fillRate) seconds
    // so we check for the difference between the currentTime and the last time we refilled the bucket,
    // and if the difference is greater than that window, we reset the consumed count to 0
    const now = Date.now();
    const lastRefill = await this.cacheClient.get(`${ip}:refill`);

    if (lastRefill === null) {
      await this.cacheClient.set(`${ip}:refill`, now);
      return;
    }

    const windowMs = (this.limit / this.fillRate) * 1000;
    if (now - lastRefill >= windowMs) {
      await this.cacheClient.set(ip, 0);
      await this.cacheClient.set(`${ip}:refill`, now);
    }
  }

  private getClientKey(req: Request): string {
    return req.ip ?? 'unknown';
  }
}
