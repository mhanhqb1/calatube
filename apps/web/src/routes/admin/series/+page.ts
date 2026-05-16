import { api } from '$lib/api';
import type { PageLoad } from './$types';

export const load: PageLoad = async () => {
  const [series, genres, tags] = await Promise.all([
    api.admin.series.list(),
    api.admin.genres.list(),
    api.admin.tags.list(),
  ]);
  return { series, genres, tags };
};
