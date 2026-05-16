import type { FastifyPluginAsync } from 'fastify';
import { db, channels } from '@calatube/db';
import { asc } from 'drizzle-orm';

export const channelsRoutes: FastifyPluginAsync = async (app) => {
  app.get('/', async () =>
    db.select().from(channels).orderBy(asc(channels.name))
  );
};
