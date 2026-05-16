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

// ─── Shared types ──────────────────────────────────────────────────────────────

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
  thumbnailUrl: string | null;
  status: string;
  totalEpisodes: number;
  createdAt: string;
}

export interface Genre {
  id: number;
  name: string;
  slug: string;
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
