import type { FastifyInstance } from 'fastify';
import { db, genres, videos, videoGenres, series, seriesGenres } from '@calatube/db';
import { eq, and } from 'drizzle-orm';
import { cached } from '../lib/redis.js';

export default async function genresRoutes(app: FastifyInstance) {
  app.get('/api/genres', async () => {
    return cached('genres:all', 300, () =>
      db.select().from(genres).orderBy(genres.sortOrder)
    );
  });

  app.get<{ Params: { slug: string }; Querystring: { page?: string } }>(
    '/api/genres/:slug',
    async (req, reply) => {
      const { slug } = req.params;
      const page = Math.max(1, parseInt(req.query.page ?? '1'));
      const limit = 20;
      const offset = (page - 1) * limit;

      return cached(`genre:${slug}:${page}`, 300, async () => {
        const [genre] = await db.select().from(genres).where(eq(genres.slug, slug));
        if (!genre) { reply.code(404); return { error: 'Genre not found' }; }

        const videoList = await db
          .select({
            id: videos.id, title: videos.title, slug: videos.slug,
            thumbnailUrl: videos.thumbnailUrl, type: videos.type,
            viewCount: videos.viewCount, publishedAt: videos.publishedAt,
          })
          .from(videos)
          .innerJoin(videoGenres, eq(videoGenres.videoId, videos.id))
          .where(and(eq(videoGenres.genreId, genre.id), eq(videos.status, 'published')))
          .orderBy(videos.publishedAt)
          .limit(limit)
          .offset(offset);

        return { genre, videos: videoList, page, limit };
      });
    }
  );
}
