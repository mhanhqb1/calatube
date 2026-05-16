<script lang="ts">
  import type { PageData } from './$types';
  import VideoCard from '$lib/components/VideoCard.svelte';

  let { data }: { data: PageData } = $props();
  const { genre, videos, page, limit } = data;
</script>

<svelte:head>
  <title>{genre.name} — CalaTube</title>
</svelte:head>

<div class="max-w-7xl mx-auto px-4 py-8">
  <div class="mb-8">
    <div class="flex items-center gap-3 mb-2">
      <div class="w-3 h-8 rounded-full" style="background:{genre.color ?? '#7c3aed'}"></div>
      <h1 class="text-3xl font-bold" style="color:{genre.color ?? '#a78bfa'}">{genre.name}</h1>
    </div>
    {#if genre.description}
      <p class="text-[#9ca3af] text-sm ml-6">{genre.description}</p>
    {/if}
  </div>

  {#if videos.length}
    <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
      {#each videos as video}
        <VideoCard {video} />
      {/each}
    </div>

    <!-- Pagination -->
    <div class="flex justify-center gap-3 mt-10">
      {#if page > 1}
        <a href="/the-loai/{genre.slug}?page={page - 1}"
           class="px-5 py-2.5 rounded-xl border border-[#1e1e2e] text-sm text-[#9ca3af] hover:border-[#7c3aed]/40 hover:text-[#a78bfa] transition-colors">
          ← Trang trước
        </a>
      {/if}
      {#if videos.length === limit}
        <a href="/the-loai/{genre.slug}?page={page + 1}"
           class="px-5 py-2.5 rounded-xl bg-[#7c3aed] text-sm text-white font-semibold hover:bg-[#6d28d9] transition-colors">
          Trang sau →
        </a>
      {/if}
    </div>
  {:else}
    <div class="text-center py-20 text-[#6b7280]">
      <p class="text-lg">Chưa có video nào trong thể loại này.</p>
    </div>
  {/if}
</div>
