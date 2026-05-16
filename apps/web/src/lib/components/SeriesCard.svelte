<script lang="ts">
  import type { SeriesCard } from '$lib/api';

  let { series }: { series: SeriesCard } = $props();
</script>

<a href="/series/{series.slug}" class="card block group overflow-hidden">
  <div class="relative aspect-video bg-gray-900 overflow-hidden rounded-t-xl">
    {#if series.thumbnailUrl}
      <img src={series.thumbnailUrl} alt={series.title}
        class="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
        loading="lazy" />
    {:else}
      <div class="w-full h-full flex items-center justify-center bg-gradient-to-br from-purple-900/40 to-pink-900/40">
        <svg class="w-12 h-12 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1"
            d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"/>
        </svg>
      </div>
    {/if}

    <span class="absolute top-2 left-2 text-xs px-2 py-0.5 rounded-full font-semibold
      {series.status === 'completed' ? 'bg-green-600 text-white' : 'bg-yellow-500 text-black'}">
      {series.status === 'completed' ? 'Hoàn thành' : 'Đang chiếu'}
    </span>

    <div class="absolute bottom-0 left-0 right-0 h-16
      bg-gradient-to-t from-black/90 to-transparent"></div>

    <span class="absolute bottom-2 right-2 text-xs text-gray-300 bg-black/60 px-1.5 py-0.5 rounded">
      {series.totalEpisodes} tập
    </span>
  </div>

  <div class="p-3">
    <h3 class="text-sm font-semibold text-white line-clamp-2 leading-snug">{series.title}</h3>
  </div>
</a>
