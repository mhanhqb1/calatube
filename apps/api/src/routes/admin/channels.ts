import type { FastifyPluginAsync } from 'fastify';
import { db, channels } from '@calatube/db';
import { eq } from 'drizzle-orm';
import { toSlug } from '../../lib/slug.js';

export const adminChannelsRoutes: FastifyPluginAsync = async (app) => {
  app.get('/', async () => db.select().from(channels));

  app.post('/', async (req, reply) => {
    const body = req.body as {
      name: string;
      youtubeChannelId?: string;
      youtubeChannelUrl?: string;
      avatarUrl?: string;
      description?: string;
    };
    const [row] = await db.insert(channels).values({
      name:              body.name,
      slug:              toSlug(body.name),
      youtubeChannelId:  body.youtubeChannelId,
      youtubeChannelUrl: body.youtubeChannelUrl,
      avatarUrl:         body.avatarUrl,
      description:       body.description,
    }).returning();
    return reply.status(201).send(row);
  });

  app.patch('/:id', async (req, reply) => {
    const id = Number((req.params as { id: string }).id);
    const body = req.body as Partial<typeof channels.$inferInsert>;
    const [updated] = await db.update(channels).set(body).where(eq(channels.id, id)).returning();
    if (!updated) return reply.status(404).send({ error: 'Không tìm thấy kênh' });
    return updated;
  });

  app.delete('/:id', async (req, reply) => {
    const id = Number((req.params as { id: string }).id);
    const [deleted] = await db.delete(channels).where(eq(channels.id, id)).returning();
    if (!deleted) return reply.status(404).send({ error: 'Không tìm thấy kênh' });
    return { success: true };
  });
};
