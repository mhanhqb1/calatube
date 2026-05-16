import { api } from '$lib/api';
import type { PageLoad } from './$types';

export const load: PageLoad = async () => {
  const [latest, genres] = await Promise.all([
    api.videos.list({ limit: '20', status: 'published' }),
    api.genres.list(),
  ]);

  const genreVideos = await Promise.all(
    genres.slice(0, 4).map((g) =>
      api.genres.videos(g.slug).then((videos) => ({ genre: g, videos: videos.slice(0, 8) }))
    )
  );

  return { latest, genres, genreVideos };
};
