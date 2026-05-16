import type { PageLoad } from './$types';
import { api } from '$lib/api.js';

export const load: PageLoad = async () => ({ genres: await api.admin.genres.list() });
