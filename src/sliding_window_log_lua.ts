import Algorithm from './algorithm.js';
import { RedisClient } from './redis_client.js';
import slidingWindowLogLua from './lua/sliding-window-log.js';

export default class SlidingWindowLogLua extends Algorithm {
  private windowMs: number;

  constructor(cacheClient: RedisClient, limit: number, windowMs: number) {
    super(cacheClient, limit);
    this.windowMs = windowMs;
  }

  public async execute(key: string): Promise<boolean> {
    const now = Date.now();

    const result = await (this.cacheClient as RedisClient).eval(
      slidingWindowLogLua,
      [key],
      [now.toString(), this.windowMs.toString(), this.limit.toString()]
    );

    return result === 1;
  }
}
