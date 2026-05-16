<script lang="ts">
  import SeriesCard from '$lib/components/SeriesCard.svelte';
  import type { PageData } from './$types';

  let { data }: { data: PageData } = $props();
  let filter = $state<'all' | 'ongoing' | 'completed'>('all');

  const filtered = $derived(
    filter === 'all' ? data.series : data.series.filter((s) => s.status === filter)
  );
</script>

<svelte:head>
  <title>Bộ truyện — CalaTube</title>
</svelte:head>

<div class="max-w-7xl mx-auto px-[5%] py-10">
  <div class="flex items-center justify-between mb-8 flex-wrap gap-4">
    <h1 class="text-2xl font-bold text-white">Bộ truyện nhiều tập</h1>
    <div class="flex gap-2">
      {#each [['all', 'Tất cả'], ['ongoing', 'Đang chiếu'], ['completed', 'Hoàn thành']] as [val, label]}
        <button onclick={() => filter = val as typeof filter}
          class="text-sm px-4 py-1.5 rounded-full border transition-colors
            {filter === val
              ? 'bg-purple-600 border-purple-600 text-white'
              : 'border-white/10 text-gray-400 hover:text-white hover:border-white/20'}">
          {label}
        </button>
      {/each}
    </div>
  </div>

  {#if filtered.length === 0}
    <p class="text-gray-500 text-center py-20">Chưa có bộ truyện nào.</p>
  {:else}
    <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
      {#each filtered as series}
        <SeriesCard {series} />
      {/each}
    </div>
  {/if}
</div>
