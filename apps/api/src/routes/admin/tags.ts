import type { FastifyPluginAsync } from 'fastify';
import { db, tags } from '@calatube/db';
import { eq, asc } from 'drizzle-orm';
import { toSlug } from '../../lib/slug.js';

export const adminTagsRoutes: FastifyPluginAsync = async (app) => {
  app.get('/', async () => db.select().from(tags).orderBy(asc(tags.name)));

  app.post('/', async (req, reply) => {
    const { name } = req.body as { name: string };
    const [row] = await db.insert(tags).values({ name, slug: toSlug(name) }).returning();
    return reply.status(201).send(row);
  });

  app.delete('/:id', async (req, reply) => {
    const id = Number((req.params as { id: string }).id);
    const [deleted] = await db.delete(tags).where(eq(tags.id, id)).returning();
    if (!deleted) return reply.status(404).send({ error: 'Không tìm thấy tag' });
    return { success: true };
  });
};
