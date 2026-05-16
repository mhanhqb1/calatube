<script lang="ts">
  import { api } from '$lib/api.js';
  import { auth } from '$lib/auth.svelte.js';

  let { seriesId }: { seriesId: number } = $props();

  let following = $state(false);
  let loading = $state(false);

  async function toggle() {
    if (!auth.isLoggedIn) { window.location.href = '/dang-nhap'; return; }
    loading = true;
    try {
      const res = await api.follows.toggleSeries(seriesId);
      following = res.following;
    } finally {
      loading = false;
    }
  }

  $effect(() => {
    if (!auth.isLoggedIn) return;
    api.follows.series()
      .then((list) => { following = list.some((s) => s.id === seriesId); })
      .catch(() => {});
  });
</script>

<button onclick={toggle} disabled={loading}
  title={following ? 'Bỏ theo dõi' : 'Theo dõi series'}
  class="flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium border transition-all
         {following
           ? 'bg-purple-600/20 border-purple-600 text-purple-400 hover:bg-purple-600/30'
           : 'bg-white/[0.05] border-white/[0.1] text-gray-400 hover:border-purple-600 hover:text-purple-400'}
         disabled:opacity-50">
  <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
    {#if following}
      <path stroke-linecap="round" stroke-linejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6 6 0 10-12 0v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"/>
    {:else}
      <path stroke-linecap="round" stroke-linejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6 6 0 10-12 0v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"/>
    {/if}
  </svg>
  {following ? 'Đang theo dõi' : 'Theo dõi'}
</button>
