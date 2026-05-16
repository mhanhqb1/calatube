<script lang="ts">
  import type { PageData } from './$types';
  import { onMount } from 'svelte';
  import { api, formatViews } from '$lib/api.js';
  import { auth } from '$lib/auth.svelte.js';
  import VideoCard from '$lib/components/VideoCard.svelte';
  import FavoriteButton from '$lib/components/FavoriteButton.svelte';
  import Comments from '$lib/components/Comments.svelte';

  let { data }: { data: PageData } = $props();

  const { video, channel, series, genres, tags, episodes, related } = data;

  const embedSrc = `https://www.youtube-nocookie.com/embed/${video.youtubeId}?rel=0&modestbranding=1&autoplay=1`;

  let currentEpIndex = $derived(
    episodes.findIndex((e) => e.id === video.id)
  );
  let prevEp = $derived(episodes[currentEpIndex - 1] ?? null);
  let nextEp = $derived(episodes[currentEpIndex + 1] ?? null);

  onMount(() => {
    api.videos.view(video.id).catch(() => {});
    if (auth.isLoggedIn) api.user.history.record(video.id).catch(() => {});
  });
</script>

<svelte:head>
  <title>{video.title} — CalaTube</title>
  <meta name="description" content={video.description ?? video.title} />
  <meta property="og:title" content={video.title} />
  <meta property="og:image" content={video.thumbnailUrl ?? ''} />
</svelte:head>

<div class="max-w-7xl mx-auto px-4 py-6">
  <div class="grid lg:grid-cols-[1fr_360px] gap-8">

    <!-- Main column -->
    <div class="min-w-0">
      <!-- Player -->
      <div class="relative aspect-video rounded-2xl overflow-hidden bg-black">
        <iframe
          src={embedSrc}
          title={video.title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowfullscreen
          class="absolute inset-0 w-full h-full"
        ></iframe>
      </div>

      <!-- Title + meta -->
      <div class="mt-5">
        <h1 class="text-xl sm:text-2xl font-bold text-[#f8fafc] leading-snug">{video.title}</h1>

        <!-- Action buttons -->
        <div class="flex flex-wrap gap-3 mt-4">
          <FavoriteButton videoId={video.id} />
        </div>

        <div class="flex flex-wrap items-center gap-3 mt-3 text-sm text-[#9ca3af]">
          <span>{formatViews(video.viewCount)}</span>
          {#if video.publishedAt}
            <span>·</span>
            <span>{new Date(video.publishedAt).toLocaleDateString('vi-VN')}</span>
          {/if}
          {#each genres as g}
            <a href="/the-loai/{g.slug}"
               class="px-2.5 py-0.5 rounded-full text-xs font-medium border transition-colors"
               style="border-color:{g.color ?? '#7c3aed'}40;color:{g.color ?? '#a78bfa'};background:{g.color ?? '#7c3aed'}15;">
              {g.name}
            </a>
          {/each}
        </div>

        <!-- Series navigation -->
        {#if series && video.type === 'series'}
          <div class="mt-5 p-4 rounded-2xl bg-[#13131f] border border-[#1e1e2e]">
            <p class="text-xs text-[#6b7280] mb-1">Series</p>
            <a href="/series/{series.slug}" class="text-[#a78bfa] font-semibold hover:text-[#c4b5fd] transition-colors">
              {series.title}
            </a>
            <p class="text-sm text-[#9ca3af] mt-1">Tập {video.seriesOrder}/{series.totalEpisodes}</p>

            <div class="flex gap-3 mt-4">
              {#if prevEp}
                <a href="/xem/{prevEp.slug}"
                   class="flex-1 py-2.5 rounded-xl border border-[#1e1e2e] text-center text-sm font-medium text-[#9ca3af] hover:border-[#7c3aed]/40 hover:text-[#a78bfa] transition-colors">
                  ← Tập {prevEp.seriesOrder}
                </a>
              {/if}
              {#if nextEp}
                <a href="/xem/{nextEp.slug}"
                   class="flex-1 py-2.5 rounded-xl bg-[#7c3aed] text-center text-sm font-semibold text-white hover:bg-[#6d28d9] transition-colors">
                  Tập {nextEp.seriesOrder} →
                </a>
              {/if}
            </div>
          </div>
        {/if}

        <!-- Channel -->
        {#if channel}
          <div class="flex items-center gap-3 mt-5 p-3 rounded-xl bg-[#13131f] border border-[#1e1e2e]">
            <div class="w-10 h-10 rounded-full bg-[#7c3aed]/20 flex items-center justify-center shrink-0">
              {#if channel.avatarUrl}
                <img src={channel.avatarUrl} alt={channel.name} class="w-full h-full rounded-full object-cover"/>
              {:else}
                <span class="text-[#a78bfa] font-bold text-sm">{channel.name[0]}</span>
              {/if}
            </div>
            <div>
              <p class="text-sm font-semibold text-[#f8fafc]">{channel.name}</p>
              {#if channel.youtubeChannelUrl}
                <a href={channel.youtubeChannelUrl} target="_blank" rel="noopener" class="text-xs text-[#6b7280] hover:text-[#a78bfa] transition-colors">
                  Xem kênh YouTube →
                </a>
              {/if}
            </div>
          </div>
        {/if}

        <!-- Description -->
        {#if video.description}
          <div class="mt-5 p-4 rounded-xl bg-[#13131f] border border-[#1e1e2e]">
            <p class="text-sm text-[#9ca3af] whitespace-pre-line leading-relaxed">{video.description}</p>
          </div>
        {/if}

        <!-- Tags -->
        {#if tags.length}
          <div class="flex flex-wrap gap-2 mt-4">
            {#each tags as tag}
              <a href="/tim-kiem?q={encodeURIComponent(tag.name)}"
                 class="px-3 py-1 rounded-full bg-[#1e1e2e] text-xs text-[#9ca3af] hover:text-[#a78bfa] hover:bg-[#7c3aed]/10 transition-colors">
                #{tag.name}
              </a>
            {/each}
          </div>
        {/if}

        <!-- Comments -->
        <Comments videoId={video.id} />
      </div>
    </div>

    <!-- Sidebar -->
    <aside class="space-y-6">
      <!-- Episodes list -->
      {#if episodes.length > 1}
        <div>
          <h2 class="text-base font-bold text-[#f8fafc] mb-3">Danh sách tập</h2>
          <div class="space-y-2 max-h-[480px] overflow-y-auto scrollbar-hide pr-1">
            {#each episodes as ep}
              <a
                href="/xem/{ep.slug}"
                class="flex gap-3 p-2.5 rounded-xl transition-colors
                  {ep.id === video.id
                    ? 'bg-[#7c3aed]/15 border border-[#7c3aed]/30'
                    : 'bg-[#13131f] border border-[#1e1e2e] hover:border-[#7c3aed]/20'}"
              >
                <div class="w-24 shrink-0 aspect-video rounded-lg overflow-hidden bg-[#0f0f1a]">
                  <img src={ep.thumbnailUrl ?? `https://img.youtube.com/vi/${ep.youtubeId}/mqdefault.jpg`}
                       alt="Tập {ep.seriesOrder}"
                       loading="lazy"
                       class="w-full h-full object-cover"/>
                </div>
                <div class="min-w-0 flex-1">
                  <p class="text-xs font-semibold {ep.id === video.id ? 'text-[#a78bfa]' : 'text-[#9ca3af]'}">
                    Tập {ep.seriesOrder}
                  </p>
                  <p class="text-xs text-[#6b7280] line-clamp-2 mt-0.5">{ep.title}</p>
                </div>
              </a>
            {/each}
          </div>
        </div>
      {/if}

      <!-- Related videos -->
      {#if related.length}
        <div>
          <h2 class="text-base font-bold text-[#f8fafc] mb-3">Video liên quan</h2>
          <div class="space-y-3">
            {#each related as v}
              <a href="/xem/{v.slug}" class="flex gap-3 group">
                <div class="w-28 shrink-0 aspect-video rounded-lg overflow-hidden bg-[#13131f]">
                  <img src={v.thumbnailUrl ?? `https://img.youtube.com/vi/${v.youtubeId}/mqdefault.jpg`}
                       alt={v.title} loading="lazy"
                       class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"/>
                </div>
                <div class="min-w-0">
                  <p class="text-xs font-semibold text-[#e2e8f0] line-clamp-2 group-hover:text-[#a78bfa] transition-colors">
                    {v.title}
                  </p>
                  <p class="text-xs text-[#6b7280] mt-1">{formatViews(v.viewCount)}</p>
                </div>
              </a>
            {/each}
          </div>
        </div>
      {/if}
    </aside>
  </div>
</div>
