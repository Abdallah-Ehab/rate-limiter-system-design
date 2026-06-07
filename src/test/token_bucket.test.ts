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
    const fakeReq = { ip: '192.168.1.1' } as Request;

    const result = await tokenBucket.execute(fakeReq);

    expect(result).toBe(true);
  });

  it('should drop requests when the limit is exceeded', async () => {
    const fakeReq = { ip: '192.168.1.2' } as Request;

    for (let i = 0; i < 5; i++) {
      await tokenBucket.execute(fakeReq);
    }

    const result = await tokenBucket.execute(fakeReq);

    expect(result).toBe(false);
  });

  it('should refill tokens over time', async () => {
    // 1. Tell Jest to take over the system clock
    jest.useFakeTimers();

    const fakeReq = { ip: '192.168.1.3' } as any;

    // 2. Drain the bucket (use all 5 tokens)
    for (let i = 0; i < 5; i++) {
      await tokenBucket.execute(fakeReq);
    }

    // 3. Confirm the bucket is currently empty
    let blockedResult = await tokenBucket.execute(fakeReq);
    expect(blockedResult).toBe(false);

    // 4. TIME TRAVEL! Fast-forward exactly 2 seconds.
    // Since our fill rate is 1 token/sec, we should get 2 tokens back.
    jest.advanceTimersByTime(2000);

    // 5. The next request should now succeed!
    let allowedResult = await tokenBucket.execute(fakeReq);
    expect(allowedResult).toBe(true);

    // 6. Give the clock back to the normal system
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