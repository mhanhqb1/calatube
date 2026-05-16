import type { PageLoad } from './$types';
import { api } from '$lib/api.js';

export const load: PageLoad = async ({ url }) => {
  const q = url.searchParams.get('q') ?? '';
  const type = url.searchParams.get('type') ?? undefined;
  const page = parseInt(url.searchParams.get('page') ?? '1');
  if (!q) return { videos: [], series: [], query: '', page: 1, limit: 20 };
  return api.search(q, type, page);
};
