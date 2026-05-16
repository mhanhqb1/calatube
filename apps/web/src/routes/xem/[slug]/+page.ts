import type { PageLoad } from './$types';
import { api } from '$lib/api.js';
import { error } from '@sveltejs/kit';

export const load: PageLoad = async ({ params, fetch: _ }) => {
  try {
    const data = await api.videos.get(params.slug);
    return data;
  } catch {
    throw error(404, 'Video không tìm thấy');
  }
};
