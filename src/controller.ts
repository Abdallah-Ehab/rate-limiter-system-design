import type { Request, Response, NextFunction } from 'express';
import type Algorithm from './algorithm.js';

export default class Controller {
  private algorithm: Algorithm;
  private keyExtractor: (req: Request) => string;

  constructor(algorithm: Algorithm, keyExtractor?: (req: Request) => string) {
    this.algorithm = algorithm;
    this.keyExtractor = keyExtractor ?? ((req) => req.ip ?? 'unknown');
  }

  public rateLimit(req: Request, res: Response, next: NextFunction): void {
    const key = this.keyExtractor(req);
    this.algorithm.execute(key).then((allowed) => {
      if (allowed) {
        next();
      } else {
        if (!res.headersSent) {
          res.set('X-RateLimit-Limit', this.algorithm.getLimit().toString());
          res.status(429).json({ message: 'Too many requests' });
        }
      }
    }).catch((err: unknown) => {
      console.error('[rate-limit] error:', err);
      if (!res.headersSent) {
        res.status(500).json({ message: 'Internal rate-limit error' });
      }
    });
  }
}
