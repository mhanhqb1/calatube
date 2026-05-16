import type { FastifyPluginAsync } from 'fastify';
import { db, videos, comments, users } from '@calatube/db';
import { eq, and, desc } from 'drizzle-orm';

export const commentsRoutes: FastifyPluginAsync = async (app) => {
  // GET /api/comments/:videoSlug — lấy comments của video
  app.get('/:videoSlug', async (req, reply) => {
    const { videoSlug } = req.params as { videoSlug: string };
    const { page = '1', limit = '20' } = req.query as Record<string, string>;
    const offset = (Number(page) - 1) * Number(limit);

    const [video] = await db
      .select({ id: videos.id })
      .from(videos)
      .where(eq(videos.slug, videoSlug));
    if (!video) return reply.status(404).send({ error: 'Không tìm thấy video' });

    const rows = await db
      .select({
        id:          comments.id,
        content:     comments.content,
        createdAt:   comments.createdAt,
        userId:      comments.userId,
        username:    users.username,
        displayName: users.displayName,
        avatarUrl:   users.avatarUrl,
      })
      .from(comments)
      .innerJoin(users, eq(comments.userId, users.id))
      .where(eq(comments.videoId, video.id))
      .orderBy(desc(comments.createdAt))
      .limit(Number(limit))
      .offset(offset);

    return rows;
  });

  // POST /api/comments/:videoSlug — thêm comment
  app.post('/:videoSlug', { preHandler: [app.authenticate] }, async (req, reply) => {
    const { videoSlug } = req.params as { videoSlug: string };
    const { content } = req.body as { content: string };

    if (!content?.trim()) return reply.status(400).send({ error: 'Nội dung không được để trống' });
    if (content.length > 2000) return reply.status(400).send({ error: 'Bình luận tối đa 2000 ký tự' });

    const [video] = await db
      .select({ id: videos.id })
      .from(videos)
      .where(eq(videos.slug, videoSlug));
    if (!video) return reply.status(404).send({ error: 'Không tìm thấy video' });

    const [comment] = await db.insert(comments).values({
      userId:  req.user.sub,
      videoId: video.id,
      content: content.trim(),
    }).returning();

    const [user] = await db
      .select({ username: users.username, displayName: users.displayName, avatarUrl: users.avatarUrl })
      .from(users)
      .where(eq(users.id, req.user.sub));

    return reply.status(201).send({ ...comment, ...user });
  });

  // DELETE /api/comments/:videoSlug/:id — xóa comment (chỉ được xóa của mình)
  app.delete('/:videoSlug/:id', { preHandler: [app.authenticate] }, async (req, reply) => {
    const id = Number((req.params as { id: string }).id);

    const [comment] = await db
      .select({ id: comments.id, userId: comments.userId })
      .from(comments)
      .where(eq(comments.id, id));

    if (!comment) return reply.status(404).send({ error: 'Không tìm thấy bình luận' });

    const isOwner = comment.userId === req.user.sub;
    const isAdmin = req.user.role === 'admin';
    if (!isOwner && !isAdmin) return reply.status(403).send({ error: 'Không có quyền xóa bình luận này' });

    await db.delete(comments).where(eq(comments.id, id));
    return { success: true };
  });
};
