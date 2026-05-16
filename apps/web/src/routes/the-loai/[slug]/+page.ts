import type { PageLoad } from './$types';
import { api } from '$lib/api.js';
import { error } from '@sveltejs/kit';

export const load: PageLoad = async ({ params, url }) => {
  const page = parseInt(url.searchParams.get('page') ?? '1');
  try {
    return await api.genres.get(params.slug, page);
  } catch {
    throw error(404, 'Thể loại không tìm thấy');
  }
};
