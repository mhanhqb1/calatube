import type { PageLoad } from './$types';
import { api } from '$lib/api.js';

export const load: PageLoad = async () => ({ channels: await api.admin.channels.list() });
