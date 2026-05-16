import type { FastifyPluginAsync } from 'fastify';
import { db, series, seriesGenres, seriesTags } from '@calatube/db';
import { eq, desc } from 'drizzle-orm';
import { invalidate } from '../../lib/redis.js';
import { toSlug } from '../../lib/slug.js';

export const adminSeriesRoutes: FastifyPluginAsync = async (app) => {
  app.get('/', async (req) => {
    const { page = '1', limit = '50' } = req.query as Record<string, string>;
    const offset = (Number(page) - 1) * Number(limit);
    return db.select().from(series).orderBy(desc(series.createdAt)).limit(Number(limit)).offset(offset);
  });

  app.post('/', async (req, reply) => {
    const body = req.body as {
      title: string;
      description?: string;
      thumbnailUrl?: string;
      status?: 'ongoing' | 'completed';
      genreIds?: number[];
      tagIds?: number[];
    };

    const slug = toSlug(body.title);
    const [row] = await db.insert(series).values({
      title:        body.title,
      slug,
      description:  body.description,
      thumbnailUrl: body.thumbnailUrl,
      status:       body.status ?? 'ongoing',
    }).returning();

    if (body.genreIds?.length) {
      await db.insert(seriesGenres).values(body.genreIds.map((gId) => ({ seriesId: row.id, genreId: gId })));
    }
    if (body.tagIds?.length) {
      await db.insert(seriesTags).values(body.tagIds.map((tId) => ({ seriesId: row.id, tagId: tId })));
    }

    await invalidate('series:list:1:20:');
    return reply.status(201).send(row);
  });

  app.patch('/:id', async (req, reply) => {
    const id = Number((req.params as { id: string }).id);
    const body = req.body as Partial<typeof series.$inferInsert> & {
      genreIds?: number[];
      tagIds?: number[];
    };
    const { genreIds, tagIds, ...fields } = body;

    const [updated] = await db
      .update(series)
      .set({ ...fields, updatedAt: new Date() })
      .where(eq(series.id, id))
      .returning();
    if (!updated) return reply.status(404).send({ error: 'Không tìm thấy series' });

    if (genreIds !== undefined) {
      await db.delete(seriesGenres).where(eq(seriesGenres.seriesId, id));
      if (genreIds.length) {
        await db.insert(seriesGenres).values(genreIds.map((gId) => ({ seriesId: id, genreId: gId })));
      }
    }
    if (tagIds !== undefined) {
      await db.delete(seriesTags).where(eq(seriesTags.seriesId, id));
      if (tagIds.length) {
        await db.insert(seriesTags).values(tagIds.map((tId) => ({ seriesId: id, tagId: tId })));
      }
    }

    await invalidate(`series:${updated.slug}`, 'series:list:1:20:');
    return updated;
  });

  app.delete('/:id', async (req, reply) => {
    const id = Number((req.params as { id: string }).id);
    const [deleted] = await db.delete(series).where(eq(series.id, id)).returning();
    if (!deleted) return reply.status(404).send({ error: 'Không tìm thấy series' });
    await invalidate(`series:${deleted.slug}`, 'series:list:1:20:');
    return { success: true };
  });
};
