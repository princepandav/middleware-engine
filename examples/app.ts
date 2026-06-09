import * as http from 'http';
import { Pipeline, Request, Response, middlewares, HttpError } from '../src';

const app = new Pipeline();

app.use(middlewares.logger);
app.use(middlewares.authenticator);
app.use(middlewares.rateLimiter);

app.use(async (req: Request, res: Response) => {
  res.status(200).send({
    success: true,
    message: 'Welcome to the secure API!',
    user: req.user, 
  });
});

app.use((err: Error, req: Request, res: Response, next) => {
  console.error('[Global Error Guard]', err.message);
  
  if (err instanceof HttpError) {
    res.status(err.statusCode).send({ error: err.message });
  } else {
    res.status(500).send({ error: 'Internal Server Error' });
  }
});

const server = http.createServer((nodeReq: http.IncomingMessage, nodeRes: http.ServerResponse) => {
  const req: Request = {
    path: nodeReq.url || '/',
    method: nodeReq.method || 'GET',
    headers: nodeReq.headers as Record<string, string>,
  };

  const res: Response = {
    statusCode: 200,
    headers: {},
    data: null,
    status(code: number) {
      this.statusCode = code;
      return this; 
    },
    send(data: any) {
      const finalHeaders = { 
        'Content-Type': 'application/json', 
        ...this.headers 
      };
      nodeRes.writeHead(this.statusCode, finalHeaders);
      nodeRes.end(JSON.stringify(data));
    }
  };

  app.execute(req, res).catch(err => {
    nodeRes.writeHead(500);
    nodeRes.end('Fatal Server Error');
  });
});

const PORT = 3000;
server.listen(PORT, () => {
  console.log(`...Custom Engine running on http://localhost:${PORT}`);
});