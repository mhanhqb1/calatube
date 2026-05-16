import Fastify from 'fastify';
import cors from '@fastify/cors';
import cookie from '@fastify/cookie';
import { registerAuth } from './lib/auth.js';
import videosRoutes from './routes/videos.js';
import seriesRoutes from './routes/series.js';
import genresRoutes from './routes/genres.js';
import searchRoutes from './routes/search.js';
import adminRoutes from './routes/admin/index.js';
import authRoutes from './routes/auth.js';
import userRoutes from './routes/user.js';

const app = Fastify({ logger: true });

await app.register(cors, {
  origin: process.env.WEB_URL ?? 'http://localhost:5173',
  credentials: true,
});

await app.register(cookie);
registerAuth(app);

await app.register(videosRoutes);
await app.register(seriesRoutes);
await app.register(genresRoutes);
await app.register(searchRoutes);
await app.register(adminRoutes);
await app.register(authRoutes);
await app.register(userRoutes);

app.get('/api/health', async () => ({ ok: true }));

const port = parseInt(process.env.API_PORT ?? '3000');
await app.listen({ port, host: '0.0.0.0' });
