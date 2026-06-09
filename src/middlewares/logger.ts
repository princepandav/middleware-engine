import { Request, Response, NextFunction } from '../core/types';

export const logger = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  const timestamp = new Date().toISOString();
  const method = req.method.toUpperCase();
  const path = req.path;

  console.log(`[${timestamp}] incoming ${method} ${path}`);

  const start = performance.now();

  try {
    await next(); 
  } finally {
    const duration = (performance.now() - start).toFixed(2);
    console.log(`[${timestamp}] completed ${method} ${path} in ${duration}ms`);
  }
};