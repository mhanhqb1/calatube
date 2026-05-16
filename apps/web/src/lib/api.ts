import { auth } from './auth.svelte.js';

const BASE = import.meta.env.PUBLIC_API_URL ?? 'http://localhost:3000';

async function get<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE}${path}`);
  if (!res.ok) throw new Error(`${res.status} ${path}`);
  return res.json();
}

async function post<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`${res.status} ${path}`);
  return res.json();
}

async function put<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`${res.status} ${path}`);
  return res.json();
}

async function del(path: string): Promise<void> {
  await fetch(`${BASE}${path}`, { method: 'DELETE' });
}

// Auth-required fetch helpers
async function authGet<T>(path: string): Promise<T> {
  const res = await auth.fetch(path);
  if (!res.ok) throw new Error(`${res.status} ${path}`);
  return res.json();
}

async function authPost<T>(path: string, body: unknown = {}): Promise<T> {
  const res = await auth.fetch(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`${res.status} ${path}`);
  return res.json();
}

async function authDelete(path: string): Promise<void> {
  await auth.fetch(path, { method: 'DELETE' });
}

async function authPut<T>(path: string, body: unknown): Promise<T> {
  const res = await auth.fetch(path, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`${res.status} ${path}`);
  return res.json();
}

// ─── Shared types ──────────────────────────────────────────────────────────────

// ─── Phase 2 types ─────────────────────────────────────────────────────────────

export interface Comment {
  id: number;
  content: string;
  createdAt: string;
  updatedAt: string;
  user: { id: number; username: string; avatarUrl: string | null };
}

export interface VideoSummary {
  id: number;
  title: string;
  slug: string;
  thumbnailUrl: string | null;
  type: string;
  viewCount: number;
  publishedAt: string | null;
  youtubeId: string;
  duration: number | null;
  seriesId: number | null;
  seriesOrder: number | null;
}

export interface VideoDetail extends VideoSummary {
  youtubeUrl: string;
  description: string | null;
  channelId: number | null;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface SeriesSummary {
  id: number;
  title: string;
  slug: string;
  description: string | null;
  thumbnailUrl: string | null;
  status: string;
  totalEpisodes: number;
  createdAt: string;
}

export interface Genre {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  color: string | null;
  icon: string | null;
  sortOrder: number;
}

export interface Tag { id: number; name: string; slug: string; }
export interface Channel { id: number; name: string; slug: string; youtubeChannelUrl: string | null; avatarUrl: string | null; description: string | null; }

// ─── Public API ────────────────────────────────────────────────────────────────

export const api = {
  genres: {
    list: () => get<Genre[]>('/api/genres'),
    get: (slug: string, page = 1) => get<{ genre: Genre; videos: VideoSummary[]; page: number; limit: number }>(`/api/genres/${slug}?page=${page}`),
  },
  videos: {
    list: (limit = 20) => get<VideoSummary[]>(`/api/videos?limit=${limit}`),
    get: (slug: string) => get<{ video: VideoDetail; channel: Channel | null; series: SeriesSummary | null; genres: Genre[]; tags: Tag[]; episodes: VideoDetail[]; related: VideoSummary[] }>(`/api/videos/${slug}`),
    view: (id: number) => post(`/api/videos/${id}/view`, {}),
  },
  series: {
    list: (page = 1) => get<SeriesSummary[]>(`/api/series?page=${page}`),
    get: (slug: string) => get<{ series: SeriesSummary; episodes: VideoSummary[]; genres: Genre[]; tags: Tag[] }>(`/api/series/${slug}`),
  },
  search: (q: string, type?: string, page = 1) =>
    get<{ videos: VideoSummary[]; series: SeriesSummary[]; query: string; page: number; limit: number }>(
      `/api/search?q=${encodeURIComponent(q)}${type ? `&type=${type}` : ''}&page=${page}`
    ),

  // Admin
  admin: {
    videos: {
      list: (page = 1) => get<{ videos: VideoDetail[]; page: number; limit: number }>(`/api/admin/videos?page=${page}`),
      fetchMeta: (url: string) => post<{ youtubeId: string; title: string; thumbnail: string }>('/api/admin/videos/fetch-meta', { url }),
      create: (body: Record<string, unknown>) => post<VideoDetail>('/api/admin/videos', body),
      update: (id: number, body: Record<string, unknown>) => put<VideoDetail>(`/api/admin/videos/${id}`, body),
      delete: (id: number) => del(`/api/admin/videos/${id}`),
    },
    series: {
      list: () => get<SeriesSummary[]>('/api/admin/series'),
      create: (body: Record<string, unknown>) => post<SeriesSummary>('/api/admin/series', body),
      update: (id: number, body: Record<string, unknown>) => put<SeriesSummary>(`/api/admin/series/${id}`, body),
      delete: (id: number) => del(`/api/admin/series/${id}`),
    },
    genres: {
      list: () => get<Genre[]>('/api/admin/genres'),
      create: (body: Record<string, unknown>) => post<Genre>('/api/admin/genres', body),
      update: (id: number, body: Record<string, unknown>) => put<Genre>(`/api/admin/genres/${id}`, body),
      delete: (id: number) => del(`/api/admin/genres/${id}`),
    },
    channels: {
      list: () => get<Channel[]>('/api/admin/channels'),
      create: (body: Record<string, unknown>) => post<Channel>('/api/admin/channels', body),
      update: (id: number, body: Record<string, unknown>) => put<Channel>(`/api/admin/channels/${id}`, body),
      delete: (id: number) => del(`/api/admin/channels/${id}`),
    },
    tags: {
      list: (q?: string) => get<Tag[]>(`/api/admin/tags${q ? `?q=${encodeURIComponent(q)}` : ''}`),
      create: (name: string) => post<Tag>('/api/admin/tags', { name }),
      delete: (id: number) => del(`/api/admin/tags/${id}`),
    },
  },

  // User (auth-required)
  user: {
    favorites: {
      list: () => authGet<(VideoSummary & { favoritedAt: string })[]>('/api/user/favorites'),
      check: (videoId: number) => authGet<{ favorited: boolean }>(`/api/user/favorites/${videoId}`),
      add: (videoId: number) => authPost<{ ok: boolean }>(`/api/user/favorites/${videoId}`),
      remove: (videoId: number) => authDelete(`/api/user/favorites/${videoId}`),
    },
    history: {
      list: () => authGet<(VideoSummary & { watchedAt: string })[]>('/api/user/history'),
      record: (videoId: number) => authPost<{ ok: boolean }>(`/api/user/history/${videoId}`),
    },
    follows: {
      list: () => authGet<(SeriesSummary & { followedAt: string })[]>('/api/user/follows'),
      check: (seriesId: number) => authGet<{ following: boolean }>(`/api/user/follows/${seriesId}`),
      add: (seriesId: number) => authPost<{ ok: boolean }>(`/api/user/follows/${seriesId}`),
      remove: (seriesId: number) => authDelete(`/api/user/follows/${seriesId}`),
    },
    comments: {
      list: (videoId: number) => get<Comment[]>(`/api/videos/${videoId}/comments`),
      post: (videoId: number, content: string) =>
        authPost<Comment>(`/api/videos/${videoId}/comments`, { content }),
      update: (id: number, content: string) => authPut<{ ok: boolean }>(`/api/comments/${id}`, { content }),
      delete: (id: number) => authDelete(`/api/comments/${id}`),
    },
  },
};

export function formatViews(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M lượt xem`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K lượt xem`;
  return `${n} lượt xem`;
}

export function formatDuration(seconds: number | null): string {
  if (!seconds) return '';
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}
