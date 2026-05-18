import { redirect } from '@sveltejs/kit';
import { browser } from '$app/environment';
import type { LayoutLoad } from './$types';

export const ssr = false;

export const load: LayoutLoad = async () => {
  if (!browser) return {};

  const { auth } = await import('$lib/auth.svelte.js');
  await auth.init();

  if (!auth.isLoggedIn) {
    throw redirect(303, '/dang-nhap');
  }

  if (!auth.isAdmin) {
    throw redirect(303, '/');
  }

  return {};
};
