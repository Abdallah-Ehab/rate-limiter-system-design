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
    const stored = await this.cacheClient.getByKey(ip);
    const tokens = stored !== null ? Number(stored) : 0;
    if (tokens <= 0) {
      return false;
    }
    await this.cacheClient.setByKey(ip, (tokens - 1).toString());
    return true;
  }

  private async refill(ip: string): Promise<void> {
    // we refill the bucket every second
    // so we check for the difference between the currentTime and the last time we refilled the bucket, if the difference is greater than 1 second, we refill the bucket with the number of tokens that we should have added in that time
    const now = Date.now();
    const tokensStr = await this.cacheClient.getByKey(ip);
    const timeStampStr = await this.cacheClient.getByKey(`${ip}:timestamp`);

    let tokens = tokensStr !== null ? Number(tokensStr) : 0;
    const timeStamp = timeStampStr !== null ? Number(timeStampStr) : 0;

    if (timeStamp === 0) {
      tokens = this.limit;
    } else {
      const elapsedSeconds = (now - timeStamp) / 1000;
      if (elapsedSeconds >= 1) {
        const refillAmount = Math.floor(this.fillRate * elapsedSeconds);
        tokens = Math.min(this.limit, tokens + refillAmount);
      }
    }

    await this.cacheClient.setByKey(ip, tokens.toString());
    await this.cacheClient.setByKey(`${ip}:timestamp`, now.toString());
  }

  private getClientKey(req: Request): string {
    return req.ip ?? 'unknown';
  }
}
