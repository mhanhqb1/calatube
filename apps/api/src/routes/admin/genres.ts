import type { FastifyPluginAsync } from 'fastify';
import { db, genres } from '@calatube/db';
import { eq } from 'drizzle-orm';
import { invalidate } from '../../lib/redis.js';
import { toSlug } from '../../lib/slug.js';

export const adminGenresRoutes: FastifyPluginAsync = async (app) => {
  app.get('/', async () => db.select().from(genres));

  app.post('/', async (req, reply) => {
    const body = req.body as {
      name: string;
      description?: string;
      color?: string;
      icon?: string;
      sortOrder?: number;
    };
    const [row] = await db.insert(genres).values({
      name:        body.name,
      slug:        toSlug(body.name),
      description: body.description,
      color:       body.color,
      icon:        body.icon,
      sortOrder:   body.sortOrder ?? 0,
    }).returning();
    await invalidate('genres:list');
    return reply.status(201).send(row);
  });

  app.patch('/:id', async (req, reply) => {
    const id = Number((req.params as { id: string }).id);
    const body = req.body as Partial<typeof genres.$inferInsert>;
    const [updated] = await db.update(genres).set(body).where(eq(genres.id, id)).returning();
    if (!updated) return reply.status(404).send({ error: 'Không tìm thấy thể loại' });
    await invalidate('genres:list');
    return updated;
  });

  app.delete('/:id', async (req, reply) => {
    const id = Number((req.params as { id: string }).id);
    const [deleted] = await db.delete(genres).where(eq(genres.id, id)).returning();
    if (!deleted) return reply.status(404).send({ error: 'Không tìm thấy thể loại' });
    await invalidate('genres:list');
    return { success: true };
  });
};
