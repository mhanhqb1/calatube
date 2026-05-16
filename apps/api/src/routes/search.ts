import type { FastifyInstance } from 'fastify';
import { db, videos, series } from '@calatube/db';
import { eq, and, desc, sql } from 'drizzle-orm';

export default async function searchRoutes(app: FastifyInstance) {
  app.get<{ Querystring: { q?: string; type?: string; page?: string } }>(
    '/api/search',
    async (req) => {
      const q = (req.query.q ?? '').trim();
      const type = req.query.type; // 'single' | 'series' | undefined
      const page = Math.max(1, parseInt(req.query.page ?? '1'));
      const limit = 20;
      const offset = (page - 1) * limit;

      if (!q) return { videos: [], series: [], query: q };

      const matchVideos = sql`MATCH(${videos.title}, ${videos.description}) AGAINST(${q} IN NATURAL LANGUAGE MODE)`;

      const videoResults = await db
        .select({
          id: videos.id, title: videos.title, slug: videos.slug,
          thumbnailUrl: videos.thumbnailUrl, type: videos.type,
          viewCount: videos.viewCount, publishedAt: videos.publishedAt,
          youtubeId: videos.youtubeId,
        })
        .from(videos)
        .where(
          and(
            eq(videos.status, 'published'),
            matchVideos,
            ...(type ? [eq(videos.type, type)] : [])
          )
        )
        .orderBy(desc(matchVideos))
        .limit(limit)
        .offset(offset);

      const matchSeries = sql`MATCH(${series.title}, ${series.description}) AGAINST(${q} IN NATURAL LANGUAGE MODE)`;
      const seriesResults = !type || type === 'series'
        ? await db
            .select({ id: series.id, title: series.title, slug: series.slug, thumbnailUrl: series.thumbnailUrl, totalEpisodes: series.totalEpisodes, status: series.status })
            .from(series)
            .where(matchSeries)
            .orderBy(desc(matchSeries))
            .limit(10)
        : [];

      return { videos: videoResults, series: seriesResults, query: q, page, limit };
    }
  );
}
