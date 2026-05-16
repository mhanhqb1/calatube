import { api } from '$lib/api';
import type { PageLoad } from './$types';

export const load: PageLoad = async () => {
  const series = await api.series.list({ limit: '48' });
  return { series };
};
