import type { FastifyPluginAsync } from 'fastify';
import { db, videos, watchHistory } from '@calatube/db';
import { eq, and, desc, sql } from 'drizzle-orm';

export const historyRoutes: FastifyPluginAsync = async (app) => {
  // GET /api/history — lịch sử xem gần đây (dedup by video, lấy latest)
  app.get('/', { preHandler: [app.authenticate] }, async (req) => {
    const { limit = '30' } = req.query as Record<string, string>;

    // Distinct on videoId, lấy latest watchedAt
    const rows = await db
      .selectDistinctOn([watchHistory.videoId], {
        videoId:      watchHistory.videoId,
        progress:     watchHistory.progress,
        watchedAt:    watchHistory.watchedAt,
        title:        videos.title,
        slug:         videos.slug,
        thumbnailUrl: videos.thumbnailUrl,
        type:         videos.type,
        seriesOrder:  videos.seriesOrder,
      })
      .from(watchHistory)
      .innerJoin(videos, eq(watchHistory.videoId, videos.id))
      .where(eq(watchHistory.userId, req.user.sub))
      .orderBy(watchHistory.videoId, desc(watchHistory.watchedAt))
      .limit(Number(limit));

    return rows;
  });

  // POST /api/history — ghi lại tiến độ xem
  app.post('/', { preHandler: [app.authenticate] }, async (req, reply) => {
    const { videoId, progress = 0 } = req.body as { videoId: number; progress?: number };
    if (!videoId) return reply.status(400).send({ error: 'Thiếu videoId' });

    // Upsert: nếu đã có trong 30 phút qua thì update, nếu không thì insert mới
    const thirtyMinAgo = new Date(Date.now() - 30 * 60 * 1000);
    const [existing] = await db
      .select({ id: watchHistory.id })
      .from(watchHistory)
      .where(and(
        eq(watchHistory.userId, req.user.sub),
        eq(watchHistory.videoId, videoId),
        sql`${watchHistory.watchedAt} > ${thirtyMinAgo}`,
      ));

    if (existing) {
      await db
        .update(watchHistory)
        .set({ progress, watchedAt: new Date() })
        .where(eq(watchHistory.id, existing.id));
    } else {
      await db.insert(watchHistory).values({ userId: req.user.sub, videoId, progress });
    }

    return { success: true };
  });

  // DELETE /api/history — xóa toàn bộ lịch sử
  app.delete('/', { preHandler: [app.authenticate] }, async (req) => {
    await db.delete(watchHistory).where(eq(watchHistory.userId, req.user.sub));
    return { success: true };
  });
};
