export interface Request {
  path: string;
  headers: Record<string, string>;
  method: string;
  body?: any;
  [key: string]: any; 
}

export interface Response {
  statusCode: number;
  headers: Record<string, string>;
  data: any;
  status(code: number): this;
  send(data: any): void;
}
export type NextFunction = (err?: Error | string) => void;

export type Middleware = (req: Request, res: Response, next: NextFunction) => void | Promise<void>;

export type ErrorMiddleware = (err: Error, req: Request, res: Response, next: NextFunction) => void | Promise<void>;
export type AnyMiddleware = Middleware | ErrorMiddleware;