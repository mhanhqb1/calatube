import type { FastifyPluginAsync } from 'fastify';
import {
  db, videos, series,
  userFavoriteVideos, userFavoriteSeries,
} from '@calatube/db';
import { eq, and, desc } from 'drizzle-orm';

export const favoritesRoutes: FastifyPluginAsync = async (app) => {
  // GET /api/favorites/videos
  app.get('/videos', { preHandler: [app.authenticate] }, async (req) => {
    const rows = await db
      .select({
        id:           videos.id,
        title:        videos.title,
        slug:         videos.slug,
        thumbnailUrl: videos.thumbnailUrl,
        type:         videos.type,
        viewCount:    videos.viewCount,
        publishedAt:  videos.publishedAt,
        favoritedAt:  userFavoriteVideos.createdAt,
      })
      .from(userFavoriteVideos)
      .innerJoin(videos, eq(userFavoriteVideos.videoId, videos.id))
      .where(eq(userFavoriteVideos.userId, req.user.sub))
      .orderBy(desc(userFavoriteVideos.createdAt));
    return rows;
  });

  // POST /api/favorites/videos/:id — toggle
  app.post('/videos/:id', { preHandler: [app.authenticate] }, async (req, reply) => {
    const videoId = Number((req.params as { id: string }).id);
    const existing = await db
      .select()
      .from(userFavoriteVideos)
      .where(and(eq(userFavoriteVideos.userId, req.user.sub), eq(userFavoriteVideos.videoId, videoId)));

    if (existing.length) {
      await db.delete(userFavoriteVideos)
        .where(and(eq(userFavoriteVideos.userId, req.user.sub), eq(userFavoriteVideos.videoId, videoId)));
      return { favorited: false };
    }
    await db.insert(userFavoriteVideos).values({ userId: req.user.sub, videoId });
    return reply.status(201).send({ favorited: true });
  });

  // GET /api/favorites/series
  app.get('/series', { preHandler: [app.authenticate] }, async (req) => {
    const rows = await db
      .select({
        id:            series.id,
        title:         series.title,
        slug:          series.slug,
        thumbnailUrl:  series.thumbnailUrl,
        status:        series.status,
        totalEpisodes: series.totalEpisodes,
        updatedAt:     series.updatedAt,
        favoritedAt:   userFavoriteSeries.createdAt,
      })
      .from(userFavoriteSeries)
      .innerJoin(series, eq(userFavoriteSeries.seriesId, series.id))
      .where(eq(userFavoriteSeries.userId, req.user.sub))
      .orderBy(desc(userFavoriteSeries.createdAt));
    return rows;
  });

  // POST /api/favorites/series/:id — toggle
  app.post('/series/:id', { preHandler: [app.authenticate] }, async (req, reply) => {
    const seriesId = Number((req.params as { id: string }).id);
    const existing = await db
      .select()
      .from(userFavoriteSeries)
      .where(and(eq(userFavoriteSeries.userId, req.user.sub), eq(userFavoriteSeries.seriesId, seriesId)));

    if (existing.length) {
      await db.delete(userFavoriteSeries)
        .where(and(eq(userFavoriteSeries.userId, req.user.sub), eq(userFavoriteSeries.seriesId, seriesId)));
      return { favorited: false };
    }
    await db.insert(userFavoriteSeries).values({ userId: req.user.sub, seriesId });
    return reply.status(201).send({ favorited: true });
  });
};
