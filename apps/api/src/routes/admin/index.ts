import type { FastifyInstance } from 'fastify';
import adminVideosRoutes from './videos.js';
import adminSeriesRoutes from './series.js';
import adminGenresRoutes from './genres.js';
import adminChannelsRoutes from './channels.js';
import adminTagsRoutes from './tags.js';

export default async function adminRoutes(app: FastifyInstance) {
  app.addHook('preHandler', app.authenticate);
  app.addHook('preHandler', app.authorizeAdmin);

  await app.register(adminVideosRoutes);
  await app.register(adminSeriesRoutes);
  await app.register(adminGenresRoutes);
  await app.register(adminChannelsRoutes);
  await app.register(adminTagsRoutes);
}
