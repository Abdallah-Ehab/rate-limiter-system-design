import Algorithm from './algorithm.js';
import { RedisClient } from './redis_client.js';
import tokenBucketLua from './lua/token-bucket.js';

export default class TokenBucketLua extends Algorithm {
  private limit: number;
  private fillRate: number;

  constructor(cacheClient: RedisClient, limit: number, fillRate: number) {
    super(cacheClient);
    this.limit = limit;
    this.fillRate = fillRate;
  }

  public getLimit(): number {
    return this.limit;
  }

  public async execute(key: string): Promise<boolean> {
    const now = Date.now();

    const result = await (this.cacheClient as RedisClient).eval(
      tokenBucketLua,
      [key],
      [this.limit.toString(), this.fillRate.toString(), now.toString()]
    );

    return result === 1;
  }
}
