import { describe, beforeEach, it, expect, jest } from '@jest/globals';
import MockCacheClient from './mock_cache_client.js';
import TokenBucket from '../token_bucket.js';
import type { Request } from 'express';

describe('TokenBucket unit test', () => {
  let mockCacheClient: MockCacheClient;
  let tokenBucket: TokenBucket;

  beforeEach(() => {
    mockCacheClient = new MockCacheClient();
    tokenBucket = new TokenBucket(mockCacheClient, 5, 3);
  });

  it('should allow requests when the bucket is not empty', async () => {
    const result = await tokenBucket.execute('192.168.1.1');
    expect(result).toBe(true);
  });

  it('should drop requests when the limit is exceeded', async () => {
    for (let i = 0; i < 5; i++) {
      await tokenBucket.execute('192.168.1.2');
    }

    const result = await tokenBucket.execute('192.168.1.2');
    expect(result).toBe(false);
  });

  it('should refill tokens over time', async () => {
    jest.useFakeTimers();

    for (let i = 0; i < 5; i++) {
      await tokenBucket.execute('192.168.1.3');
    }

    let blockedResult = await tokenBucket.execute('192.168.1.3');
    expect(blockedResult).toBe(false);

    jest.advanceTimersByTime(2000);

    let allowedResult = await tokenBucket.execute('192.168.1.3');
    expect(allowedResult).toBe(true);

    jest.useRealTimers();
  });
});



import request from 'supertest';
import express from 'express';
import createRateLimiter from '../middleware/rate_limiter.js';

describe('Rate Limiter Middleware Integration', () => {
  let app: express.Express;
  let mockCache: MockCacheClient;

  beforeEach(() => {
    // 1. Set up a fresh mock cache and Express app for every test
    mockCache = new MockCacheClient();
    app = express();

    // 2. Create the rate limiter middleware (Limit: 2 requests)
    const rateLimiterMiddleware = createRateLimiter({
      limit: 2,
      fillRate: 1,
      cacheClient: mockCache
    });

    // 3. Attach it to a dummy route
    app.use('/api', rateLimiterMiddleware);

    app.get('/api/data', (req, res) => {
      res.status(200).json({ message: 'Success!' });
    });
  });

  it('should allow requests under the limit and return 200 OK', async () => {
    // Fire the first request
    const response1 = await request(app).get('/api/data');
    expect(response1.status).toBe(200);

    // Fire the second request
    const response2 = await request(app).get('/api/data');
    expect(response2.status).toBe(200);
  });

  it('should block requests over the limit and return 429 Too Many Requests', async () => {
    // Use up our 2 allowed requests
    await request(app).get('/api/data');
    await request(app).get('/api/data');

    // The 3rd request should be blocked by the middleware
    const blockedResponse = await request(app).get('/api/data');
    
    // Assert the status code
    expect(blockedResponse.status).toBe(429);
    
    // Assert the body
    expect(blockedResponse.body.message).toBe('Too many requests');
    
    // Assert the custom header you wrote!
    expect(blockedResponse.headers['x-ratelimit-limit']).toBe('2');
  });
});