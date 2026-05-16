import { api } from '$lib/api';
import { error } from '@sveltejs/kit';
import type { PageLoad } from './$types';

export const load: PageLoad = async ({ params }) => {
  const genres = await api.genres.list();
  const genre = genres.find((g) => g.slug === params.slug);
  if (!genre) throw error(404, 'Thể loại không tồn tại');

  const videos = await api.genres.videos(params.slug);
  return { genre, videos };
};
