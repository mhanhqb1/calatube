<script lang="ts">
  import type { PageData } from './$types';
  import { invalidateAll } from '$app/navigation';
  import { api } from '$lib/api.js';
  import type { VideoDetail, Genre, SeriesSummary, Channel } from '$lib/api.js';

  let { data }: { data: PageData } = $props();

  let showForm = $state(false);
  let editing = $state<VideoDetail | null>(null);
  let loading = $state(false);
  let fetchingMeta = $state(false);

  // Form state
  let youtubeUrl = $state('');
  let title = $state('');
  let description = $state('');
  let type = $state<'single' | 'series'>('single');
  let seriesId = $state('');
  let seriesOrder = $state('');
  let channelId = $state('');
  let status = $state('draft');
  let selectedGenres = $state<number[]>([]);

  function openCreate() {
    editing = null;
    youtubeUrl = ''; title = ''; description = ''; type = 'single';
    seriesId = ''; seriesOrder = ''; channelId = ''; status = 'draft';
    selectedGenres = [];
    showForm = true;
  }

  function openEdit(v: VideoDetail) {
    editing = v;
    youtubeUrl = v.youtubeUrl; title = v.title; description = v.description ?? '';
    type = v.type as 'single' | 'series';
    seriesId = v.seriesId?.toString() ?? ''; seriesOrder = v.seriesOrder?.toString() ?? '';
    channelId = v.channelId?.toString() ?? ''; status = v.status;
    selectedGenres = [];
    showForm = true;
  }

  async function fetchMeta() {
    if (!youtubeUrl) return;
    fetchingMeta = true;
    try {
      const meta = await api.admin.videos.fetchMeta(youtubeUrl);
      if (!title) title = meta.title;
    } finally {
      fetchingMeta = false;
    }
  }

  async function save() {
    loading = true;
    try {
      const body: Record<string, unknown> = {
        youtubeUrl, title, description, type, status,
        channelId: channelId ? parseInt(channelId) : undefined,
        genreIds: selectedGenres,
        ...(type === 'series' && seriesId ? { seriesId: parseInt(seriesId), seriesOrder: parseInt(seriesOrder) || 1 } : {}),
      };
      if (editing) {
        await api.admin.videos.update(editing.id, body);
      } else {
        await api.admin.videos.create(body);
      }
      showForm = false;
      await invalidateAll();
    } finally {
      loading = false;
    }
  }

  async function remove(id: number) {
    if (!confirm('Xóa video này?')) return;
    await api.admin.videos.delete(id);
    await invalidateAll();
  }

  function toggleGenre(id: number) {
    selectedGenres = selectedGenres.includes(id)
      ? selectedGenres.filter((g) => g !== id)
      : [...selectedGenres, id];
  }
</script>

<svelte:head><title>Quản lý Video — Admin CalaTube</title></svelte:head>

<div class="p-6">
  <div class="flex items-center justify-between mb-6">
    <h1 class="text-2xl font-bold text-[#f8fafc]">Quản lý Video</h1>
    <button onclick={openCreate} class="px-4 py-2 rounded-xl bg-[#7c3aed] text-white text-sm font-semibold hover:bg-[#6d28d9] transition-colors">
      + Thêm video
    </button>
  </div>

  <!-- Table -->
  <div class="overflow-auto rounded-2xl border border-[#1e1e2e]">
    <table class="w-full text-sm">
      <thead>
        <tr class="border-b border-[#1e1e2e] bg-[#13131f]">
          <th class="text-left px-4 py-3 text-[#9ca3af] font-medium">Tiêu đề</th>
          <th class="text-left px-4 py-3 text-[#9ca3af] font-medium">Loại</th>
          <th class="text-left px-4 py-3 text-[#9ca3af] font-medium">Trạng thái</th>
          <th class="px-4 py-3"></th>
        </tr>
      </thead>
      <tbody>
        {#each data.videos as v}
          <tr class="border-b border-[#1e1e2e] last:border-0 hover:bg-[#13131f] transition-colors">
            <td class="px-4 py-3">
              <div class="flex items-center gap-3">
                {#if v.thumbnailUrl}
                  <img src={v.thumbnailUrl} alt="" class="w-16 aspect-video rounded-lg object-cover shrink-0"/>
                {/if}
                <span class="text-[#e2e8f0] font-medium line-clamp-1">{v.title}</span>
              </div>
            </td>
            <td class="px-4 py-3">
              <span class="px-2.5 py-0.5 rounded-full text-xs {v.type === 'series' ? 'bg-[#7c3aed]/10 text-[#a78bfa]' : 'bg-[#ec4899]/10 text-[#f472b6]'}">
                {v.type === 'series' ? 'Nhiều tập' : 'Đơn'}
              </span>
            </td>
            <td class="px-4 py-3">
              <span class="px-2.5 py-0.5 rounded-full text-xs {v.status === 'published' ? 'bg-green-900/30 text-green-400' : v.status === 'draft' ? 'bg-yellow-900/30 text-yellow-400' : 'bg-red-900/30 text-red-400'}">
                {v.status === 'published' ? 'Đã xuất bản' : v.status === 'draft' ? 'Nháp' : 'Ẩn'}
              </span>
            </td>
            <td class="px-4 py-3">
              <div class="flex items-center gap-2 justify-end">
                <button onclick={() => openEdit(v)} class="px-3 py-1.5 rounded-lg text-xs text-[#a78bfa] border border-[#7c3aed]/30 hover:bg-[#7c3aed]/10 transition-colors">Sửa</button>
                <button onclick={() => remove(v.id)} class="px-3 py-1.5 rounded-lg text-xs text-red-400 border border-red-900/30 hover:bg-red-900/10 transition-colors">Xóa</button>
              </div>
            </td>
          </tr>
        {/each}
        {#if !data.videos.length}
          <tr><td colspan="4" class="px-4 py-8 text-center text-[#6b7280]">Chưa có video nào</td></tr>
        {/if}
      </tbody>
    </table>
  </div>
</div>

<!-- Modal form -->
{#if showForm}
  <div class="fixed inset-0 z-50 bg-black/60 flex items-start justify-center p-4 overflow-y-auto">
    <div class="w-full max-w-xl bg-[#13131f] border border-[#1e1e2e] rounded-2xl p-6 my-8 space-y-4">
      <h2 class="text-lg font-bold text-[#f8fafc]">{editing ? 'Sửa video' : 'Thêm video mới'}</h2>

      <!-- YouTube URL -->
      <div>
        <label class="block text-xs text-[#9ca3af] mb-1.5">YouTube URL</label>
        <div class="flex gap-2">
          <input bind:value={youtubeUrl} type="url" placeholder="https://youtube.com/watch?v=..."
            class="flex-1 px-3 py-2.5 rounded-xl bg-[#0f0f1a] border border-[#1e1e2e] text-[#e2e8f0] text-sm focus:outline-none focus:border-[#7c3aed]"/>
          <button onclick={fetchMeta} disabled={fetchingMeta || !youtubeUrl}
            class="px-4 py-2.5 rounded-xl bg-[#1e1e2e] text-sm text-[#a78bfa] hover:bg-[#7c3aed]/10 transition-colors disabled:opacity-50">
            {fetchingMeta ? '...' : 'Lấy info'}
          </button>
        </div>
      </div>

      <!-- Title -->
      <div>
        <label class="block text-xs text-[#9ca3af] mb-1.5">Tiêu đề</label>
        <input bind:value={title} type="text" class="w-full px-3 py-2.5 rounded-xl bg-[#0f0f1a] border border-[#1e1e2e] text-[#e2e8f0] text-sm focus:outline-none focus:border-[#7c3aed]"/>
      </div>

      <!-- Description -->
      <div>
        <label class="block text-xs text-[#9ca3af] mb-1.5">Mô tả</label>
        <textarea bind:value={description} rows="3" class="w-full px-3 py-2.5 rounded-xl bg-[#0f0f1a] border border-[#1e1e2e] text-[#e2e8f0] text-sm focus:outline-none focus:border-[#7c3aed] resize-none"></textarea>
      </div>

      <!-- Type + Status row -->
      <div class="grid grid-cols-2 gap-3">
        <div>
          <label class="block text-xs text-[#9ca3af] mb-1.5">Dạng truyện</label>
          <select bind:value={type} class="w-full px-3 py-2.5 rounded-xl bg-[#0f0f1a] border border-[#1e1e2e] text-[#e2e8f0] text-sm focus:outline-none focus:border-[#7c3aed]">
            <option value="single">Truyện đơn</option>
            <option value="series">Truyện nhiều tập</option>
          </select>
        </div>
        <div>
          <label class="block text-xs text-[#9ca3af] mb-1.5">Trạng thái</label>
          <select bind:value={status} class="w-full px-3 py-2.5 rounded-xl bg-[#0f0f1a] border border-[#1e1e2e] text-[#e2e8f0] text-sm focus:outline-none focus:border-[#7c3aed]">
            <option value="draft">Nháp</option>
            <option value="published">Xuất bản</option>
            <option value="hidden">Ẩn</option>
          </select>
        </div>
      </div>

      <!-- Series fields -->
      {#if type === 'series'}
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs text-[#9ca3af] mb-1.5">Series</label>
            <select bind:value={seriesId} class="w-full px-3 py-2.5 rounded-xl bg-[#0f0f1a] border border-[#1e1e2e] text-[#e2e8f0] text-sm focus:outline-none focus:border-[#7c3aed]">
              <option value="">-- Chọn series --</option>
              {#each data.series as s}
                <option value={s.id}>{s.title}</option>
              {/each}
            </select>
          </div>
          <div>
            <label class="block text-xs text-[#9ca3af] mb-1.5">Số tập</label>
            <input bind:value={seriesOrder} type="number" min="1" class="w-full px-3 py-2.5 rounded-xl bg-[#0f0f1a] border border-[#1e1e2e] text-[#e2e8f0] text-sm focus:outline-none focus:border-[#7c3aed]"/>
          </div>
        </div>
      {/if}

      <!-- Channel -->
      <div>
        <label class="block text-xs text-[#9ca3af] mb-1.5">Kênh</label>
        <select bind:value={channelId} class="w-full px-3 py-2.5 rounded-xl bg-[#0f0f1a] border border-[#1e1e2e] text-[#e2e8f0] text-sm focus:outline-none focus:border-[#7c3aed]">
          <option value="">-- Chọn kênh --</option>
          {#each data.channels as c}
            <option value={c.id}>{c.name}</option>
          {/each}
        </select>
      </div>

      <!-- Genres -->
      <div>
        <label class="block text-xs text-[#9ca3af] mb-1.5">Thể loại</label>
        <div class="flex flex-wrap gap-2">
          {#each data.genres as g}
            <button
              type="button"
              onclick={() => toggleGenre(g.id)}
              class="px-3 py-1 rounded-full text-xs font-medium border transition-colors
                {selectedGenres.includes(g.id)
                  ? 'bg-[#7c3aed] border-[#7c3aed] text-white'
                  : 'border-[#1e1e2e] text-[#9ca3af] hover:border-[#7c3aed]/30'}"
            >{g.name}</button>
          {/each}
        </div>
      </div>

      <!-- Actions -->
      <div class="flex gap-3 pt-2">
        <button onclick={() => showForm = false} class="flex-1 py-2.5 rounded-xl border border-[#1e1e2e] text-sm text-[#9ca3af] hover:text-[#e2e8f0] transition-colors">
          Hủy
        </button>
        <button onclick={save} disabled={loading || !youtubeUrl}
          class="flex-1 py-2.5 rounded-xl bg-[#7c3aed] text-sm text-white font-semibold hover:bg-[#6d28d9] transition-colors disabled:opacity-50">
          {loading ? 'Đang lưu...' : 'Lưu'}
        </button>
      </div>
    </div>
  </div>
{/if}
