import type { PageLoad } from './$types';
import { api } from '$lib/api.js';

export const load: PageLoad = async () => {
  const [seriesList, genres] = await Promise.all([api.admin.series.list(), api.admin.genres.list()]);
  return { series: seriesList, genres };
};
