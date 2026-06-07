import type { Redis } from 'ioredis';

export default class CacheClient {
  private client: Redis;

  constructor(client: Redis) {
    this.client = client;
  }

  public async setByKey(key: string, value: string, ttl: number = 90): Promise<'OK' | null> {
    return this.client.set(key, value, 'EX', ttl);
  }

  public getByKey(key: string): Promise<string | null> {
    return this.client.get(key);
  }

  public async quit(): Promise<'OK'> {
    return this.client.quit();
  }

  public async eval<T = unknown>(script: string, numKeys: number, ...args: (string | number)[]): Promise<T> {
    return (this.client.eval as (s: string, n: number, ...a: (string | number)[]) => Promise<unknown>)(
      script,
      numKeys,
      ...args,
    ) as Promise<T>;
  }
}
