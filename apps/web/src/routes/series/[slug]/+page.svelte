<script lang="ts">
  import type { PageData } from './$types';
  import { formatViews } from '$lib/api.js';
  import FollowButton from '$lib/components/FollowButton.svelte';

  let { data }: { data: PageData } = $props();
  const { series, episodes, genres, tags } = data;
</script>

<svelte:head>
  <title>{series.title} — CalaTube</title>
  <meta name="description" content={series.description ?? series.title} />
</svelte:head>

<div class="max-w-5xl mx-auto px-4 py-8">
  <!-- Header -->
  <div class="flex flex-col sm:flex-row gap-6 mb-10">
    {#if series.thumbnailUrl}
      <div class="w-full sm:w-52 shrink-0 aspect-video sm:aspect-[2/3] rounded-2xl overflow-hidden bg-[#13131f]">
        <img src={series.thumbnailUrl} alt={series.title} class="w-full h-full object-cover"/>
      </div>
    {/if}
    <div class="flex-1 min-w-0">
      <div class="flex flex-wrap gap-2 mb-3">
        {#each genres as g}
          <a href="/the-loai/{g.slug}"
             class="px-3 py-1 rounded-full text-xs font-medium border transition-colors"
             style="border-color:{g.color ?? '#7c3aed'}40;color:{g.color ?? '#a78bfa'};background:{g.color ?? '#7c3aed'}15;">
            {g.name}
          </a>
        {/each}
      </div>
      <h1 class="text-3xl font-bold text-[#f8fafc] mb-3">{series.title}</h1>
      <div class="flex flex-wrap items-center gap-4 text-sm text-[#9ca3af] mb-4">
        <span class="flex items-center gap-1.5">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
            <path d="M7 4v16M17 4v16M3 8h4m10 0h4M3 12h18M3 16h4m10 0h4"/>
          </svg>
          {series.totalEpisodes} tập
        </span>
        <span class="flex items-center gap-1.5">
          <span class="w-2 h-2 rounded-full {series.status === 'completed' ? 'bg-green-400' : 'bg-[#ec4899]'}"></span>
          {series.status === 'completed' ? 'Hoàn thành' : 'Đang chiếu'}
        </span>
      </div>
      {#if series.description}
        <p class="text-sm text-[#9ca3af] leading-relaxed mb-4">{series.description}</p>
      {/if}
      <div class="flex flex-wrap gap-3">
        {#if episodes.length}
          <a href="/xem/{episodes[0].slug}"
             class="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#7c3aed] text-white font-semibold hover:bg-[#6d28d9] transition-colors">
            <svg class="w-5 h-5 fill-white" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
            Xem từ Tập 1
          </a>
        {/if}
        <FollowButton seriesId={series.id} />
      </div>
      {#if tags.length}
        <div class="flex flex-wrap gap-2 mt-4">
          {#each tags as tag}
            <span class="px-3 py-1 rounded-full bg-[#1e1e2e] text-xs text-[#9ca3af]">#{tag.name}</span>
          {/each}
        </div>
      {/if}
    </div>
  </div>

  <!-- Episodes grid -->
  <div>
    <h2 class="text-lg font-bold text-[#f8fafc] mb-5">Danh sách tập ({episodes.length})</h2>
    <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
      {#each episodes as ep}
        <a href="/xem/{ep.slug}" class="group block">
          <div class="relative aspect-video rounded-xl overflow-hidden bg-[#13131f]">
            <img src={ep.thumbnailUrl ?? `https://img.youtube.com/vi/${ep.youtubeId}/mqdefault.jpg`}
                 alt="Tập {ep.seriesOrder}" loading="lazy"
                 class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"/>
            <span class="absolute top-2 left-2 bg-[#7c3aed] text-white text-xs font-bold px-2 py-0.5 rounded">
              Tập {ep.seriesOrder}
            </span>
          </div>
          <p class="mt-2 text-xs font-medium text-[#e2e8f0] line-clamp-2 group-hover:text-[#a78bfa] transition-colors">
            {ep.title}
          </p>
          <p class="text-xs text-[#6b7280] mt-0.5">{formatViews(ep.viewCount)}</p>
        </a>
      {/each}
    </div>
  </div>
</div>
