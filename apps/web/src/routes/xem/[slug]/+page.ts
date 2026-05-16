import { api } from '$lib/api';
import { error } from '@sveltejs/kit';
import type { PageLoad } from './$types';

export const load: PageLoad = async ({ params }) => {
  const video = await api.videos.get(params.slug).catch(() => null);
  if (!video) throw error(404, 'Không tìm thấy video');

  const related = api.videos.list({ limit: '6', status: 'published' });
  const episodes = video.type === 'series' && video.seriesId
    ? api.videos.episodes(params.slug)
    : Promise.resolve([]);

  return { video, related: await related, episodes: await episodes };
};
