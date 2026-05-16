import type { FastifyPluginAsync } from 'fastify';
import { db, genres, videos, videoGenres } from '@calatube/db';
import { eq, desc, asc } from 'drizzle-orm';
import { cached } from '../lib/redis.js';

export const genresRoutes: FastifyPluginAsync = async (app) => {
  // GET /api/genres
  app.get('/', async () => {
    return cached('genres:list', 300, async () =>
      db.select().from(genres).orderBy(asc(genres.sortOrder))
    );
  });

  // GET /api/genres/:slug/videos
  app.get('/:slug/videos', async (req, reply) => {
    const { slug } = req.params as { slug: string };
    const { page = '1', limit = '20' } = req.query as Record<string, string>;
    const offset = (Number(page) - 1) * Number(limit);

    const [genre] = await db.select().from(genres).where(eq(genres.slug, slug));
    if (!genre) return reply.status(404).send({ error: 'Thể loại không tồn tại' });

    const cacheKey = `genres:${slug}:videos:${page}`;
    return cached(cacheKey, 300, async () =>
      db
        .select({
          id:           videos.id,
          title:        videos.title,
          slug:         videos.slug,
          thumbnailUrl: videos.thumbnailUrl,
          type:         videos.type,
          viewCount:    videos.viewCount,
          publishedAt:  videos.publishedAt,
        })
        .from(videos)
        .innerJoin(videoGenres, eq(videoGenres.videoId, videos.id))
        .where(eq(videoGenres.genreId, genre.id))
        .orderBy(desc(videos.publishedAt))
        .limit(Number(limit))
        .offset(offset)
    );
  });
};
