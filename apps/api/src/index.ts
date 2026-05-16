import Fastify from 'fastify';
import cors from '@fastify/cors';
import videosRoutes from './routes/videos.js';
import seriesRoutes from './routes/series.js';
import genresRoutes from './routes/genres.js';
import searchRoutes from './routes/search.js';
import adminRoutes from './routes/admin/index.js';

const app = Fastify({ logger: true });

await app.register(cors, {
  origin: process.env.WEB_URL ?? 'http://localhost:5173',
  credentials: true,
});

await app.register(videosRoutes);
await app.register(seriesRoutes);
await app.register(genresRoutes);
await app.register(searchRoutes);
await app.register(adminRoutes);

app.get('/api/health', async () => ({ ok: true }));

const port = parseInt(process.env.API_PORT ?? '3000');
await app.listen({ port, host: '0.0.0.0' });
