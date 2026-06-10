import Algorithm from "./algorithm.js";
import type CacheClient from "./cache_client.js";
import { RedisClient } from "./redis_client.js";
import windowFixedCountLua from "./lua/window-fixed-count.js";

export class WindowFixedCount extends Algorithm {

    constructor(cacheClient: CacheClient, private limit: number, private timeWindow: number) {
        super(cacheClient);
    }

    public override async execute(key: string): Promise<boolean> {
        const now = Date.now();
        const timeStampRaw = await this.cacheClient.get(`${key}:refill`);
        const timeStamp = timeStampRaw ? Number(timeStampRaw) : null;
        const elapsedTime = now - (timeStamp ?? 0);

        if (elapsedTime > this.timeWindow) {
            await this.cacheClient.set(`${key}:refill`, now);
            await this.cacheClient.set(key, 0);
        } else {
            const tokensRaw = await this.cacheClient.get(key);
            const tokens = Number(tokensRaw ?? 0);
            if (tokens >= this.limit) {
                return false;
            }
            await this.cacheClient.set(key, tokens + 1);
        }
        return true;
    }

    public override getLimit(): number {
        return this.limit;
    }
}

export class WindowFixedCountLua extends Algorithm {

    constructor(cacheClient: RedisClient, private limit: number, private timeWindow: number) {
        super(cacheClient);
    }

    public override async execute(key: string): Promise<boolean> {
        const windowInMs = Math.max(1, this.timeWindow);

        const result = await (this.cacheClient as RedisClient).eval(
            windowFixedCountLua,
            [key],
            [this.limit.toString(), windowInMs.toString()]
        );

        return result === 1;
    }

    public override getLimit(): number {
        return this.limit;
    }
}
