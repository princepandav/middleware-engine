import { Request, Response, AnyMiddleware, Middleware, ErrorMiddleware } from './types';

export class Pipeline {
  private stack: AnyMiddleware[] = [];

  public use(middleware: AnyMiddleware): this {
    if (typeof middleware !== 'function') {
      throw new TypeError('Middleware must be a function!');
    }
    this.stack.push(middleware);
    return this; 
  }

  public async execute(req: Request, res: Response): Promise<void> {
    let lastCalledIndex = -1;

    const dispatch = async (currentIndex: number, currentError?: Error | string): Promise<void> => {

      if (currentIndex <= lastCalledIndex) {
        throw new Error('next() called multiple times within the same middleware step.');
      }
      lastCalledIndex = currentIndex;

      if (currentIndex === this.stack.length) {
        if (currentError) {
          console.error('[Unhandled Pipeline Error]:', currentError);
          res.status(500).send({ error: 'Internal Server Error' });
        }
        return; 
      }

      const middleware = this.stack[currentIndex];

      const nextFn = (err?: Error | string) => dispatch(currentIndex + 1, err);

      try {
        const isErrorMiddleware = middleware.length === 4;

        if (currentError) {
          if (isErrorMiddleware) {
            await Promise.resolve((middleware as ErrorMiddleware)(
              currentError instanceof Error ? currentError : new Error(currentError), 
              req, 
              res, 
              nextFn
            ));
          } else {
            return dispatch(currentIndex + 1, currentError);
          }
        } else {

          if (!isErrorMiddleware) {
            await Promise.resolve((middleware as Middleware)(req, res, nextFn));
          } else {
            return dispatch(currentIndex + 1);
          }
        }
      } catch (err) {

        const errorToPass = err instanceof Error ? err : new Error(String(err));
        return dispatch(currentIndex + 1, errorToPass);
      }
    };

    await dispatch(0);
  }
}