<script lang="ts">
  import VideoCard from '$lib/components/VideoCard.svelte';
  import Comments from '$lib/components/Comments.svelte';
  import FavoriteButton from '$lib/components/FavoriteButton.svelte';
  import { api } from '$lib/api.js';
  import { auth } from '$lib/auth.svelte.js';
  import type { PageData } from './$types';

  let { data }: { data: PageData } = $props();
  const { video, related, episodes } = data;

  const embedUrl = `https://www.youtube-nocookie.com/embed/${video.youtubeId}?rel=0&modestbranding=1&autoplay=1`;

  const currentIndex = episodes.findIndex((e) => e.slug === video.slug);
  const prevEp = currentIndex > 0 ? episodes[currentIndex - 1] : null;
  const nextEp = currentIndex >= 0 && currentIndex < episodes.length - 1 ? episodes[currentIndex + 1] : null;

  // Record watch history when logged in
  $effect(() => {
    if (auth.isLoggedIn) {
      api.history.record(video.id).catch(() => {});
    }
  });
</script>

<svelte:head>
  <title>{video.title} — CalaTube</title>
  <meta name="description" content={video.description?.slice(0, 160) ?? video.title} />
  <meta property="og:title" content={video.title} />
  <meta property="og:image" content={video.thumbnailUrl ?? ''} />
  <meta property="og:type" content="video.other" />
</svelte:head>

<div class="max-w-7xl mx-auto px-[5%] py-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
  <!-- Main content -->
  <div class="lg:col-span-2 space-y-6">
    <!-- Player -->
    <div class="aspect-video w-full rounded-2xl overflow-hidden bg-black shadow-2xl ring-1 ring-white/10">
      <iframe
        src={embedUrl}
        title={video.title}
        class="w-full h-full"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowfullscreen
      ></iframe>
    </div>

    <!-- Title & meta -->
    <div class="space-y-3">
      <div class="flex items-start justify-between gap-4 flex-wrap">
        <h1 class="text-xl lg:text-2xl font-bold text-white leading-snug flex-1">{video.title}</h1>
        <FavoriteButton type="video" id={video.id} />
      </div>

      {#if video.type === 'series' && video.seriesTitle}
        <div class="flex items-center gap-3 text-sm">
          <a href="/series/{video.seriesSlug}" class="text-purple-400 hover:text-purple-300 font-semibold">
            {video.seriesTitle}
          </a>
          <span class="text-gray-500">•</span>
          <span class="text-gray-300">Tập {video.seriesOrder}/{video.totalEpisodes}</span>
          {#if video.seriesStatus === 'completed'}
            <span class="bg-green-600 text-white text-xs px-2 py-0.5 rounded-full">Hoàn thành</span>
          {:else}
            <span class="bg-yellow-500 text-black text-xs px-2 py-0.5 rounded-full">Đang chiếu</span>
          {/if}
        </div>

        <!-- Prev / Next -->
        <div class="flex gap-3">
          {#if prevEp}
            <a href="/xem/{prevEp.slug}" class="btn-ghost text-sm flex items-center gap-1">
              ← Tập {currentIndex}
            </a>
          {/if}
          {#if nextEp}
            <a href="/xem/{nextEp.slug}" class="btn-primary text-sm flex items-center gap-1">
              Tập {currentIndex + 2} →
            </a>
          {/if}
        </div>
      {/if}

      <!-- Genres & Tags -->
      <div class="flex flex-wrap gap-2">
        {#each video.genres as genre}
          <a href="/the-loai/{genre.slug}"
            class="text-xs px-3 py-1 rounded-full font-medium text-white transition-opacity hover:opacity-80"
            style="background:{genre.color || '#7c3aed'}">
            {genre.name}
          </a>
        {/each}
        {#each video.tags as tag}
          <span class="text-xs px-3 py-1 rounded-full bg-white/[0.07] text-gray-300">#{tag.name}</span>
        {/each}
      </div>

      {#if video.channelName}
        <p class="text-sm text-gray-400">Kênh: <span class="text-white">{video.channelName}</span></p>
      {/if}
    </div>

    <!-- Description -->
    {#if video.description}
      <div class="bg-[#12121f] border border-white/[0.06] rounded-xl p-5">
        <p class="text-sm text-gray-300 whitespace-pre-line leading-relaxed">{video.description}</p>
      </div>
    {/if}

    <!-- Comments -->
    <Comments videoSlug={video.slug} />
  </div>

  <!-- Sidebar -->
  <div class="space-y-6">
    <!-- Episode list -->
    {#if episodes.length > 0}
      <div class="bg-[#12121f] border border-white/[0.06] rounded-xl p-4">
        <h3 class="font-bold text-white mb-3 text-sm">Danh sách tập</h3>
        <div class="space-y-1 max-h-96 overflow-y-auto pr-1">
          {#each episodes as ep}
            <a href="/xem/{ep.slug}"
              class="flex items-center gap-2 p-2 rounded-lg text-sm transition-colors
                {ep.slug === video.slug
                  ? 'bg-purple-600/20 text-purple-300 font-semibold'
                  : 'text-gray-400 hover:bg-white/[0.06] hover:text-white'}">
              <span class="text-xs font-mono w-6 shrink-0 text-center">
                {ep.seriesOrder}
              </span>
              <span class="line-clamp-1">{ep.title}</span>
            </a>
          {/each}
        </div>
      </div>
    {/if}

    <!-- Related -->
    <div>
      <h3 class="font-bold text-white mb-3 text-sm">Video liên quan</h3>
      <div class="space-y-3">
        {#each related.filter((v) => v.slug !== video.slug).slice(0, 5) as v}
          <VideoCard video={v} />
        {/each}
      </div>
    </div>
  </div>
</div>
