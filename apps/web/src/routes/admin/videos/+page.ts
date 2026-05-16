import { api } from '$lib/api';
import type { PageLoad } from './$types';

export const load: PageLoad = async () => {
  const [videos, series, genres, channels, tags] = await Promise.all([
    api.admin.videos.list(),
    api.admin.series.list(),
    api.admin.genres.list(),
    api.admin.channels.list(),
    api.admin.tags.list(),
  ]);
  return { videos, series, genres, channels, tags };
};
