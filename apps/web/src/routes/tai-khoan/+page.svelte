<script lang="ts">
  import { onMount } from 'svelte';
  import { goto } from '$app/navigation';
  import { auth } from '$lib/auth.svelte.js';
  import { api, formatViews } from '$lib/api.js';
  import type { VideoSummary, SeriesSummary } from '$lib/api.js';

  type Tab = 'history' | 'favorites' | 'follows';

  let tab = $state<Tab>('history');
  let history = $state<(VideoSummary & { watchedAt: string })[]>([]);
  let favorites = $state<(VideoSummary & { favoritedAt: string })[]>([]);
  let follows = $state<(SeriesSummary & { followedAt: string })[]>([]);
  let loaded = $state({ history: false, favorites: false, follows: false });
  let loading = $state(false);
  let logoutLoading = $state(false);

  onMount(async () => {
    // Wait for auth init
    while (auth.loading) await new Promise((r) => setTimeout(r, 50));
    if (!auth.isLoggedIn) { goto('/dang-nhap'); return; }
    await loadTab('history');
  });

  async function loadTab(t: Tab) {
    if (loaded[t]) { tab = t; return; }
    tab = t;
    loading = true;
    try {
      if (t === 'history') history = await api.user.history.list();
      else if (t === 'favorites') favorites = await api.user.favorites.list();
      else if (t === 'follows') follows = await api.user.follows.list();
      loaded[t] = true;
    } finally {
      loading = false;
    }
  }

  async function handleLogout() {
    logoutLoading = true;
    await auth.logout();
    goto('/');
  }
</script>

<svelte:head>
  <title>Tài khoản — CalaTube</title>
</svelte:head>

{#if auth.loading}
  <div class="flex items-center justify-center min-h-[60vh] text-[#6b7280]">Đang tải...</div>
{:else if auth.user}
  <div class="max-w-4xl mx-auto px-4 py-8">
    <!-- Profile header -->
    <div class="flex items-center gap-5 mb-10 p-6 rounded-2xl bg-[#13131f] border border-[#1e1e2e]">
      <div class="w-16 h-16 rounded-full bg-[#7c3aed]/20 flex items-center justify-center shrink-0">
        {#if auth.user.avatarUrl}
          <img src={auth.user.avatarUrl} alt={auth.user.username} class="w-full h-full rounded-full object-cover"/>
        {:else}
          <span class="text-[#a78bfa] font-bold text-2xl">{auth.user.username[0].toUpperCase()}</span>
        {/if}
      </div>
      <div class="flex-1 min-w-0">
        <p class="text-lg font-bold text-[#f8fafc]">{auth.user.username}</p>
        <p class="text-sm text-[#6b7280]">{auth.user.email}</p>
        {#if auth.user.role === 'admin'}
          <span class="inline-block mt-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-[#7c3aed]/20 text-[#a78bfa]">Admin</span>
        {/if}
      </div>
      <button
        onclick={handleLogout}
        disabled={logoutLoading}
        class="px-4 py-2 rounded-xl text-sm font-medium text-[#9ca3af] hover:text-red-400 hover:bg-red-500/10 border border-[#1e1e2e] hover:border-red-500/20 transition-colors disabled:opacity-50"
      >
        {logoutLoading ? '...' : 'Đăng xuất'}
      </button>
    </div>

    <!-- Tabs -->
    <div class="flex gap-1 mb-6 p-1 rounded-xl bg-[#13131f] border border-[#1e1e2e] w-fit">
      {#each ([['history', 'Lịch sử xem'], ['favorites', 'Yêu thích'], ['follows', 'Đang theo dõi']] as const) as [key, label]}
        <button
          onclick={() => loadTab(key)}
          class="px-4 py-2 rounded-lg text-sm font-medium transition-colors
            {tab === key ? 'bg-[#7c3aed] text-white' : 'text-[#9ca3af] hover:text-[#f8fafc]'}"
        >
          {label}
        </button>
      {/each}
    </div>

    {#if loading}
      <div class="text-center text-[#6b7280] py-12">Đang tải...</div>
    {:else if tab === 'history'}
      {#if history.length === 0}
        <p class="text-[#6b7280] text-sm py-8 text-center">Chưa có lịch sử xem.</p>
      {:else}
        <div class="space-y-3">
          {#each history as v}
            <a href="/xem/{v.slug}" class="flex gap-4 p-3 rounded-xl bg-[#13131f] border border-[#1e1e2e] hover:border-[#7c3aed]/30 transition-colors group">
              <div class="w-32 shrink-0 aspect-video rounded-lg overflow-hidden bg-[#0f0f1a]">
                <img src={v.thumbnailUrl ?? `https://img.youtube.com/vi/${v.youtubeId}/mqdefault.jpg`}
                     alt={v.title} loading="lazy" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"/>
              </div>
              <div class="min-w-0 flex-1">
                <p class="text-sm font-semibold text-[#f8fafc] line-clamp-2 group-hover:text-[#a78bfa] transition-colors">{v.title}</p>
                <p class="text-xs text-[#6b7280] mt-1">{formatViews(v.viewCount)}</p>
                <p class="text-xs text-[#4b5563] mt-0.5">{new Date(v.watchedAt).toLocaleDateString('vi-VN')}</p>
              </div>
            </a>
          {/each}
        </div>
      {/if}

    {:else if tab === 'favorites'}
      {#if favorites.length === 0}
        <p class="text-[#6b7280] text-sm py-8 text-center">Chưa có video yêu thích.</p>
      {:else}
        <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {#each favorites as v}
            <a href="/xem/{v.slug}" class="group block">
              <div class="aspect-video rounded-xl overflow-hidden bg-[#13131f]">
                <img src={v.thumbnailUrl ?? `https://img.youtube.com/vi/${v.youtubeId}/mqdefault.jpg`}
                     alt={v.title} loading="lazy"
                     class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"/>
              </div>
              <p class="mt-2 text-xs font-medium text-[#e2e8f0] line-clamp-2 group-hover:text-[#a78bfa] transition-colors">{v.title}</p>
              <p class="text-xs text-[#6b7280] mt-0.5">{formatViews(v.viewCount)}</p>
            </a>
          {/each}
        </div>
      {/if}

    {:else if tab === 'follows'}
      {#if follows.length === 0}
        <p class="text-[#6b7280] text-sm py-8 text-center">Chưa theo dõi series nào.</p>
      {:else}
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {#each follows as s}
            <a href="/series/{s.slug}" class="flex gap-4 p-4 rounded-xl bg-[#13131f] border border-[#1e1e2e] hover:border-[#7c3aed]/30 transition-colors group">
              {#if s.thumbnailUrl}
                <div class="w-20 shrink-0 aspect-video rounded-lg overflow-hidden bg-[#0f0f1a]">
                  <img src={s.thumbnailUrl} alt={s.title} loading="lazy" class="w-full h-full object-cover"/>
                </div>
              {/if}
              <div class="min-w-0">
                <p class="text-sm font-semibold text-[#f8fafc] line-clamp-2 group-hover:text-[#a78bfa] transition-colors">{s.title}</p>
                <p class="text-xs text-[#9ca3af] mt-1">{s.totalEpisodes} tập ·
                  <span class="{s.status === 'completed' ? 'text-green-400' : 'text-[#ec4899]'}">
                    {s.status === 'completed' ? 'Hoàn thành' : 'Đang chiếu'}
                  </span>
                </p>
              </div>
            </a>
          {/each}
        </div>
      {/if}
    {/if}
  </div>
{/if}
