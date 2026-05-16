import type { FastifyInstance } from 'fastify';
import { db, series, videos, genres, tags, seriesGenres, seriesTags } from '@calatube/db';
import { eq, and, desc } from 'drizzle-orm';
import { cached } from '../lib/redis.js';

export default async function seriesRoutes(app: FastifyInstance) {
  app.get<{ Querystring: { page?: string } }>('/api/series', async (req) => {
    const page = Math.max(1, parseInt(req.query.page ?? '1'));
    const limit = 20;
    const offset = (page - 1) * limit;
    return cached(`series:list:${page}`, 300, () =>
      db.select().from(series).orderBy(desc(series.createdAt)).limit(limit).offset(offset)
    );
  });

  app.get<{ Params: { slug: string } }>('/api/series/:slug', async (req, reply) => {
    const { slug } = req.params;
    return cached(`series:${slug}`, 600, async () => {
      const [ser] = await db.select().from(series).where(eq(series.slug, slug));
      if (!ser) { reply.code(404); return { error: 'Series not found' }; }

      const episodes = await db
        .select({
          id: videos.id, title: videos.title, slug: videos.slug,
          thumbnailUrl: videos.thumbnailUrl, seriesOrder: videos.seriesOrder,
          viewCount: videos.viewCount, youtubeId: videos.youtubeId, duration: videos.duration,
        })
        .from(videos)
        .where(and(eq(videos.seriesId, ser.id), eq(videos.status, 'published')))
        .orderBy(videos.seriesOrder);

      const genreList = await db
        .select({ id: genres.id, name: genres.name, slug: genres.slug, color: genres.color })
        .from(genres)
        .innerJoin(seriesGenres, eq(seriesGenres.genreId, genres.id))
        .where(eq(seriesGenres.seriesId, ser.id));

      const tagList = await db
        .select({ id: tags.id, name: tags.name, slug: tags.slug })
        .from(tags)
        .innerJoin(seriesTags, eq(seriesTags.tagId, tags.id))
        .where(eq(seriesTags.seriesId, ser.id));

      return { series: ser, episodes, genres: genreList, tags: tagList };
    });
  });
}
