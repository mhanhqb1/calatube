import type { FastifyInstance } from 'fastify';
import { db, videos, series, users, userFavorites, watchHistory, seriesFollows, comments } from '@calatube/db';
import { eq, and, desc, sql } from 'drizzle-orm';

export default async function userRoutes(app: FastifyInstance) {
  const auth = { preHandler: [app.authenticate] };

  // ─── Favorites ─────────────────────────────────────────────────────────────

  app.get('/api/user/favorites', auth, async (req) => {
    const { userId } = req.user;
    return db
      .select({
        id: videos.id, title: videos.title, slug: videos.slug,
        thumbnailUrl: videos.thumbnailUrl, type: videos.type,
        viewCount: videos.viewCount, publishedAt: videos.publishedAt,
        youtubeId: videos.youtubeId, duration: videos.duration,
        seriesId: videos.seriesId, seriesOrder: videos.seriesOrder,
        favoritedAt: userFavorites.createdAt,
      })
      .from(userFavorites)
      .innerJoin(videos, eq(videos.id, userFavorites.videoId))
      .where(eq(userFavorites.userId, userId))
      .orderBy(desc(userFavorites.createdAt));
  });

  app.post<{ Params: { videoId: string } }>('/api/user/favorites/:videoId', auth, async (req, reply) => {
    const { userId } = req.user;
    const videoId = parseInt(req.params.videoId);
    await db.insert(userFavorites).ignore().values({ userId, videoId });
    return { ok: true };
  });

  app.delete<{ Params: { videoId: string } }>('/api/user/favorites/:videoId', auth, async (req) => {
    const { userId } = req.user;
    const videoId = parseInt(req.params.videoId);
    await db.delete(userFavorites).where(and(eq(userFavorites.userId, userId), eq(userFavorites.videoId, videoId)));
    return { ok: true };
  });

  // Check if a video is favorited
  app.get<{ Params: { videoId: string } }>('/api/user/favorites/:videoId', auth, async (req) => {
    const { userId } = req.user;
    const videoId = parseInt(req.params.videoId);
    const [row] = await db
      .select({ userId: userFavorites.userId })
      .from(userFavorites)
      .where(and(eq(userFavorites.userId, userId), eq(userFavorites.videoId, videoId)));
    return { favorited: !!row };
  });

  // ─── Watch history ──────────────────────────────────────────────────────────

  app.get('/api/user/history', auth, async (req) => {
    const { userId } = req.user;
    return db
      .select({
        id: videos.id, title: videos.title, slug: videos.slug,
        thumbnailUrl: videos.thumbnailUrl, type: videos.type,
        viewCount: videos.viewCount, publishedAt: videos.publishedAt,
        youtubeId: videos.youtubeId, duration: videos.duration,
        seriesId: videos.seriesId, seriesOrder: videos.seriesOrder,
        watchedAt: watchHistory.watchedAt,
      })
      .from(watchHistory)
      .innerJoin(videos, eq(videos.id, watchHistory.videoId))
      .where(eq(watchHistory.userId, userId))
      .orderBy(desc(watchHistory.watchedAt))
      .limit(50);
  });

  app.post<{ Params: { videoId: string } }>('/api/user/history/:videoId', auth, async (req) => {
    const { userId } = req.user;
    const videoId = parseInt(req.params.videoId);
    await db
      .insert(watchHistory)
      .values({ userId, videoId })
      .onDuplicateKeyUpdate({ set: { watchedAt: sql`NOW()` } });
    return { ok: true };
  });

  // ─── Series follows ─────────────────────────────────────────────────────────

  app.get('/api/user/follows', auth, async (req) => {
    const { userId } = req.user;
    return db
      .select({
        id: series.id, title: series.title, slug: series.slug,
        thumbnailUrl: series.thumbnailUrl, status: series.status,
        totalEpisodes: series.totalEpisodes, createdAt: series.createdAt,
        followedAt: seriesFollows.createdAt,
      })
      .from(seriesFollows)
      .innerJoin(series, eq(series.id, seriesFollows.seriesId))
      .where(eq(seriesFollows.userId, userId))
      .orderBy(desc(seriesFollows.createdAt));
  });

  app.post<{ Params: { seriesId: string } }>('/api/user/follows/:seriesId', auth, async (req) => {
    const { userId } = req.user;
    const seriesId = parseInt(req.params.seriesId);
    await db.insert(seriesFollows).ignore().values({ userId, seriesId });
    return { ok: true };
  });

  app.delete<{ Params: { seriesId: string } }>('/api/user/follows/:seriesId', auth, async (req) => {
    const { userId } = req.user;
    const seriesId = parseInt(req.params.seriesId);
    await db.delete(seriesFollows).where(and(eq(seriesFollows.userId, userId), eq(seriesFollows.seriesId, seriesId)));
    return { ok: true };
  });

  app.get<{ Params: { seriesId: string } }>('/api/user/follows/:seriesId', auth, async (req) => {
    const { userId } = req.user;
    const seriesId = parseInt(req.params.seriesId);
    const [row] = await db
      .select({ userId: seriesFollows.userId })
      .from(seriesFollows)
      .where(and(eq(seriesFollows.userId, userId), eq(seriesFollows.seriesId, seriesId)));
    return { following: !!row };
  });

  // ─── Comments ───────────────────────────────────────────────────────────────

  app.get<{ Params: { videoId: string } }>('/api/videos/:videoId/comments', async (req) => {
    const videoId = parseInt(req.params.videoId);
    return db
      .select({
        id: comments.id,
        content: comments.content,
        createdAt: comments.createdAt,
        updatedAt: comments.updatedAt,
        user: {
          id: users.id,
          username: users.username,
          avatarUrl: users.avatarUrl,
        },
      })
      .from(comments)
      .innerJoin(users, eq(users.id, comments.userId))
      .where(eq(comments.videoId, videoId))
      .orderBy(desc(comments.createdAt))
      .limit(100);
  });

  app.post<{ Params: { videoId: string }; Body: { content: string } }>(
    '/api/videos/:videoId/comments',
    auth,
    async (req, reply) => {
      const { userId } = req.user;
      const videoId = parseInt(req.params.videoId);
      const { content } = req.body;
      if (!content?.trim()) return reply.code(400).send({ error: 'Nội dung bình luận không được trống' });

      const [result] = await db.insert(comments).values({ userId, videoId, content: content.trim() });
      const [comment] = await db
        .select({
          id: comments.id, content: comments.content,
          createdAt: comments.createdAt, updatedAt: comments.updatedAt,
          user: { id: users.id, username: users.username, avatarUrl: users.avatarUrl },
        })
        .from(comments)
        .innerJoin(users, eq(users.id, comments.userId))
        .where(eq(comments.id, result.insertId));
      return reply.code(201).send(comment);
    }
  );

  app.put<{ Params: { id: string }; Body: { content: string } }>(
    '/api/comments/:id',
    auth,
    async (req, reply) => {
      const { userId } = req.user;
      const id = parseInt(req.params.id);
      const { content } = req.body;
      if (!content?.trim()) return reply.code(400).send({ error: 'Nội dung không được trống' });

      const [row] = await db.select({ userId: comments.userId }).from(comments).where(eq(comments.id, id));
      if (!row) return reply.code(404).send({ error: 'Bình luận không tồn tại' });
      if (row.userId !== userId) return reply.code(403).send({ error: 'Không có quyền chỉnh sửa' });

      await db.update(comments).set({ content: content.trim(), updatedAt: new Date() }).where(eq(comments.id, id));
      return { ok: true };
    }
  );

  app.delete<{ Params: { id: string } }>('/api/comments/:id', auth, async (req, reply) => {
    const { userId } = req.user;
    const id = parseInt(req.params.id);
    const [row] = await db.select({ userId: comments.userId }).from(comments).where(eq(comments.id, id));
    if (!row) return reply.code(404).send({ error: 'Bình luận không tồn tại' });
    if (row.userId !== userId && req.user.role !== 'admin') return reply.code(403).send({ error: 'Không có quyền xóa' });
    await db.delete(comments).where(eq(comments.id, id));
    return { ok: true };
  });
}
