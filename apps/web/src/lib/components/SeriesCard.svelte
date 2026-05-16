<script lang="ts">
  import type { SeriesSummary } from '$lib/api.js';

  let { series }: { series: SeriesSummary } = $props();
</script>

<a href="/series/{series.slug}" class="group block">
  <div class="relative aspect-video rounded-xl overflow-hidden bg-[#13131f]">
    {#if series.thumbnailUrl}
      <img
        src={series.thumbnailUrl}
        alt={series.title}
        loading="lazy"
        class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
      />
    {:else}
      <div class="w-full h-full bg-gradient-to-br from-[#7c3aed]/30 to-[#ec4899]/20 flex items-center justify-center">
        <svg class="w-12 h-12 text-[#7c3aed]/50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M7 4v16M17 4v16M3 8h4m10 0h4M3 12h18M3 16h4m10 0h4M4 20h16a1 1 0 001-1V5a1 1 0 00-1-1H4a1 1 0 00-1 1v14a1 1 0 001 1z"/>
        </svg>
      </div>
    {/if}
    <div class="absolute bottom-0 left-0 right-0 p-2 bg-gradient-to-t from-black/70 to-transparent flex items-center gap-2">
      <span class="text-xs text-white font-medium">{series.totalEpisodes} tập</span>
      <span class="w-1 h-1 rounded-full bg-white/50"></span>
      <span class="text-xs text-white/80">{series.status === 'completed' ? 'Hoàn thành' : 'Đang chiếu'}</span>
    </div>
  </div>
  <div class="mt-2 px-0.5">
    <h3 class="text-sm font-semibold text-[#f8fafc] line-clamp-2 leading-snug group-hover:text-[#a78bfa] transition-colors">
      {series.title}
    </h3>
    <div class="flex items-center gap-1 mt-1">
      <span class="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full border border-[#7c3aed]/40 text-[#a78bfa]">
        <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"/></svg>
        Series
      </span>
    </div>
  </div>
</a>
