import type { FastifyInstance } from 'fastify';
import { db, tags } from '@calatube/db';
import { eq, like } from 'drizzle-orm';
import { invalidate } from '../../lib/redis.js';
import { makeSlug } from '../../lib/slug.js';

export default async function adminTagsRoutes(app: FastifyInstance) {
  app.get<{ Querystring: { q?: string } }>('/api/admin/tags', async (req) => {
    const q = req.query.q;
    return q
      ? db.select().from(tags).where(like(tags.name, `%${q}%`)).limit(20)
      : db.select().from(tags).orderBy(tags.name).limit(100);
  });

  app.post<{ Body: { name: string } }>('/api/admin/tags', async (req, reply) => {
    const { name } = req.body;
    const slug = makeSlug(name);
    try {
      const [{ id }] = await db.insert(tags).values({ name, slug }).$returningId();
      const [row] = await db.select().from(tags).where(eq(tags.id, id));
      reply.code(201);
      return row;
    } catch (err: any) {
      if (err.code === 'ER_DUP_ENTRY') return { error: 'Tag already exists' };
      throw err;
    }
  });

  app.delete<{ Params: { id: string } }>('/api/admin/tags/:id', async (req) => {
    await db.delete(tags).where(eq(tags.id, parseInt(req.params.id)));
    return { ok: true };
  });
}
