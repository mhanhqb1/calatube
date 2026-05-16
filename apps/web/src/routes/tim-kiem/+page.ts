import { api } from '$lib/api';
import type { PageLoad } from './$types';

export const load: PageLoad = async ({ url }) => {
  const q = url.searchParams.get('q') ?? '';
  if (!q || q.length < 2) return { q, results: null };
  const results = await api.search(q).catch(() => null);
  return { q, results };
};
