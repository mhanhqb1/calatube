<script lang="ts">
  import VideoCard from '$lib/components/VideoCard.svelte';
  import type { PageData } from './$types';

  let { data }: { data: PageData } = $props();
  const { genre, videos } = data;
</script>

<svelte:head>
  <title>{genre.name} — CalaTube</title>
</svelte:head>

<div class="max-w-7xl mx-auto px-[5%] py-10">
  <div class="flex items-center gap-3 mb-8">
    <span class="w-2 h-8 rounded-full inline-block" style="background:{genre.color || '#7c3aed'}"></span>
    <h1 class="text-2xl font-bold text-white">{genre.name}</h1>
    <span class="text-gray-500 text-sm">({videos.length} video)</span>
  </div>

  {#if videos.length === 0}
    <p class="text-gray-500 text-center py-20">Chưa có video thuộc thể loại này.</p>
  {:else}
    <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
      {#each videos as video}
        <VideoCard {video} />
      {/each}
    </div>
  {/if}
</div>
