<script lang="ts">
  import type { VideoCard } from '$lib/api';

  let { video }: { video: VideoCard } = $props();

  function formatViews(n: number): string {
    if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + 'tr';
    if (n >= 1_000) return (n / 1_000).toFixed(0) + 'k';
    return String(n);
  }
</script>

<a href="/xem/{video.slug}" class="card block group overflow-hidden">
  <div class="relative aspect-video bg-gray-900 overflow-hidden rounded-t-xl">
    {#if video.thumbnailUrl}
      <img src={video.thumbnailUrl} alt={video.title}
        class="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
        loading="lazy" />
    {:else}
      <div class="w-full h-full flex items-center justify-center text-gray-600">
        <svg class="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1"
            d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"/>
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1"
            d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
        </svg>
      </div>
    {/if}

    {#if video.type === 'series' && video.seriesOrder}
      <span class="absolute top-2 right-2 bg-purple-600 text-white text-xs font-semibold px-2 py-0.5 rounded-full">
        Tập {video.seriesOrder}
      </span>
    {/if}

    <div class="absolute bottom-0 left-0 right-0 h-16
      bg-gradient-to-t from-black/90 to-transparent"></div>

    <span class="absolute bottom-2 right-2 text-xs text-gray-300 bg-black/60 px-1.5 py-0.5 rounded">
      {formatViews(video.viewCount)} lượt xem
    </span>
  </div>

  <div class="p-3">
    <h3 class="text-sm font-semibold text-white line-clamp-2 leading-snug">{video.title}</h3>
    {#if video.seriesTitle}
      <p class="text-xs text-purple-400 mt-1 truncate">{video.seriesTitle}</p>
    {/if}
  </div>
</a>
