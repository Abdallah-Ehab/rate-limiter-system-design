import { Redis, type RedisOptions } from 'ioredis';
import type CacheClient from './cache_client.js';

const options: RedisOptions = {
  host: process.env['REDIS_HOST'] || 'localhost',
  port: Number(process.env['REDIS_PORT']) || 6379,
  db: Number(process.env['REDIS_DB']) || 0,
};

if (process.env['REDIS_PASSWORD']) {
  options.password = process.env['REDIS_PASSWORD'];
}

export const redisInstance = new Redis(options);

export class RedisClient implements CacheClient {

  constructor(private redisInstance: any) { }

  async get(key: string): Promise<string | null> {
    return this.redisInstance.get(key);
  }

  async set(key: string, value: string | number): Promise<void> {
    return await this.redisInstance.set(key, value);
  }

  async increment(key: string): Promise<number> {
    return await this.redisInstance.incr(key);
  }

  async eval(script: string, keys: string[], argv: string[]) {
    return this.redisInstance.eval(
      script,
      keys.length,
      ...keys,
      ...argv
    );
  }
}
