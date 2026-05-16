import type { FastifyInstance } from 'fastify';
import { db, videos, videoGenres, videoTags } from '@calatube/db';
import { eq, desc } from 'drizzle-orm';
import { invalidate } from '../../lib/redis.js';
import { makeSlug } from '../../lib/slug.js';
import { extractYoutubeId, thumbnailUrl, fetchOEmbed } from '../../lib/youtube.js';

export default async function adminVideosRoutes(app: FastifyInstance) {
  app.get<{ Querystring: { page?: string } }>('/api/admin/videos', async (req) => {
    const page = Math.max(1, parseInt(req.query.page ?? '1'));
    const limit = 30;
    const offset = (page - 1) * limit;
    const rows = await db.select().from(videos).orderBy(desc(videos.createdAt)).limit(limit).offset(offset);
    return { videos: rows, page, limit };
  });

  // Fetch YouTube metadata helper
  app.post<{ Body: { url: string } }>('/api/admin/videos/fetch-meta', async (req, reply) => {
    const youtubeId = extractYoutubeId(req.body.url);
    if (!youtubeId) { reply.code(400); return { error: 'Invalid YouTube URL' }; }
    const meta = await fetchOEmbed(youtubeId);
    return { youtubeId, title: meta?.title ?? '', thumbnail: thumbnailUrl(youtubeId) };
  });

  app.post<{
    Body: {
      youtubeUrl: string; title?: string; description?: string;
      type: 'single' | 'series'; seriesId?: number; seriesOrder?: number;
      channelId?: number; status?: string; genreIds?: number[]; tagIds?: number[];
    };
  }>('/api/admin/videos', async (req, reply) => {
    const { youtubeUrl, type, genreIds = [], tagIds = [], ...rest } = req.body;
    const youtubeId = extractYoutubeId(youtubeUrl);
    if (!youtubeId) { reply.code(400); return { error: 'Invalid YouTube URL' }; }

    let title = rest.title;
    let thumb = thumbnailUrl(youtubeId);
    if (!title) {
      const meta = await fetchOEmbed(youtubeId);
      title = meta?.title ?? youtubeId;
    }

    const slug = makeSlug(title);
    const publishedAt = rest.status === 'published' ? new Date() : undefined;

    const [{ id: videoId }] = await db.insert(videos).values({
      ...rest, title, slug, youtubeUrl, youtubeId, thumbnailUrl: thumb, type, publishedAt,
    }).$returningId();

    if (genreIds.length) await db.insert(videoGenres).values(genreIds.map((g) => ({ videoId, genreId: g })));
    if (tagIds.length)   await db.insert(videoTags).values(tagIds.map((t) => ({ videoId, tagId: t })));

    const [row] = await db.select().from(videos).where(eq(videos.id, videoId));
    await invalidate('videos:latest:20', 'videos:latest:40');
    reply.code(201);
    return row;
  });

  app.put<{
    Params: { id: string };
    Body: {
      title?: string; description?: string; status?: string;
      channelId?: number; genreIds?: number[]; tagIds?: number[];
      seriesId?: number; seriesOrder?: number; type?: string;
    };
  }>('/api/admin/videos/:id', async (req) => {
    const id = parseInt(req.params.id);
    const { genreIds, tagIds, title, ...rest } = req.body;
    const updates: Record<string, unknown> = { ...rest, updatedAt: new Date() };
    if (title) { updates.title = title; updates.slug = makeSlug(title); }
    if (rest.status === 'published') updates.publishedAt = new Date();

    await db.update(videos).set(updates).where(eq(videos.id, id));
    const [row] = await db.select().from(videos).where(eq(videos.id, id));

    if (genreIds !== undefined) {
      await db.delete(videoGenres).where(eq(videoGenres.videoId, id));
      if (genreIds.length) await db.insert(videoGenres).values(genreIds.map((g) => ({ videoId: id, genreId: g })));
    }
    if (tagIds !== undefined) {
      await db.delete(videoTags).where(eq(videoTags.videoId, id));
      if (tagIds.length) await db.insert(videoTags).values(tagIds.map((t) => ({ videoId: id, tagId: t })));
    }

    await invalidate(`video:${row.slug}`, 'videos:latest:20', 'videos:latest:40');
    return row;
  });

  app.delete<{ Params: { id: string } }>('/api/admin/videos/:id', async (req) => {
    const id = parseInt(req.params.id);
    const [row] = await db.select().from(videos).where(eq(videos.id, id));
    await db.delete(videos).where(eq(videos.id, id));
    if (row) await invalidate(`video:${row.slug}`, 'videos:latest:20', 'videos:latest:40');
    return { ok: true };
  });
}
