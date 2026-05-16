import { api } from '$lib/api';
import type { PageLoad } from './$types';

export const load: PageLoad = async () => {
  const [videos, series, genres] = await Promise.all([
    api.admin.videos.list().catch(() => []),
    api.admin.series.list().catch(() => []),
    api.admin.genres.list().catch(() => []),
  ]);
  return { videos, series, genres };
};
