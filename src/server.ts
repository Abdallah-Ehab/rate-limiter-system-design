import 'dotenv/config';
import express from 'express';
import { RedisClient, redisInstance } from './redis_client.js';
import type CacheClient from './cache_client.js';
import createRateLimiter from './middleware/rate_limiter.js';

const app = express();

const cacheClient: CacheClient = new RedisClient(redisInstance);

app.use('/api', createRateLimiter({
  limit: 100,
  fillRate: 3,
  cacheClient,
}));

app.get('/', (req, res) => {
  return res.status(200).send('your request has been fulfilled');
});

export default app;
