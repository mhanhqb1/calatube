import type { FastifyPluginAsync } from 'fastify';
import { db, series, userSeriesFollows } from '@calatube/db';
import { eq, and, desc } from 'drizzle-orm';

export const followsRoutes: FastifyPluginAsync = async (app) => {
  // GET /api/follows/series — danh sách series đang theo dõi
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
        followedAt:    userSeriesFollows.followedAt,
      })
      .from(userSeriesFollows)
      .innerJoin(series, eq(userSeriesFollows.seriesId, series.id))
      .where(eq(userSeriesFollows.userId, req.user.sub))
      .orderBy(desc(series.updatedAt));
    return rows;
  });

  // POST /api/follows/series/:id — toggle follow
  app.post('/series/:id', { preHandler: [app.authenticate] }, async (req, reply) => {
    const seriesId = Number((req.params as { id: string }).id);
    const existing = await db
      .select()
      .from(userSeriesFollows)
      .where(and(eq(userSeriesFollows.userId, req.user.sub), eq(userSeriesFollows.seriesId, seriesId)));

    if (existing.length) {
      await db.delete(userSeriesFollows)
        .where(and(eq(userSeriesFollows.userId, req.user.sub), eq(userSeriesFollows.seriesId, seriesId)));
      return { following: false };
    }
    await db.insert(userSeriesFollows).values({ userId: req.user.sub, seriesId });
    return reply.status(201).send({ following: true });
  });
};
