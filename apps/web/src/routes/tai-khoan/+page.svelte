<script lang="ts">
  import { goto } from '$app/navigation';
  import { api, type HistoryEntry, type FavoriteVideo, type FavoriteSeries, type FollowedSeries } from '$lib/api.js';
  import { auth } from '$lib/auth.svelte.js';
  import { onMount } from 'svelte';

  type Tab = 'history' | 'favorites' | 'following';
  let activeTab = $state<Tab>('history');

  let history = $state<HistoryEntry[]>([]);
  let favVideos = $state<FavoriteVideo[]>([]);
  let favSeries = $state<FavoriteSeries[]>([]);
  let followed = $state<FollowedSeries[]>([]);
  let loading = $state(false);

  onMount(() => {
    if (!auth.isLoggedIn) { goto('/dang-nhap'); return; }
    loadAll();
  });

  async function loadAll() {
    loading = true;
    try {
      [history, favVideos, favSeries, followed] = await Promise.all([
        api.history.list(20),
        api.favorites.videos(),
        api.favorites.series(),
        api.follows.series(),
      ]);
    } catch {
      // silent
    } finally {
      loading = false;
    }
  }

  async function clearHistory() {
    await api.history.clear().catch(() => {});
    history = [];
  }

  function timeAgo(dateStr: string) {
    const diff = Date.now() - new Date(dateStr).getTime();
    const m = Math.floor(diff / 60000);
    if (m < 1) return 'vừa xong';
    if (m < 60) return `${m} phút trước`;
    const h = Math.floor(m / 60);
    if (h < 24) return `${h} giờ trước`;
    return `${Math.floor(h / 24)} ngày trước`;
  }
</script>

<svelte:head><title>Tài khoản — CalaTube</title></svelte:head>

<div class="max-w-4xl mx-auto px-[5%] py-10 space-y-8">
  <!-- Profile header -->
  {#if auth.user}
    <div class="flex items-center gap-4">
      <div class="w-16 h-16 rounded-full bg-gradient-to-br from-purple-600 to-pink-600
                  flex items-center justify-center text-white text-2xl font-bold">
        {(auth.user.displayName || auth.user.username)[0].toUpperCase()}
      </div>
      <div>
        <h1 class="text-xl font-bold text-white">{auth.user.displayName || auth.user.username}</h1>
        <p class="text-sm text-gray-500">{auth.user.email}</p>
      </div>
    </div>
  {/if}

  <!-- Tabs -->
  <div class="flex gap-1 bg-white/[0.04] border border-white/[0.06] rounded-xl p-1 w-fit">
    {#each ([['history', 'Lịch sử'], ['favorites', 'Yêu thích'], ['following', 'Theo dõi']] as const) as [tab, label]}
      <button onclick={() => activeTab = tab}
        class="px-5 py-2 rounded-lg text-sm font-medium transition-all
               {activeTab === tab ? 'bg-purple-600 text-white' : 'text-gray-400 hover:text-white'}">
        {label}
      </button>
    {/each}
  </div>

  {#if loading}
    <p class="text-gray-600 text-sm">Đang tải...</p>
  {:else}
    <!-- Watch History -->
    {#if activeTab === 'history'}
      <div class="space-y-4">
        <div class="flex items-center justify-between">
          <h2 class="font-bold text-white">Lịch sử xem ({history.length})</h2>
          {#if history.length > 0}
            <button onclick={clearHistory}
              class="text-xs text-gray-500 hover:text-red-400 transition-colors">
              Xóa tất cả
            </button>
          {/if}
        </div>
        {#if history.length === 0}
          <p class="text-sm text-gray-600">Chưa có lịch sử xem nào</p>
        {:else}
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {#each history as entry}
              <a href="/xem/{entry.slug}"
                class="flex gap-3 bg-[#12121f] border border-white/[0.06]
                       hover:border-purple-600/30 rounded-xl p-3 transition-all">
                {#if entry.thumbnailUrl}
                  <img src={entry.thumbnailUrl} alt={entry.title}
                    class="w-24 h-14 object-cover rounded-lg shrink-0" />
                {:else}
                  <div class="w-24 h-14 bg-gray-800 rounded-lg shrink-0"></div>
                {/if}
                <div class="min-w-0">
                  <p class="text-sm text-white line-clamp-2 leading-snug">{entry.title}</p>
                  <p class="text-xs text-gray-600 mt-1">{timeAgo(entry.watchedAt)}</p>
                </div>
              </a>
            {/each}
          </div>
        {/if}
      </div>
    {/if}

    <!-- Favorites -->
    {#if activeTab === 'favorites'}
      <div class="space-y-6">
        {#if favVideos.length > 0}
          <div class="space-y-3">
            <h2 class="font-bold text-white">Video yêu thích ({favVideos.length})</h2>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {#each favVideos as v}
                <a href="/xem/{v.slug}"
                  class="flex gap-3 bg-[#12121f] border border-white/[0.06]
                         hover:border-pink-600/30 rounded-xl p-3 transition-all">
                  {#if v.thumbnailUrl}
                    <img src={v.thumbnailUrl} alt={v.title}
                      class="w-24 h-14 object-cover rounded-lg shrink-0" />
                  {:else}
                    <div class="w-24 h-14 bg-gray-800 rounded-lg shrink-0"></div>
                  {/if}
                  <div class="min-w-0">
                    <p class="text-sm text-white line-clamp-2 leading-snug">{v.title}</p>
                  </div>
                </a>
              {/each}
            </div>
          </div>
        {/if}

        {#if favSeries.length > 0}
          <div class="space-y-3">
            <h2 class="font-bold text-white">Series yêu thích ({favSeries.length})</h2>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {#each favSeries as s}
                <a href="/series/{s.slug}"
                  class="flex gap-3 bg-[#12121f] border border-white/[0.06]
                         hover:border-pink-600/30 rounded-xl p-3 transition-all">
                  {#if s.thumbnailUrl}
                    <img src={s.thumbnailUrl} alt={s.title}
                      class="w-24 h-14 object-cover rounded-lg shrink-0" />
                  {:else}
                    <div class="w-24 h-14 bg-gray-800 rounded-lg shrink-0"></div>
                  {/if}
                  <div class="min-w-0">
                    <p class="text-sm text-white line-clamp-2 leading-snug">{s.title}</p>
                    <p class="text-xs text-gray-500 mt-1">{s.totalEpisodes} tập</p>
                  </div>
                </a>
              {/each}
            </div>
          </div>
        {/if}

        {#if favVideos.length === 0 && favSeries.length === 0}
          <p class="text-sm text-gray-600">Chưa có mục yêu thích nào</p>
        {/if}
      </div>
    {/if}

    <!-- Following -->
    {#if activeTab === 'following'}
      <div class="space-y-4">
        <h2 class="font-bold text-white">Series đang theo dõi ({followed.length})</h2>
        {#if followed.length === 0}
          <p class="text-sm text-gray-600">Chưa theo dõi series nào</p>
        {:else}
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {#each followed as s}
              <a href="/series/{s.slug}"
                class="flex gap-3 bg-[#12121f] border border-white/[0.06]
                       hover:border-purple-600/30 rounded-xl p-3 transition-all">
                {#if s.thumbnailUrl}
                  <img src={s.thumbnailUrl} alt={s.title}
                    class="w-24 h-14 object-cover rounded-lg shrink-0" />
                {:else}
                  <div class="w-24 h-14 bg-gray-800 rounded-lg shrink-0"></div>
                {/if}
                <div class="min-w-0">
                  <p class="text-sm text-white line-clamp-2 leading-snug">{s.title}</p>
                  <div class="flex items-center gap-2 mt-1">
                    <span class="text-xs text-gray-500">{s.totalEpisodes} tập</span>
                    {#if s.status === 'ongoing'}
                      <span class="text-xs text-yellow-500">Đang chiếu</span>
                    {/if}
                  </div>
                </div>
              </a>
            {/each}
          </div>
        {/if}
      </div>
    {/if}
  {/if}
</div>
