<script lang="ts">
  import FavoriteButton from '$lib/components/FavoriteButton.svelte';
  import FollowButton from '$lib/components/FollowButton.svelte';
  import type { PageData } from './$types';

  let { data }: { data: PageData } = $props();
  const { series } = data;
</script>

<svelte:head>
  <title>{series.title} — CalaTube</title>
  <meta name="description" content={series.description?.slice(0, 160) ?? series.title} />
  <meta property="og:image" content={series.thumbnailUrl ?? ''} />
</svelte:head>

<div class="max-w-5xl mx-auto px-[5%] py-10 space-y-8">
  <!-- Header -->
  <div class="flex flex-col md:flex-row gap-8">
    {#if series.thumbnailUrl}
      <div class="w-full md:w-72 aspect-video md:aspect-auto md:h-48 rounded-xl overflow-hidden shrink-0">
        <img src={series.thumbnailUrl} alt={series.title} class="w-full h-full object-cover" />
      </div>
    {/if}
    <div class="space-y-3 flex-1">
      <div class="flex items-center gap-3 flex-wrap">
        <span class="text-xs px-2.5 py-1 rounded-full font-semibold
          {series.status === 'completed' ? 'bg-green-600 text-white' : 'bg-yellow-500 text-black'}">
          {series.status === 'completed' ? 'Hoàn thành' : 'Đang chiếu'}
        </span>
        <span class="text-sm text-gray-400">{series.totalEpisodes} tập</span>
      </div>
      <h1 class="text-2xl lg:text-3xl font-bold text-white">{series.title}</h1>

      <div class="flex flex-wrap gap-2">
        {#each series.genres as genre}
          <a href="/the-loai/{genre.slug}"
            class="text-xs px-3 py-1 rounded-full font-medium text-white"
            style="background:{genre.color || '#7c3aed'}">
            {genre.name}
          </a>
        {/each}
      </div>

      {#if series.description}
        <p class="text-sm text-gray-400 leading-relaxed">{series.description}</p>
      {/if}

      <div class="flex items-center gap-3 flex-wrap pt-1">
        {#if series.episodes.length > 0}
          <a href="/xem/{series.episodes[0].slug}" class="btn-primary">
            ▶ Xem từ đầu
          </a>
        {/if}
        <FavoriteButton type="series" id={series.id} />
        <FollowButton seriesId={series.id} />
      </div>
    </div>
  </div>

  <!-- Episode list -->
  <div>
    <h2 class="text-lg font-bold text-white mb-4">Danh sách tập</h2>
    <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
      {#each series.episodes as ep}
        <a href="/xem/{ep.slug}"
          class="flex items-center gap-3 bg-[#12121f] border border-white/[0.06]
                 hover:border-purple-600/40 hover:bg-[#1a1a2e] rounded-xl p-3 transition-all">
          {#if ep.thumbnailUrl}
            <img src={ep.thumbnailUrl} alt={ep.title}
              class="w-20 h-12 object-cover rounded-lg shrink-0" />
          {:else}
            <div class="w-20 h-12 bg-gray-800 rounded-lg shrink-0 flex items-center justify-center">
              <span class="text-gray-500 text-xs">#{ep.seriesOrder}</span>
            </div>
          {/if}
          <div class="min-w-0">
            <p class="text-xs text-purple-400 font-semibold">Tập {ep.seriesOrder}</p>
            <p class="text-sm text-white line-clamp-2 leading-snug">{ep.title}</p>
          </div>
        </a>
      {/each}
    </div>
  </div>
</div>
