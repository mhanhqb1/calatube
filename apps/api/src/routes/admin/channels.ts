import type { FastifyInstance } from 'fastify';
import { db, channels } from '@calatube/db';
import { eq } from 'drizzle-orm';
import { makeSlug } from '../../lib/slug.js';

export default async function adminChannelsRoutes(app: FastifyInstance) {
  app.get('/api/admin/channels', async () => db.select().from(channels).orderBy(channels.name));

  app.post<{ Body: { name: string; youtubeChannelId?: string; youtubeChannelUrl?: string; avatarUrl?: string; description?: string } }>(
    '/api/admin/channels',
    async (req, reply) => {
      const { name, ...rest } = req.body;
      const [{ id }] = await db.insert(channels).values({ name, slug: makeSlug(name), ...rest }).$returningId();
      const [row] = await db.select().from(channels).where(eq(channels.id, id));
      reply.code(201);
      return row;
    }
  );

  app.put<{ Params: { id: string }; Body: { name?: string; youtubeChannelId?: string; youtubeChannelUrl?: string; avatarUrl?: string; description?: string } }>(
    '/api/admin/channels/:id',
    async (req) => {
      const id = parseInt(req.params.id);
      const { name, ...rest } = req.body;
      const updates = { ...rest, ...(name ? { name, slug: makeSlug(name) } : {}) };
      await db.update(channels).set(updates).where(eq(channels.id, id));
      const [row] = await db.select().from(channels).where(eq(channels.id, id));
      return row;
    }
  );

  app.delete<{ Params: { id: string } }>('/api/admin/channels/:id', async (req) => {
    await db.delete(channels).where(eq(channels.id, parseInt(req.params.id)));
    return { ok: true };
  });
}
