<script lang="ts">
  import type { PageData } from './$types';
  import VideoCard from '$lib/components/VideoCard.svelte';

  let { data }: { data: PageData } = $props();

  const { latestVideos, genres, genreSections } = data;
</script>

<svelte:head>
  <title>CalaTube — Xem truyện theo cách mới</title>
  <meta name="description" content="Khám phá hàng nghìn truyện ngắn dạng video được tuyển chọn. Tình cảm, kinh dị, hài hước và nhiều thể loại hơn nữa." />
</svelte:head>

<div class="max-w-7xl mx-auto px-4 py-8 space-y-12">

  <!-- Hero -->
  <section class="text-center py-8">
    <h1 class="text-4xl sm:text-5xl font-bold mb-3">
      <span class="text-[#a78bfa]">Xem truyện</span>
      <span class="text-[#f8fafc]"> theo cách mới</span>
    </h1>
    <p class="text-[#9ca3af] text-lg mb-6">Hàng nghìn truyện ngắn video — tình cảm, kinh dị, hài hước và nhiều hơn nữa</p>

    <!-- Search bar -->
    <form action="/tim-kiem" method="GET" class="max-w-lg mx-auto">
      <div class="relative">
        <svg class="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#6b7280]" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
          <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
        </svg>
        <input
          name="q"
          type="search"
          placeholder="Tìm kiếm truyện..."
          class="w-full pl-12 pr-4 py-3.5 rounded-2xl bg-[#13131f] border border-[#1e1e2e] text-[#e2e8f0] placeholder-[#6b7280] focus:outline-none focus:border-[#7c3aed] transition-colors text-sm"
        />
        <button type="submit" class="absolute right-2 top-1/2 -translate-y-1/2 px-4 py-2 rounded-xl bg-[#7c3aed] text-white text-sm font-semibold hover:bg-[#6d28d9] transition-colors">
          Tìm
        </button>
      </div>
    </form>

    <!-- Genre chips -->
    <div class="flex flex-wrap justify-center gap-2 mt-5">
      {#each genres as g}
        <a
          href="/the-loai/{g.slug}"
          class="px-4 py-1.5 rounded-full text-sm font-medium border transition-colors"
          style="border-color: {g.color ?? '#7c3aed'}22; color: {g.color ?? '#a78bfa'}; background: {g.color ?? '#7c3aed'}11;"
        >
          {g.name}
        </a>
      {/each}
    </div>
  </section>

  <!-- Latest videos -->
  {#if latestVideos.length}
    <section>
      <div class="flex items-baseline justify-between mb-5">
        <h2 class="text-xl font-bold text-[#f8fafc]">Mới nhất</h2>
        <a href="/tim-kiem" class="text-sm text-[#a78bfa] hover:text-[#c4b5fd] transition-colors">Xem thêm →</a>
      </div>
      <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
        {#each latestVideos as video}
          <VideoCard {video} />
        {/each}
      </div>
    </section>
  {/if}

  <!-- Genre sections -->
  {#each genreSections as { genre, videos }}
    {#if videos.length}
      <section>
        <div class="flex items-baseline justify-between mb-5">
          <h2 class="text-xl font-bold" style="color: {genre.color ?? '#a78bfa'}">
            {genre.name}
          </h2>
          <a href="/the-loai/{genre.slug}" class="text-sm text-[#a78bfa] hover:text-[#c4b5fd] transition-colors">Xem thêm →</a>
        </div>
        <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
          {#each videos as video}
            <VideoCard {video} />
          {/each}
        </div>
      </section>
    {/if}
  {/each}

</div>
