<script lang="ts">
  import { onMount } from 'svelte';
  import { auth } from '$lib/auth.svelte.js';
  import { api } from '$lib/api.js';

  let { seriesId }: { seriesId: number } = $props();

  let following = $state(false);
  let loading = $state(false);

  onMount(async () => {
    if (!auth.isLoggedIn) return;
    try {
      const res = await api.user.follows.check(seriesId);
      following = res.following;
    } catch { /* ignore */ }
  });

  async function toggle() {
    if (!auth.isLoggedIn) { window.location.href = '/dang-nhap'; return; }
    loading = true;
    try {
      if (following) {
        await api.user.follows.remove(seriesId);
        following = false;
      } else {
        await api.user.follows.add(seriesId);
        following = true;
      }
    } finally {
      loading = false;
    }
  }
</script>

<button
  onclick={toggle}
  disabled={loading}
  class="flex items-center gap-2 px-4 py-2.5 rounded-xl border transition-colors disabled:opacity-50
    {following
      ? 'bg-[#7c3aed]/15 border-[#7c3aed]/30 text-[#a78bfa] hover:bg-[#7c3aed]/25'
      : 'bg-[#13131f] border-[#1e1e2e] text-[#9ca3af] hover:border-[#7c3aed]/30 hover:text-[#a78bfa]'}"
>
  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
    {#if following}
      <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
      <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
      <line x1="12" y1="2" x2="12" y2="4"/>
    {:else}
      <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
      <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
    {/if}
  </svg>
  <span class="text-sm font-medium">{following ? 'Đang theo dõi' : 'Theo dõi'}</span>
</button>
