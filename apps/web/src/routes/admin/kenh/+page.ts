import { api } from '$lib/api';
import type { PageLoad } from './$types';

export const load: PageLoad = async () => {
  const channels = await api.admin.channels.list();
  return { channels };
};
