import type { RequestHandler } from 'express';
import TokenBucket from '../token_bucket.js';
import Controller from '../controller.js';
import type CacheClient from '../cache_client.js';
import type Algorithm from '../algorithm.js';
import type {Request} from 'express'
export interface RateLimiterOptions {
  limit: number;
  fillRate: number;
  cacheClient: CacheClient;
  algorithm?: new (cacheClient: CacheClient, limit: number, fillRate: number) => Algorithm;
  keyExtractor?: (req: Request) => string;
}

export default function createRateLimiter(opts: RateLimiterOptions): RequestHandler {
  const { limit, fillRate, cacheClient, algorithm: AlgorithmClass, keyExtractor } = opts;
  const AlgorithmCtor = AlgorithmClass ?? TokenBucket;
  const algorithm = new AlgorithmCtor(cacheClient, limit, fillRate);
  const controller = new Controller(algorithm, keyExtractor);

  return (req, res, next) => {
    controller.rateLimit(req, res, next);
  };
}
