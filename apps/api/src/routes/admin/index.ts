import type { FastifyPluginAsync } from 'fastify';
import { adminVideosRoutes } from './videos.js';
import { adminSeriesRoutes } from './series.js';
import { adminGenresRoutes } from './genres.js';
import { adminChannelsRoutes } from './channels.js';
import { adminTagsRoutes } from './tags.js';

export const adminRoutes: FastifyPluginAsync = async (app) => {
  await app.register(adminVideosRoutes,   { prefix: '/videos' });
  await app.register(adminSeriesRoutes,   { prefix: '/series' });
  await app.register(adminGenresRoutes,   { prefix: '/genres' });
  await app.register(adminChannelsRoutes, { prefix: '/channels' });
  await app.register(adminTagsRoutes,     { prefix: '/tags' });
};
