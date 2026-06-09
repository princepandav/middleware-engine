import { Request, Response, NextFunction } from '../core/types';
import { HttpError } from '../utils/errors';

const findUserByApiKey = async (apiKey: string) => {
  if (apiKey === 'super-secret-key-123') {
    return { id: 'usr_9876', role: 'admin', plan: 'premium' };
  }
  return null;
};

export const authenticator = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const apiKey = req.headers['x-api-key'] || req.headers['authorization'];

    if (!apiKey) {
      throw new HttpError(401, 'Authentication required. Missing API Key.');
    }

    const user = await findUserByApiKey(apiKey as string);

    if (!user) {
      throw new HttpError(403, 'Invalid API Key.');
    }

    req.user = user;

    await next();
    
  } catch (err) {
    next(err instanceof Error ? err : new Error(String(err)));
  }
};