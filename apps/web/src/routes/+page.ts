import type { PageLoad } from './$types';
import { api } from '$lib/api.js';

export const load: PageLoad = async () => {
  const [latestVideos, genres] = await Promise.all([
    api.videos.list(20),
    api.genres.list(),
  ]);

  // Load first 6 genres with their videos (4 each)
  const genreSections = await Promise.all(
    genres.slice(0, 6).map(async (genre) => {
      const { videos } = await api.genres.get(genre.slug);
      return { genre, videos: videos.slice(0, 6) };
    })
  );

  return { latestVideos, genres, genreSections };
};
