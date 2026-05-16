import { api } from '$lib/api';
import type { PageLoad } from './$types';

export const load: PageLoad = async () => {
  const genres = await api.admin.genres.list();
  return { genres };
};
