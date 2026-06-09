import { Request, Response, NextFunction } from '../core/types';
import { HttpError } from '../utils/errors';

interface RateLimitRecord {
  count: number;
  resetAt: number;
}
const store = new Map<string, RateLimitRecord>();

const WINDOW_MS = 60 * 1000;
const MAX_REQUESTS = 100;

export const rateLimiter = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  const identifier = req.user?.id || req.headers['x-forwarded-for'] || 'anonymous';
  const now = Date.now();

  let record = store.get(identifier);

  if (!record || now > record.resetAt) {
    record = { count: 0, resetAt: now + WINDOW_MS };
  }

  record.count += 1;
  store.set(identifier, record);

  if (record.count > MAX_REQUESTS) {
    const retryAfterSeconds = Math.ceil((record.resetAt - now) / 1000);

    if (res.headers) {
      res.headers['Retry-After'] = retryAfterSeconds.toString();
      res.headers['X-RateLimit-Limit'] = MAX_REQUESTS.toString();
      res.headers['X-RateLimit-Remaining'] = '0';
    }
    return next(new HttpError(429, `Too Many Requests. Try again in ${retryAfterSeconds}s.`));
  }

  await next();
};