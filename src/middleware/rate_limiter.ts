import type { RequestHandler } from 'express';
import TokenBucket from '../token_bucket.js';
import Controller from '../controller.js';
import type CacheClient from '../cache_client.js';

export interface RateLimiterOptions {
  limit: number;
  fillRate: number;
  cacheClient: CacheClient;
}

export default function createRateLimiter(opts: RateLimiterOptions): RequestHandler {
  const { limit, fillRate, cacheClient } = opts;
  const algorithm = new TokenBucket(cacheClient, limit, fillRate);
  const controller = new Controller(algorithm);

  return (req, res, next) => {
    controller.rateLimit(req, res, next);
  };
}
