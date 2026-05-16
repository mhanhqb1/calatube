import type { PageLoad } from './$types';
import { api } from '$lib/api.js';

export const load: PageLoad = async () => {
  const [{ videos }, genres, seriesList] = await Promise.all([
    api.admin.videos.list(),
    api.admin.genres.list(),
    api.admin.series.list(),
  ]);
  return {
    totalVideos: videos.length,
    totalGenres: genres.length,
    totalSeries: seriesList.length,
    recentVideos: videos.slice(0, 5),
  };
};
