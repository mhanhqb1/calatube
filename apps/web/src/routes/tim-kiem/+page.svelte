<script lang="ts">
  import { goto } from '$app/navigation';
  import VideoCard from '$lib/components/VideoCard.svelte';
  import SeriesCard from '$lib/components/SeriesCard.svelte';
  import type { PageData } from './$types';

  let { data }: { data: PageData } = $props();
  let query = $state(data.q);

  function search(e: Event) {
    e.preventDefault();
    if (query.trim().length >= 2) goto(`/tim-kiem?q=${encodeURIComponent(query.trim())}`);
  }
</script>

<svelte:head>
  <title>{data.q ? `"${data.q}" — Tìm kiếm` : 'Tìm kiếm'} — CalaTube</title>
</svelte:head>

<div class="max-w-6xl mx-auto px-[5%] py-10">
  <form onsubmit={search} class="mb-8 flex gap-3 max-w-2xl">
    <div class="flex-1 flex items-center gap-2 bg-white/[0.06] border border-white/10 rounded-xl
                px-4 py-3 focus-within:border-purple-600 focus-within:ring-2 focus-within:ring-purple-600/20">
      <svg class="w-5 h-5 text-gray-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
          d="M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0z"/>
      </svg>
      <input bind:value={query} placeholder="Tìm kiếm truyện..."
        class="flex-1 bg-transparent border-none outline-none text-white placeholder-gray-500" />
    </div>
    <button type="submit" class="btn-primary px-6">Tìm</button>
  </form>

  {#if data.q && data.results}
    {@const total = data.results.videos.length + data.results.series.length}
    <p class="text-sm text-gray-400 mb-6">
      Tìm thấy <span class="text-white font-semibold">{total}</span> kết quả cho
      "<span class="text-purple-300">{data.q}</span>"
    </p>

    {#if data.results.videos.length > 0}
      <section class="mb-10">
        <h2 class="text-lg font-bold text-white mb-4">Video ({data.results.videos.length})</h2>
        <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {#each data.results.videos as video}
            <VideoCard {video} />
          {/each}
        </div>
      </section>
    {/if}

    {#if data.results.series.length > 0}
      <section>
        <h2 class="text-lg font-bold text-white mb-4">Bộ truyện ({data.results.series.length})</h2>
        <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {#each data.results.series as series}
            <SeriesCard {series} />
          {/each}
        </div>
      </section>
    {/if}

    {#if total === 0}
      <div class="text-center py-20 text-gray-500">
        <p class="text-lg">Không tìm thấy kết quả nào cho "{data.q}"</p>
        <p class="text-sm mt-2">Thử từ khóa khác hoặc kiểm tra chính tả.</p>
      </div>
    {/if}
  {:else if !data.q}
    <div class="text-center py-20 text-gray-500">
      <p>Nhập từ khóa để tìm kiếm truyện, series...</p>
    </div>
  {/if}
</div>
