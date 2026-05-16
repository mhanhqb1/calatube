import type { FastifyPluginAsync } from 'fastify';
import { db, videos, series } from '@calatube/db';
import { sql, eq, and } from 'drizzle-orm';

export const searchRoutes: FastifyPluginAsync = async (app) => {
  // GET /api/search?q=...&type=video|series
  app.get('/', async (req, reply) => {
    const { q, type = 'all', limit = '20' } = req.query as Record<string, string>;
    if (!q || q.trim().length < 2) return reply.status(400).send({ error: 'Từ khóa tối thiểu 2 ký tự' });

    const query = q.trim();

    const results: { videos: unknown[]; series: unknown[] } = { videos: [], series: [] };

    if (type === 'all' || type === 'video') {
      results.videos = await db
        .select({
          id:           videos.id,
          title:        videos.title,
          slug:         videos.slug,
          thumbnailUrl: videos.thumbnailUrl,
          type:         videos.type,
          viewCount:    videos.viewCount,
          rank: sql<number>`ts_rank(
            to_tsvector('simple', ${videos.title} || ' ' || coalesce(${videos.description}, '')),
            plainto_tsquery('simple', ${query})
          )`,
        })
        .from(videos)
        .where(
          and(
            eq(videos.status, 'published'),
            sql`to_tsvector('simple', ${videos.title} || ' ' || coalesce(${videos.description}, ''))
                @@ plainto_tsquery('simple', ${query})`
          )
        )
        .orderBy(sql`rank DESC`)
        .limit(Number(limit));
    }

    if (type === 'all' || type === 'series') {
      results.series = await db
        .select({
          id:            series.id,
          title:         series.title,
          slug:          series.slug,
          thumbnailUrl:  series.thumbnailUrl,
          status:        series.status,
          totalEpisodes: series.totalEpisodes,
          rank: sql<number>`ts_rank(
            to_tsvector('simple', ${series.title} || ' ' || coalesce(${series.description}, '')),
            plainto_tsquery('simple', ${query})
          )`,
        })
        .from(series)
        .where(
          sql`to_tsvector('simple', ${series.title} || ' ' || coalesce(${series.description}, ''))
              @@ plainto_tsquery('simple', ${query})`
        )
        .orderBy(sql`rank DESC`)
        .limit(Number(limit));
    }

    return results;
  });
};
