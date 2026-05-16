import type { FastifyInstance } from 'fastify';
import { db, series, seriesGenres, seriesTags } from '@calatube/db';
import { eq } from 'drizzle-orm';
import { invalidate } from '../../lib/redis.js';
import { makeSlug } from '../../lib/slug.js';

export default async function adminSeriesRoutes(app: FastifyInstance) {
  app.get('/api/admin/series', async () =>
    db.select().from(series).orderBy(series.createdAt)
  );

  app.post<{
    Body: {
      title: string; description?: string; thumbnailUrl?: string;
      status?: string; genreIds?: number[]; tagIds?: number[];
    };
  }>('/api/admin/series', async (req, reply) => {
    const { title, description, thumbnailUrl, status, genreIds = [], tagIds = [] } = req.body;
    const slug = makeSlug(title);
    const [{ id: seriesId }] = await db.insert(series).values({ title, slug, description, thumbnailUrl, status: status ?? 'ongoing' }).$returningId();

    if (genreIds.length) await db.insert(seriesGenres).values(genreIds.map((g) => ({ seriesId, genreId: g })));
    if (tagIds.length)   await db.insert(seriesTags).values(tagIds.map((t) => ({ seriesId, tagId: t })));

    const [row] = await db.select().from(series).where(eq(series.id, seriesId));
    await invalidate('series:list:1');
    reply.code(201);
    return row;
  });

  app.put<{
    Params: { id: string };
    Body: { title?: string; description?: string; thumbnailUrl?: string; status?: string; genreIds?: number[]; tagIds?: number[] };
  }>('/api/admin/series/:id', async (req) => {
    const id = parseInt(req.params.id);
    const { title, genreIds, tagIds, ...rest } = req.body;
    const updates = { ...rest, updatedAt: new Date(), ...(title ? { title, slug: makeSlug(title) } : {}) };
    await db.update(series).set(updates).where(eq(series.id, id));
    const [row] = await db.select().from(series).where(eq(series.id, id));

    if (genreIds !== undefined) {
      await db.delete(seriesGenres).where(eq(seriesGenres.seriesId, id));
      if (genreIds.length) await db.insert(seriesGenres).values(genreIds.map((g) => ({ seriesId: id, genreId: g })));
    }
    if (tagIds !== undefined) {
      await db.delete(seriesTags).where(eq(seriesTags.seriesId, id));
      if (tagIds.length) await db.insert(seriesTags).values(tagIds.map((t) => ({ seriesId: id, tagId: t })));
    }

    await invalidate(`series:${row.slug}`, 'series:list:1');
    return row;
  });

  app.delete<{ Params: { id: string } }>('/api/admin/series/:id', async (req) => {
    const id = parseInt(req.params.id);
    const [row] = await db.select().from(series).where(eq(series.id, id));
    await db.delete(series).where(eq(series.id, id));
    if (row) await invalidate(`series:${row.slug}`, 'series:list:1');
    return { ok: true };
  });
}
