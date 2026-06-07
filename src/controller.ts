import type { Request, Response, NextFunction } from 'express';
import type Algorithm from './algorithm.js';

export default class Controller {
  private algorithm: Algorithm;

  constructor(algorithm: Algorithm) {
    this.algorithm = algorithm;
  }

  public rateLimit(req: Request, res: Response, next: NextFunction): void {
    this.algorithm.execute(req).then((allowed) => {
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
