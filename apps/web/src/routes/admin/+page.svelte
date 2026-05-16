<script lang="ts">
  import type { PageData } from './$types';

  let { data }: { data: PageData } = $props();

  const stats = $derived([
    { label: 'Tổng video',  value: data.videos.length,  color: '#7c3aed', href: '/admin/videos' },
    { label: 'Series',      value: data.series.length,  color: '#ec4899', href: '/admin/series' },
    { label: 'Thể loại',   value: data.genres.length,  color: '#f59e0b', href: '/admin/the-loai' },
    { label: 'Đã xuất bản', value: data.videos.filter((v) => v.status === 'published').length, color: '#10b981', href: '/admin/videos' },
  ]);
</script>

<svelte:head>
  <title>Admin Dashboard — CalaTube</title>
</svelte:head>

<div class="space-y-8">
  <div>
    <h1 class="text-2xl font-bold text-white">Dashboard</h1>
    <p class="text-gray-400 text-sm mt-1">Tổng quan CalaTube</p>
  </div>

  <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
    {#each stats as stat}
      <a href={stat.href}
        class="card p-5 space-y-2 hover:border-purple-600/30 transition-all">
        <p class="text-sm text-gray-400">{stat.label}</p>
        <p class="text-3xl font-bold" style="color:{stat.color}">{stat.value}</p>
      </a>
    {/each}
  </div>

  <!-- Quick links -->
  <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-lg">
    <a href="/admin/videos" class="btn-primary text-center py-3 rounded-xl block">+ Thêm Video</a>
    <a href="/admin/series" class="btn-ghost text-center py-3 rounded-xl block">+ Thêm Series</a>
  </div>
</div>
