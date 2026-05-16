import Fastify from 'fastify';
import cors from '@fastify/cors';
import cookie from '@fastify/cookie';
import jwt from '@fastify/jwt';
import { videosRoutes } from './routes/videos.js';
import { seriesRoutes } from './routes/series.js';
import { genresRoutes } from './routes/genres.js';
import { channelsRoutes } from './routes/channels.js';
import { searchRoutes } from './routes/search.js';
import { adminRoutes } from './routes/admin/index.js';
import { authRoutes } from './routes/auth.js';
import { favoritesRoutes } from './routes/favorites.js';
import { historyRoutes } from './routes/history.js';
import { followsRoutes } from './routes/follows.js';
import { commentsRoutes } from './routes/comments.js';
import { registerAuth } from './lib/auth.js';

const app = Fastify({ logger: true });

await app.register(cors, {
  origin: process.env.WEB_URL || 'http://localhost:5173',
  credentials: true,
});

await app.register(cookie);
await app.register(jwt, {
  secret: process.env.JWT_SECRET || 'calatube-dev-secret-change-in-production',
});

registerAuth(app);

// Public routes
await app.register(videosRoutes,   { prefix: '/api/videos' });
await app.register(seriesRoutes,   { prefix: '/api/series' });
await app.register(genresRoutes,   { prefix: '/api/genres' });
await app.register(channelsRoutes, { prefix: '/api/channels' });
await app.register(searchRoutes,   { prefix: '/api/search' });
await app.register(commentsRoutes, { prefix: '/api/comments' });

// Auth routes
await app.register(authRoutes, { prefix: '/api/auth' });

// Protected user routes
await app.register(favoritesRoutes, { prefix: '/api/favorites' });
await app.register(historyRoutes,   { prefix: '/api/history' });
await app.register(followsRoutes,   { prefix: '/api/follows' });

// Admin routes
await app.register(adminRoutes, { prefix: '/api/admin' });

app.get('/api/health', async () => ({ status: 'ok' }));

const port = Number(process.env.API_PORT) || 3000;
const host = process.env.API_HOST || '0.0.0.0';

await app.listen({ port, host });
