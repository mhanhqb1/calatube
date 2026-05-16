import type { PageLoad } from './$types';
import { api } from '$lib/api.js';

export const load: PageLoad = async ({ url }) => {
  const page = parseInt(url.searchParams.get('page') ?? '1');
  const [{ videos, limit }, genres, seriesList, channels] = await Promise.all([
    api.admin.videos.list(page),
    api.admin.genres.list(),
    api.admin.series.list(),
    api.admin.channels.list(),
  ]);
  return { videos, page, limit, genres, series: seriesList, channels };
};
