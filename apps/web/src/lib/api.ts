import { PUBLIC_API_URL } from '$env/static/public';
import { auth } from './auth.svelte.js';

const BASE = PUBLIC_API_URL;

function authHeaders(): Record<string, string> {
  return auth.accessToken ? { Authorization: `Bearer ${auth.accessToken}` } : {};
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    ...init,
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...authHeaders(), ...(init.headers ?? {}) },
  });

  // Try token refresh on 401
  if (res.status === 401 && auth.accessToken) {
    const refreshed = await tryRefresh();
    if (refreshed) {
      const retryRes = await fetch(`${BASE}${path}`, {
        ...init,
        credentials: 'include',
        headers: { 'Content-Type': 'application/json', ...authHeaders(), ...(init.headers ?? {}) },
      });
      if (!retryRes.ok) throw new Error(`API error ${retryRes.status}: ${path}`);
      return retryRes.json();
    }
    auth.logout();
  }

  if (!res.ok) throw new Error(`API error ${res.status}: ${path}`);
  return res.json();
}

async function tryRefresh(): Promise<boolean> {
  try {
    const res = await fetch(`${BASE}/api/auth/refresh`, {
      method: 'POST',
      credentials: 'include',
    });
    if (!res.ok) return false;
    const { accessToken } = await res.json();
    auth.updateToken(accessToken);
    return true;
  } catch {
    return false;
  }
}

function get<T>(path: string) { return request<T>(path); }
function post<T>(path: string, body?: unknown) {
  return request<T>(path, { method: 'POST', body: body !== undefined ? JSON.stringify(body) : undefined });
}
function patch<T>(path: string, body: unknown) {
  return request<T>(path, { method: 'PATCH', body: JSON.stringify(body) });
}
function del<T>(path: string) { return request<T>(path, { method: 'DELETE' }); }

export const api = {
  videos: {
    list: (params?: Record<string, string>) => {
      const qs = params ? '?' + new URLSearchParams(params).toString() : '';
      return get<VideoCard[]>(`/api/videos${qs}`);
    },
    get: (slug: string) => get<VideoDetail>(`/api/videos/${slug}`),
    episodes: (slug: string) => get<Episode[]>(`/api/videos/${slug}/episodes`),
  },
  series: {
    list: (params?: Record<string, string>) => {
      const qs = params ? '?' + new URLSearchParams(params).toString() : '';
      return get<SeriesCard[]>(`/api/series${qs}`);
    },
    get: (slug: string) => get<SeriesDetail>(`/api/series/${slug}`),
  },
  genres: {
    list: () => get<Genre[]>(`/api/genres`),
    videos: (slug: string, page = '1') =>
      get<VideoCard[]>(`/api/genres/${slug}/videos?page=${page}`),
  },
  channels: {
    list: () => get<Channel[]>(`/api/channels`),
  },
  search: (q: string, type = 'all') =>
    get<SearchResult>(`/api/search?q=${encodeURIComponent(q)}&type=${type}`),

  auth: {
    register: (body: { email: string; username: string; password: string; displayName?: string }) =>
      post<{ user: User; accessToken: string }>('/api/auth/register', body),
    login: (body: { email: string; password: string }) =>
      post<{ user: User; accessToken: string }>('/api/auth/login', body),
    refresh: () => post<{ accessToken: string }>('/api/auth/refresh'),
    logout: () => post('/api/auth/logout'),
    me: () => get<{ user: User | null }>('/api/auth/me'),
  },

  favorites: {
    videos: () => get<FavoriteVideo[]>('/api/favorites/videos'),
    toggleVideo: (id: number) => post<{ favorited: boolean }>(`/api/favorites/videos/${id}`),
    series: () => get<FavoriteSeries[]>('/api/favorites/series'),
    toggleSeries: (id: number) => post<{ favorited: boolean }>(`/api/favorites/series/${id}`),
  },

  history: {
    list: (limit?: number) => get<HistoryEntry[]>(`/api/history${limit ? `?limit=${limit}` : ''}`),
    record: (videoId: number, progress?: number) => post('/api/history', { videoId, progress }),
    clear: () => del('/api/history'),
  },

  follows: {
    series: () => get<FollowedSeries[]>('/api/follows/series'),
    toggleSeries: (id: number) => post<{ following: boolean }>(`/api/follows/series/${id}`),
  },

  comments: {
    list: (videoSlug: string, page = '1') =>
      get<Comment[]>(`/api/comments/${videoSlug}?page=${page}`),
    create: (videoSlug: string, content: string) =>
      post<Comment>(`/api/comments/${videoSlug}`, { content }),
    delete: (videoSlug: string, id: number) =>
      del<{ success: boolean }>(`/api/comments/${videoSlug}/${id}`),
  },

  admin: {
    videos: {
      list: () => get<VideoDetail[]>('/api/admin/videos'),
      create: (body: unknown) => post<VideoDetail>('/api/admin/videos', body),
      update: (id: number, body: unknown) => patch<VideoDetail>(`/api/admin/videos/${id}`, body),
      delete: (id: number) => del<{ success: boolean }>(`/api/admin/videos/${id}`),
    },
    series: {
      list: () => get<SeriesDetail[]>('/api/admin/series'),
      create: (body: unknown) => post<SeriesDetail>('/api/admin/series', body),
      update: (id: number, body: unknown) => patch<SeriesDetail>(`/api/admin/series/${id}`, body),
      delete: (id: number) => del<{ success: boolean }>(`/api/admin/series/${id}`),
    },
    genres: {
      list: () => get<Genre[]>('/api/admin/genres'),
      create: (body: unknown) => post<Genre>('/api/admin/genres', body),
      update: (id: number, body: unknown) => patch<Genre>(`/api/admin/genres/${id}`, body),
      delete: (id: number) => del<{ success: boolean }>(`/api/admin/genres/${id}`),
    },
    channels: {
      list: () => get<Channel[]>('/api/admin/channels'),
      create: (body: unknown) => post<Channel>('/api/admin/channels', body),
      update: (id: number, body: unknown) => patch<Channel>(`/api/admin/channels/${id}`, body),
      delete: (id: number) => del<{ success: boolean }>(`/api/admin/channels/${id}`),
    },
    tags: {
      list: () => get<Tag[]>('/api/admin/tags'),
      create: (name: string) => post<Tag>('/api/admin/tags', { name }),
      delete: (id: number) => del<{ success: boolean }>(`/api/admin/tags/${id}`),
    },
  },
};

// ─── Types ───────────────────────────────────────

export interface User {
  id: number; email: string; username: string; displayName?: string;
  avatarUrl?: string; role: string; isActive: boolean; createdAt: string;
}

export interface Genre {
  id: number; name: string; slug: string; color?: string; icon?: string; sortOrder: number; description?: string;
}

export interface Channel {
  id: number; name: string; slug: string;
  youtubeChannelId?: string; youtubeChannelUrl?: string; avatarUrl?: string; description?: string;
}

export interface Tag {
  id: number; name: string; slug: string;
}

export interface VideoCard {
  id: number; title: string; slug: string; thumbnailUrl?: string;
  type: 'single' | 'series'; viewCount: number; publishedAt?: string;
  seriesId?: number; seriesOrder?: number; seriesTitle?: string;
}

export interface Episode {
  id: number; title: string; slug: string; seriesOrder?: number; thumbnailUrl?: string;
}

export interface VideoDetail extends VideoCard {
  youtubeId: string; youtubeUrl: string; description?: string; duration?: number;
  status: string; channelId?: number; channelName?: string;
  seriesSlug?: string; seriesStatus?: string; totalEpisodes?: number;
  genres: Genre[]; tags: Tag[];
}

export interface SeriesCard {
  id: number; title: string; slug: string; thumbnailUrl?: string;
  status: string; totalEpisodes: number; updatedAt: string;
}

export interface SeriesDetail extends SeriesCard {
  description?: string;
  genres: Genre[]; tags: Tag[];
  episodes: Episode[];
}

export interface SearchResult {
  videos: VideoCard[];
  series: SeriesCard[];
}

export interface Comment {
  id: number; content: string; createdAt: string;
  userId: number; username: string; displayName?: string; avatarUrl?: string;
}

export interface FavoriteVideo extends VideoCard {
  favoritedAt: string;
}

export interface FavoriteSeries extends SeriesCard {
  favoritedAt: string;
}

export interface HistoryEntry {
  videoId: number; title: string; slug: string;
  thumbnailUrl?: string; type: string; seriesOrder?: number;
  progress: number; watchedAt: string;
}

export interface FollowedSeries extends SeriesCard {
  followedAt: string;
}
