import type { PageLoad } from './$types';
import { api } from '$lib/api.js';
import { error } from '@sveltejs/kit';

export const load: PageLoad = async ({ params }) => {
  try {
    return await api.series.get(params.slug);
  } catch {
    throw error(404, 'Series không tìm thấy');
  }
};
