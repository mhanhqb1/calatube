<script lang="ts">
  import { api } from '$lib/api.js';
  import { auth } from '$lib/auth.svelte.js';

  let {
    type,
    id,
  }: { type: 'video' | 'series'; id: number } = $props();

  let favorited = $state(false);
  let loading = $state(false);

  async function toggle() {
    if (!auth.isLoggedIn) { window.location.href = '/dang-nhap'; return; }
    loading = true;
    try {
      const res = type === 'video'
        ? await api.favorites.toggleVideo(id)
        : await api.favorites.toggleSeries(id);
      favorited = res.favorited;
    } finally {
      loading = false;
    }
  }

  // Check initial state
  $effect(() => {
    if (!auth.isLoggedIn) return;
    (type === 'video' ? api.favorites.videos() : api.favorites.series())
      .then((list) => { favorited = list.some((item) => item.id === id); })
      .catch(() => {});
  });
</script>

<button onclick={toggle} disabled={loading}
  title={favorited ? 'Bỏ yêu thích' : 'Thêm vào yêu thích'}
  class="flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium border transition-all
         {favorited
           ? 'bg-pink-600/20 border-pink-600 text-pink-400 hover:bg-pink-600/30'
           : 'bg-white/[0.05] border-white/[0.1] text-gray-400 hover:border-pink-600 hover:text-pink-400'}
         disabled:opacity-50">
  <svg class="w-4 h-4" fill={favorited ? 'currentColor' : 'none'} stroke="currentColor"
    stroke-width="2" viewBox="0 0 24 24">
    <path stroke-linecap="round" stroke-linejoin="round"
      d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/>
  </svg>
  {favorited ? 'Đã yêu thích' : 'Yêu thích'}
</button>
