<script lang="ts">
  import VideoCard from '$lib/components/VideoCard.svelte';
  import type { PageData } from './$types';

  let { data }: { data: PageData } = $props();
  const { latest, genreVideos } = data;

  const hero = latest[0];
  const featured = latest.slice(1, 5);
</script>

<svelte:head>
  <title>CalaTube — Xem truyện theo cách mới</title>
  <meta name="description" content="Nền tảng xem truyện video ngắn tổng hợp từ YouTube" />
</svelte:head>

<!-- Hero -->
{#if hero}
  <section class="relative px-[5%] pt-8 pb-12">
    <div class="max-w-7xl mx-auto flex flex-col lg:flex-row gap-8 items-center">
      <div class="w-full lg:w-2/3 aspect-video rounded-2xl overflow-hidden shadow-2xl
                  ring-1 ring-white/10">
        {#if hero.thumbnailUrl}
          <a href="/xem/{hero.slug}">
            <img src={hero.thumbnailUrl} alt={hero.title}
              class="w-full h-full object-cover hover:scale-105 transition-transform duration-500" />
          </a>
        {/if}
      </div>
      <div class="lg:w-1/3 space-y-4">
        <span class="inline-block text-xs font-semibold uppercase tracking-widest text-purple-400">
          Nổi bật
        </span>
        <h1 class="text-2xl lg:text-3xl font-bold text-white leading-tight">{hero.title}</h1>
        {#if hero.seriesTitle}
          <p class="text-purple-300 text-sm">{hero.seriesTitle} • Tập {hero.seriesOrder}</p>
        {/if}
        <a href="/xem/{hero.slug}" class="btn-primary inline-block mt-2">
          ▶ Xem ngay
        </a>
      </div>
    </div>
  </section>
{/if}

<!-- Mới nhất -->
<section class="px-[5%] py-8 max-w-7xl mx-auto">
  <h2 class="text-xl font-bold text-white mb-5 flex items-center gap-2">
    <span class="w-1 h-6 rounded-full bg-gradient-to-b from-purple-500 to-pink-500 inline-block"></span>
    Mới nhất
  </h2>
  <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
    {#each featured as video}
      <VideoCard {video} />
    {/each}
  </div>
</section>

<!-- Theo thể loại -->
{#each genreVideos as { genre, videos }}
  {#if videos.length > 0}
    <section class="px-[5%] py-6 max-w-7xl mx-auto">
      <div class="flex items-center justify-between mb-5">
        <h2 class="text-xl font-bold text-white flex items-center gap-2">
          <span class="w-1 h-6 rounded-full inline-block"
            style="background:{genre.color || '#7c3aed'}"></span>
          {genre.name}
        </h2>
        <a href="/the-loai/{genre.slug}"
          class="text-sm text-purple-400 hover:text-purple-300 transition-colors">
          Xem tất cả →
        </a>
      </div>
      <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
        {#each videos as video}
          <VideoCard {video} />
        {/each}
      </div>
    </section>
  {/if}
{/each}

{#if latest.length === 0}
  <div class="flex flex-col items-center justify-center py-32 text-gray-500">
    <svg class="w-16 h-16 mb-4 opacity-30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1"
        d="M15 10l4.553-2.07A1 1 0 0121 8.845v6.31a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"/>
    </svg>
    <p class="text-lg">Chưa có video nào. Vào Admin để thêm video!</p>
    <a href="/admin" class="btn-primary mt-4">Vào Admin</a>
  </div>
{/if}
