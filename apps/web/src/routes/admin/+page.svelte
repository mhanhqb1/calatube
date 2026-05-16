<script lang="ts">
  import type { PageData } from './$types';
  let { data }: { data: PageData } = $props();
</script>

<svelte:head><title>Admin — CalaTube</title></svelte:head>

<div class="p-6 space-y-8">
  <h1 class="text-2xl font-bold text-[#f8fafc]">Dashboard</h1>

  <!-- Stats -->
  <div class="grid grid-cols-2 sm:grid-cols-3 gap-4">
    {#each [
      { label: 'Video', value: data.totalVideos, color: '#ec4899', href: '/admin/video' },
      { label: 'Series', value: data.totalSeries, color: '#7c3aed', href: '/admin/series' },
      { label: 'Thể loại', value: data.totalGenres, color: '#3b82f6', href: '/admin/the-loai' },
    ] as stat}
      <a href={stat.href} class="p-5 rounded-2xl bg-[#13131f] border border-[#1e1e2e] hover:border-[#7c3aed]/30 transition-colors">
        <p class="text-3xl font-bold" style="color:{stat.color}">{stat.value}</p>
        <p class="text-sm text-[#9ca3af] mt-1">{stat.label}</p>
      </a>
    {/each}
  </div>

  <!-- Recent videos -->
  <div>
    <div class="flex items-center justify-between mb-4">
      <h2 class="text-lg font-semibold text-[#f8fafc]">Video gần đây</h2>
      <a href="/admin/video" class="text-sm text-[#a78bfa] hover:text-[#c4b5fd]">Xem tất cả →</a>
    </div>
    <div class="overflow-auto rounded-2xl border border-[#1e1e2e]">
      <table class="w-full text-sm">
        <thead>
          <tr class="border-b border-[#1e1e2e] bg-[#13131f]">
            <th class="text-left px-4 py-3 text-[#9ca3af] font-medium">Tiêu đề</th>
            <th class="text-left px-4 py-3 text-[#9ca3af] font-medium">Loại</th>
            <th class="text-left px-4 py-3 text-[#9ca3af] font-medium">Trạng thái</th>
          </tr>
        </thead>
        <tbody>
          {#each data.recentVideos as v}
            <tr class="border-b border-[#1e1e2e] last:border-0 hover:bg-[#13131f] transition-colors">
              <td class="px-4 py-3">
                <a href="/admin/video" class="text-[#e2e8f0] hover:text-[#a78bfa] transition-colors font-medium line-clamp-1">
                  {v.title}
                </a>
              </td>
              <td class="px-4 py-3">
                <span class="px-2.5 py-0.5 rounded-full text-xs font-medium {v.type === 'series' ? 'bg-[#7c3aed]/10 text-[#a78bfa]' : 'bg-[#ec4899]/10 text-[#f472b6]'}">
                  {v.type === 'series' ? 'Nhiều tập' : 'Đơn'}
                </span>
              </td>
              <td class="px-4 py-3">
                <span class="px-2.5 py-0.5 rounded-full text-xs font-medium {v.status === 'published' ? 'bg-green-900/30 text-green-400' : v.status === 'draft' ? 'bg-yellow-900/30 text-yellow-400' : 'bg-red-900/30 text-red-400'}">
                  {v.status === 'published' ? 'Đã xuất bản' : v.status === 'draft' ? 'Nháp' : 'Ẩn'}
                </span>
              </td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>
  </div>
</div>
