import { api } from '$lib/api';
import { error } from '@sveltejs/kit';
import type { PageLoad } from './$types';

export const load: PageLoad = async ({ params }) => {
  const series = await api.series.get(params.slug).catch(() => null);
  if (!series) throw error(404, 'Không tìm thấy bộ truyện');
  return { series };
};
