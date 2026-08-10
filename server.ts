import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
dotenv.config();

const app = express();
const PORT = 3000;

// Configuración y estructura del Rate Limiter global
interface RateLimitRecord {
  count: number;
  resetTime: number;
}

const rateLimitMap = new Map<string, RateLimitRecord>();
const WINDOW_MS = 60 * 1000; // Ventana de 1 minuto
const MAX_REQUESTS = 120;    // Máximo 120 peticiones por minuto por IP

// Middleware de Rate Limiting
const rateLimiter = (req: express.Request, res: express.Response, next: express.NextFunction) => {
  // En desarrollo, omitir el rate limiting para evitar bloqueos por carga dinámica de módulos de Vite
  if (process.env.NODE_ENV !== 'production') {
    return next();
  }

  // Extrae la IP real del cliente considerando proxies/reverse-proxies
  const ip = (req.headers['x-forwarded-for'] as string)?.split(',')[0].trim() || req.socket.remoteAddress || 'unknown';
  const now = Date.now();
  const record = rateLimitMap.get(ip);

  if (!record) {
    rateLimitMap.set(ip, {
      count: 1,
      resetTime: now + WINDOW_MS,
    });
    res.setHeader('X-RateLimit-Limit', MAX_REQUESTS);
    res.setHeader('X-RateLimit-Remaining', MAX_REQUESTS - 1);
    res.setHeader('X-RateLimit-Reset', Math.ceil((now + WINDOW_MS) / 1000));
    return next();
  }

  if (now > record.resetTime) {
    record.count = 1;
    record.resetTime = now + WINDOW_MS;
    rateLimitMap.set(ip, record);

    res.setHeader('X-RateLimit-Limit', MAX_REQUESTS);
    res.setHeader('X-RateLimit-Remaining', MAX_REQUESTS - 1);
    res.setHeader('X-RateLimit-Reset', Math.ceil(record.resetTime / 1000));
    return next();
  }

  record.count++;
  const remaining = Math.max(0, MAX_REQUESTS - record.count);
  res.setHeader('X-RateLimit-Limit', MAX_REQUESTS);
  res.setHeader('X-RateLimit-Remaining', remaining);
  res.setHeader('X-RateLimit-Reset', Math.ceil(record.resetTime / 1000));

  if (record.count > MAX_REQUESTS) {
    console.warn(`[RateLimit] IP ${ip} excedió el límite de peticiones (${record.count}/${MAX_REQUESTS})`);
    res.setHeader('Retry-After', Math.ceil((record.resetTime - now) / 1000));
    res.status(429).json({
      error: 'Too Many Requests',
      message: 'Has excedido el límite de peticiones permitido para proteger el servidor de abusos. Por favor, intenta de nuevo en un minuto.',
      retryAfterSeconds: Math.ceil((record.resetTime - now) / 1000),
    });
    return;
  }

  next();
};

// Limpieza periódica de registros de IP expirados cada 5 minutos para evitar fugas de memoria
setInterval(() => {
  const now = Date.now();
  for (const [ip, record] of rateLimitMap.entries()) {
    if (now > record.resetTime) {
      rateLimitMap.delete(ip);
    }
  }
}, 5 * 60 * 1000).unref();

app.use(rateLimiter);
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

async function run() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
    console.log('Vite middleware mounted on Express development server.');
  } else {
    const distPath = __dirname;
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
    console.log('Production static handler registered for React app folder.');
  }
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server fully operative on http://localhost:${PORT} [Node: CJS bundle compliant]`);
  });
}

run().catch((err) => {
  console.error('Fatal failure operating fullstack school ERP backend:', err);
});
