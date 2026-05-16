import type { PageLoad } from './$types';
import { api } from '$lib/api.js';

export const load: PageLoad = async () => ({ tags: await api.admin.tags.list() });
