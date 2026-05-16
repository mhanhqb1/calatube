<script lang="ts">
  import type { PageData } from './$types';
  import { goto } from '$app/navigation';
  import VideoCard from '$lib/components/VideoCard.svelte';
  import SeriesCard from '$lib/components/SeriesCard.svelte';

  let { data }: { data: PageData } = $props();

  let q = $state(data.query ?? '');
  let type = $state('');

  function search() {
    const params = new URLSearchParams({ q });
    if (type) params.set('type', type);
    goto(`/tim-kiem?${params}`);
  }
</script>

<svelte:head>
  <title>{data.query ? `Kết quả "${data.query}"` : 'Tìm kiếm'} — CalaTube</title>
</svelte:head>

<div class="max-w-7xl mx-auto px-4 py-8">
  <h1 class="text-2xl font-bold text-[#f8fafc] mb-6">Tìm kiếm</h1>

  <!-- Search form -->
  <form onsubmit={(e) => { e.preventDefault(); search(); }} class="space-y-4 mb-8">
    <div class="relative">
      <svg class="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#6b7280]" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
        <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
      </svg>
      <input
        bind:value={q}
        type="search"
        placeholder="Nhập tên truyện, từ khóa..."
        class="w-full pl-12 pr-4 py-3.5 rounded-2xl bg-[#13131f] border border-[#1e1e2e] text-[#e2e8f0] placeholder-[#6b7280] focus:outline-none focus:border-[#7c3aed] transition-colors"
      />
    </div>
    <div class="flex flex-wrap gap-3 items-center">
      <span class="text-sm text-[#9ca3af]">Lọc theo:</span>
      {#each [['', 'Tất cả'], ['single', 'Truyện đơn'], ['series', 'Truyện nhiều tập']] as [v, label]}
        <button
          type="button"
          onclick={() => { type = v; search(); }}
          class="px-4 py-1.5 rounded-full text-sm font-medium border transition-colors
            {type === v
              ? 'border-[#7c3aed] bg-[#7c3aed]/10 text-[#a78bfa]'
              : 'border-[#1e1e2e] text-[#9ca3af] hover:border-[#7c3aed]/30 hover:text-[#a78bfa]'}"
        >{label}</button>
      {/each}
      <button type="submit" class="ml-auto px-6 py-2 rounded-xl bg-[#7c3aed] text-white text-sm font-semibold hover:bg-[#6d28d9] transition-colors">
        Tìm kiếm
      </button>
    </div>
  </form>

  {#if data.query}
    <p class="text-sm text-[#9ca3af] mb-6">
      Kết quả cho <span class="text-[#a78bfa] font-semibold">"{data.query}"</span>
      — {data.videos.length + data.series.length} kết quả
    </p>

    {#if data.series.length}
      <section class="mb-10">
        <h2 class="text-lg font-bold text-[#f8fafc] mb-4">Series ({data.series.length})</h2>
        <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {#each data.series as s}
            <SeriesCard series={s} />
          {/each}
        </div>
      </section>
    {/if}

    {#if data.videos.length}
      <section>
        <h2 class="text-lg font-bold text-[#f8fafc] mb-4">Video ({data.videos.length})</h2>
        <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
          {#each data.videos as video}
            <VideoCard {video} />
          {/each}
        </div>
      </section>
    {/if}

    {#if !data.videos.length && !data.series.length}
      <div class="text-center py-20 text-[#6b7280]">
        <svg class="w-16 h-16 mx-auto mb-4 opacity-30" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1">
          <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
        </svg>
        <p class="text-lg">Không tìm thấy kết quả nào cho "{data.query}"</p>
        <p class="text-sm mt-2">Thử tìm với từ khóa khác</p>
      </div>
    {/if}
  {:else}
    <div class="text-center py-20 text-[#6b7280]">
      <p>Nhập từ khóa để bắt đầu tìm kiếm</p>
    </div>
  {/if}
</div>
