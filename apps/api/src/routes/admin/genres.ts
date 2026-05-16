import type { FastifyInstance } from 'fastify';
import { db, genres } from '@calatube/db';
import { eq } from 'drizzle-orm';
import { invalidate } from '../../lib/redis.js';
import { makeSlug } from '../../lib/slug.js';

export default async function adminGenresRoutes(app: FastifyInstance) {
  app.get('/api/admin/genres', async () => db.select().from(genres).orderBy(genres.sortOrder));

  app.post<{ Body: { name: string; description?: string; color?: string; icon?: string; sortOrder?: number } }>(
    '/api/admin/genres',
    async (req, reply) => {
      const { name, description, color, icon, sortOrder } = req.body;
      const slug = makeSlug(name);
      const [{ id }] = await db.insert(genres).values({ name, slug, description, color, icon, sortOrder: sortOrder ?? 0 }).$returningId();
      const [row] = await db.select().from(genres).where(eq(genres.id, id));
      await invalidate('genres:all');
      reply.code(201);
      return row;
    }
  );

  app.put<{ Params: { id: string }; Body: { name?: string; description?: string; color?: string; icon?: string; sortOrder?: number } }>(
    '/api/admin/genres/:id',
    async (req) => {
      const id = parseInt(req.params.id);
      const { name, ...rest } = req.body;
      const updates = { ...rest, ...(name ? { name, slug: makeSlug(name) } : {}) };
      await db.update(genres).set(updates).where(eq(genres.id, id));
      const [row] = await db.select().from(genres).where(eq(genres.id, id));
      await invalidate('genres:all');
      return row;
    }
  );

  app.delete<{ Params: { id: string } }>('/api/admin/genres/:id', async (req) => {
    const id = parseInt(req.params.id);
    await db.delete(genres).where(eq(genres.id, id));
    await invalidate('genres:all');
    return { ok: true };
  });
}
