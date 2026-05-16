import type { FastifyPluginAsync } from 'fastify';
import { db, videos, series, genres, videoGenres, tags, videoTags, channels } from '@calatube/db';
import { eq, desc, sql } from 'drizzle-orm';
import { cached } from '../lib/redis.js';

export const videosRoutes: FastifyPluginAsync = async (app) => {
  // GET /api/videos — danh sách video mới nhất
  app.get('/', async (req, reply) => {
    const { page = '1', limit = '20', genre, type, status = 'published' } = req.query as Record<string, string>;
    const offset = (Number(page) - 1) * Number(limit);

    const cacheKey = `videos:list:${page}:${limit}:${genre || ''}:${type || ''}`;
    const data = await cached(cacheKey, 300, async () => {
      let query = db
        .select({
          id:           videos.id,
          title:        videos.title,
          slug:         videos.slug,
          thumbnailUrl: videos.thumbnailUrl,
          type:         videos.type,
          viewCount:    videos.viewCount,
          publishedAt:  videos.publishedAt,
          seriesId:     videos.seriesId,
          seriesOrder:  videos.seriesOrder,
          seriesTitle:  series.title,
        })
        .from(videos)
        .leftJoin(series, eq(videos.seriesId, series.id))
        .where(eq(videos.status, status))
        .orderBy(desc(videos.publishedAt))
        .limit(Number(limit))
        .offset(offset);

      return query;
    });

    return data;
  });

  // GET /api/videos/:slug — chi tiết video
  app.get('/:slug', async (req, reply) => {
    const { slug } = req.params as { slug: string };

    const cacheKey = `videos:${slug}`;
    const video = await cached(cacheKey, 600, async () => {
      const [row] = await db
        .select({
          id:           videos.id,
          title:        videos.title,
          slug:         videos.slug,
          youtubeId:    videos.youtubeId,
          thumbnailUrl: videos.thumbnailUrl,
          description:  videos.description,
          duration:     videos.duration,
          viewCount:    videos.viewCount,
          type:         videos.type,
          seriesId:     videos.seriesId,
          seriesOrder:  videos.seriesOrder,
          publishedAt:  videos.publishedAt,
          channelId:    videos.channelId,
          seriesTitle:  series.title,
          seriesSlug:   series.slug,
          seriesStatus: series.status,
          totalEpisodes: series.totalEpisodes,
          channelName:  channels.name,
        })
        .from(videos)
        .leftJoin(series, eq(videos.seriesId, series.id))
        .leftJoin(channels, eq(videos.channelId, channels.id))
        .where(eq(videos.slug, slug));

      if (!row) return null;

      // Lấy genres và tags
      const videoGenreRows = await db
        .select({ id: genres.id, name: genres.name, slug: genres.slug, color: genres.color })
        .from(videoGenres)
        .innerJoin(genres, eq(videoGenres.genreId, genres.id))
        .where(eq(videoGenres.videoId, row.id));

      const videoTagRows = await db
        .select({ id: tags.id, name: tags.name, slug: tags.slug })
        .from(videoTags)
        .innerJoin(tags, eq(videoTags.tagId, tags.id))
        .where(eq(videoTags.videoId, row.id));

      return { ...row, genres: videoGenreRows, tags: videoTagRows };
    });

    if (!video) return reply.status(404).send({ error: 'Không tìm thấy video' });
    return video;
  });

  // GET /api/videos/:slug/episodes — danh sách tập của series
  app.get('/:slug/episodes', async (req, reply) => {
    const { slug } = req.params as { slug: string };

    const [video] = await db
      .select({ seriesId: videos.seriesId })
      .from(videos)
      .where(eq(videos.slug, slug));

    if (!video?.seriesId) return reply.status(404).send({ error: 'Không có series' });

    const cacheKey = `series:${video.seriesId}:episodes`;
    const episodes = await cached(cacheKey, 600, async () =>
      db
        .select({
          id:          videos.id,
          title:       videos.title,
          slug:        videos.slug,
          seriesOrder: videos.seriesOrder,
          thumbnailUrl: videos.thumbnailUrl,
        })
        .from(videos)
        .where(eq(videos.seriesId, video.seriesId!))
        .orderBy(videos.seriesOrder)
    );

    return episodes;
  });
};
