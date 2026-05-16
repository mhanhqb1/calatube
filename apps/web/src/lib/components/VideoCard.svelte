<script lang="ts">
  import type { VideoSummary } from '$lib/api.js';
  import { formatViews, formatDuration } from '$lib/api.js';

  let { video }: { video: VideoSummary } = $props();

  const thumb = video.thumbnailUrl ?? `https://img.youtube.com/vi/${video.youtubeId}/maxresdefault.jpg`;
</script>

<a href="/xem/{video.slug}" class="group block">
  <div class="relative aspect-video rounded-xl overflow-hidden bg-[#13131f]">
    <img
      src={thumb}
      alt={video.title}
      loading="lazy"
      class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
    />
    {#if video.duration}
      <span class="absolute bottom-2 right-2 bg-black/80 text-white text-xs font-medium px-1.5 py-0.5 rounded">
        {formatDuration(video.duration)}
      </span>
    {/if}
    {#if video.type === 'series' && video.seriesOrder}
      <span class="absolute top-2 left-2 bg-[#7c3aed] text-white text-xs font-semibold px-2 py-0.5 rounded">
        Tập {video.seriesOrder}
      </span>
    {/if}
    <div class="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
      <div class="w-12 h-12 rounded-full bg-white/90 flex items-center justify-center">
        <svg class="w-5 h-5 fill-[#080810] ml-0.5" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
      </div>
    </div>
  </div>
  <div class="mt-2 px-0.5">
    <h3 class="text-sm font-semibold text-[#f8fafc] line-clamp-2 leading-snug group-hover:text-[#a78bfa] transition-colors">
      {video.title}
    </h3>
    <p class="text-xs text-[#6b7280] mt-1">{formatViews(video.viewCount)}</p>
  </div>
</a>
