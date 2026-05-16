import type { FastifyPluginAsync } from 'fastify';
import { db, videos, videoGenres, videoTags } from '@calatube/db';
import { eq, desc } from 'drizzle-orm';
import { invalidate } from '../../lib/redis.js';
import { extractYoutubeId, fetchOEmbed, thumbnailUrl } from '../../lib/youtube.js';
import { toSlug } from '../../lib/slug.js';

export const adminVideosRoutes: FastifyPluginAsync = async (app) => {
  // GET /api/admin/videos
  app.get('/', async (req) => {
    const { page = '1', limit = '50' } = req.query as Record<string, string>;
    const offset = (Number(page) - 1) * Number(limit);
    return db.select().from(videos).orderBy(desc(videos.createdAt)).limit(Number(limit)).offset(offset);
  });

  // POST /api/admin/videos
  app.post('/', async (req, reply) => {
    const body = req.body as {
      youtubeUrl: string;
      type: 'single' | 'series';
      seriesId?: number;
      seriesOrder?: number;
      channelId?: number;
      genreIds?: number[];
      tagIds?: number[];
      status?: string;
      autoFetch?: boolean;
    };

    const youtubeId = extractYoutubeId(body.youtubeUrl);
    if (!youtubeId) return reply.status(400).send({ error: 'URL YouTube không hợp lệ' });

    let title = '';
    let thumbUrl = thumbnailUrl(youtubeId);

    if (body.autoFetch !== false) {
      const oembed = await fetchOEmbed(youtubeId);
      if (oembed) {
        title = oembed.title;
        thumbUrl = thumbnailUrl(youtubeId);
      }
    }

    const slug = toSlug(title || youtubeId);

    const [video] = await db.insert(videos).values({
      title:        title || youtubeId,
      slug,
      youtubeUrl:   body.youtubeUrl,
      youtubeId,
      thumbnailUrl: thumbUrl,
      type:         body.type,
      seriesId:     body.seriesId ?? null,
      seriesOrder:  body.seriesOrder ?? null,
      channelId:    body.channelId ?? null,
      status:       body.status ?? 'draft',
      publishedAt:  body.status === 'published' ? new Date() : null,
    }).returning();

    if (body.genreIds?.length) {
      await db.insert(videoGenres).values(
        body.genreIds.map((gId) => ({ videoId: video.id, genreId: gId }))
      );
    }
    if (body.tagIds?.length) {
      await db.insert(videoTags).values(
        body.tagIds.map((tId) => ({ videoId: video.id, tagId: tId }))
      );
    }

    await invalidate('videos:list:1:20::');
    return reply.status(201).send(video);
  });

  // PATCH /api/admin/videos/:id
  app.patch('/:id', async (req, reply) => {
    const id = Number((req.params as { id: string }).id);
    const body = req.body as Partial<typeof videos.$inferInsert> & {
      genreIds?: number[];
      tagIds?: number[];
    };

    const { genreIds, tagIds, ...fields } = body;

    if (fields.status === 'published' && !fields.publishedAt) {
      fields.publishedAt = new Date();
    }

    const [updated] = await db.update(videos).set({ ...fields, updatedAt: new Date() }).where(eq(videos.id, id)).returning();
    if (!updated) return reply.status(404).send({ error: 'Không tìm thấy video' });

    if (genreIds !== undefined) {
      await db.delete(videoGenres).where(eq(videoGenres.videoId, id));
      if (genreIds.length) {
        await db.insert(videoGenres).values(genreIds.map((gId) => ({ videoId: id, genreId: gId })));
      }
    }
    if (tagIds !== undefined) {
      await db.delete(videoTags).where(eq(videoTags.videoId, id));
      if (tagIds.length) {
        await db.insert(videoTags).values(tagIds.map((tId) => ({ videoId: id, tagId: tId })));
      }
    }

    await invalidate(`videos:${updated.slug}`, 'videos:list:1:20::');
    return updated;
  });

  // DELETE /api/admin/videos/:id
  app.delete('/:id', async (req, reply) => {
    const id = Number((req.params as { id: string }).id);
    const [deleted] = await db.delete(videos).where(eq(videos.id, id)).returning();
    if (!deleted) return reply.status(404).send({ error: 'Không tìm thấy video' });
    await invalidate(`videos:${deleted.slug}`, 'videos:list:1:20::');
    return { success: true };
  });
};
