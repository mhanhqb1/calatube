<script lang="ts">
  import { onMount } from 'svelte';
  import { auth } from '$lib/auth.svelte.js';
  import { api } from '$lib/api.js';

  let { videoId }: { videoId: number } = $props();

  let favorited = $state(false);
  let loading = $state(false);

  onMount(async () => {
    if (!auth.isLoggedIn) return;
    try {
      const res = await api.user.favorites.check(videoId);
      favorited = res.favorited;
    } catch { /* ignore */ }
  });

  async function toggle() {
    if (!auth.isLoggedIn) { window.location.href = '/dang-nhap'; return; }
    loading = true;
    try {
      if (favorited) {
        await api.user.favorites.remove(videoId);
        favorited = false;
      } else {
        await api.user.favorites.add(videoId);
        favorited = true;
      }
    } finally {
      loading = false;
    }
  }
</script>

<button
  onclick={toggle}
  disabled={loading}
  title={favorited ? 'Bỏ yêu thích' : 'Thêm vào yêu thích'}
  class="flex items-center gap-2 px-4 py-2.5 rounded-xl border transition-colors disabled:opacity-50
    {favorited
      ? 'bg-[#ec4899]/10 border-[#ec4899]/30 text-[#ec4899] hover:bg-[#ec4899]/20'
      : 'bg-[#13131f] border-[#1e1e2e] text-[#9ca3af] hover:border-[#ec4899]/30 hover:text-[#ec4899]'}"
>
  <svg class="w-4 h-4 transition-all" fill={favorited ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
  </svg>
  <span class="text-sm font-medium">{favorited ? 'Đã yêu thích' : 'Yêu thích'}</span>
</button>
