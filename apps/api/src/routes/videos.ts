import type { FastifyInstance } from 'fastify';
import { db, videos, series, channels, genres, tags, videoGenres, videoTags } from '@calatube/db';
import { eq, and, desc, ne, sql } from 'drizzle-orm';
import { cached, invalidate } from '../lib/redis.js';

export default async function videosRoutes(app: FastifyInstance) {
  // Latest videos for homepage
  app.get<{ Querystring: { limit?: string } }>('/api/videos', async (req) => {
    const limit = Math.min(40, parseInt(req.query.limit ?? '20'));
    return cached(`videos:latest:${limit}`, 300, async () => {
      const rows = await db
        .select({
          id: videos.id, title: videos.title, slug: videos.slug,
          thumbnailUrl: videos.thumbnailUrl, type: videos.type,
          viewCount: videos.viewCount, publishedAt: videos.publishedAt,
          duration: videos.duration, youtubeId: videos.youtubeId,
          seriesId: videos.seriesId, seriesOrder: videos.seriesOrder,
        })
        .from(videos)
        .where(eq(videos.status, 'published'))
        .orderBy(desc(videos.publishedAt))
        .limit(limit);
      return rows;
    });
  });

  // Single video detail
  app.get<{ Params: { slug: string } }>('/api/videos/:slug', async (req, reply) => {
    const { slug } = req.params;
    return cached(`video:${slug}`, 600, async () => {
      const [video] = await db
        .select()
        .from(videos)
        .where(and(eq(videos.slug, slug), eq(videos.status, 'published')));
      if (!video) { reply.code(404); return { error: 'Video not found' }; }

      const [channel] = video.channelId
        ? await db.select().from(channels).where(eq(channels.id, video.channelId))
        : [null];

      const [ser] = video.seriesId
        ? await db.select().from(series).where(eq(series.id, video.seriesId))
        : [null];

      const genreList = await db
        .select({ id: genres.id, name: genres.name, slug: genres.slug, color: genres.color })
        .from(genres)
        .innerJoin(videoGenres, eq(videoGenres.genreId, genres.id))
        .where(eq(videoGenres.videoId, video.id));

      const tagList = await db
        .select({ id: tags.id, name: tags.name, slug: tags.slug })
        .from(tags)
        .innerJoin(videoTags, eq(videoTags.tagId, tags.id))
        .where(eq(videoTags.videoId, video.id));

      // Episodes if series
      let episodes: typeof videos.$inferSelect[] = [];
      if (video.seriesId) {
        episodes = await db
          .select()
          .from(videos)
          .where(and(eq(videos.seriesId, video.seriesId), eq(videos.status, 'published')))
          .orderBy(videos.seriesOrder);
      }

      // Related videos (same genre, excluding current)
      const related = genreList.length
        ? await db
            .select({
              id: videos.id, title: videos.title, slug: videos.slug,
              thumbnailUrl: videos.thumbnailUrl, type: videos.type,
              viewCount: videos.viewCount, youtubeId: videos.youtubeId,
            })
            .from(videos)
            .innerJoin(videoGenres, eq(videoGenres.videoId, videos.id))
            .where(
              and(
                eq(videoGenres.genreId, genreList[0].id),
                eq(videos.status, 'published'),
                ne(videos.id, video.id)
              )
            )
            .orderBy(desc(videos.publishedAt))
            .limit(8)
        : [];

      return { video, channel, series: ser, genres: genreList, tags: tagList, episodes, related };
    });
  });

  // Increment view count via Redis counter (batch-friendly)
  app.post<{ Params: { id: string } }>('/api/videos/:id/view', async (req) => {
    const id = parseInt(req.params.id);
    await db
      .update(videos)
      .set({ viewCount: sql`${videos.viewCount} + 1` })
      .where(eq(videos.id, id));
    return { ok: true };
  });
}
