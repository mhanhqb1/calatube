import type { FastifyPluginAsync } from 'fastify';
import { db, series, videos, genres, seriesGenres, tags, seriesTags } from '@calatube/db';
import { eq, desc } from 'drizzle-orm';
import { cached } from '../lib/redis.js';

export const seriesRoutes: FastifyPluginAsync = async (app) => {
  // GET /api/series — danh sách series
  app.get('/', async (req) => {
    const { page = '1', limit = '20', status } = req.query as Record<string, string>;
    const offset = (Number(page) - 1) * Number(limit);

    const cacheKey = `series:list:${page}:${limit}:${status || ''}`;
    return cached(cacheKey, 300, async () => {
      const rows = await db
        .select()
        .from(series)
        .orderBy(desc(series.updatedAt))
        .limit(Number(limit))
        .offset(offset);
      return rows;
    });
  });

  // GET /api/series/:slug — chi tiết series + danh sách tập
  app.get('/:slug', async (req, reply) => {
    const { slug } = req.params as { slug: string };

    const cacheKey = `series:${slug}`;
    const result = await cached(cacheKey, 600, async () => {
      const [row] = await db.select().from(series).where(eq(series.slug, slug));
      if (!row) return null;

      const [seriesGenreRows, seriesTagRows, episodes] = await Promise.all([
        db
          .select({ id: genres.id, name: genres.name, slug: genres.slug, color: genres.color })
          .from(seriesGenres)
          .innerJoin(genres, eq(seriesGenres.genreId, genres.id))
          .where(eq(seriesGenres.seriesId, row.id)),
        db
          .select({ id: tags.id, name: tags.name, slug: tags.slug })
          .from(seriesTags)
          .innerJoin(tags, eq(seriesTags.tagId, tags.id))
          .where(eq(seriesTags.seriesId, row.id)),
        db
          .select({
            id:           videos.id,
            title:        videos.title,
            slug:         videos.slug,
            seriesOrder:  videos.seriesOrder,
            thumbnailUrl: videos.thumbnailUrl,
            viewCount:    videos.viewCount,
          })
          .from(videos)
          .where(eq(videos.seriesId, row.id))
          .orderBy(videos.seriesOrder),
      ]);

      return { ...row, genres: seriesGenreRows, tags: seriesTagRows, episodes };
    });

    if (!result) return reply.status(404).send({ error: 'Không tìm thấy series' });
    return result;
  });
};
