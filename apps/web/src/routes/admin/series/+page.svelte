<script lang="ts">
  import type { PageData } from './$types';
  import { invalidateAll } from '$app/navigation';
  import { api } from '$lib/api.js';
  import type { SeriesSummary } from '$lib/api.js';

  let { data }: { data: PageData } = $props();

  let showForm = $state(false);
  let editing = $state<SeriesSummary | null>(null);
  let loading = $state(false);

  let title = $state('');
  let description = $state('');
  let thumbnailUrl = $state('');
  let status = $state('ongoing');
  let selectedGenres = $state<number[]>([]);

  function openCreate() {
    editing = null; title = ''; description = ''; thumbnailUrl = ''; status = 'ongoing'; selectedGenres = [];
    showForm = true;
  }

  function openEdit(s: SeriesSummary) {
    editing = s; title = s.title; description = '';
    thumbnailUrl = s.thumbnailUrl ?? ''; status = s.status; selectedGenres = [];
    showForm = true;
  }

  async function save() {
    loading = true;
    try {
      const body = { title, description, thumbnailUrl, status, genreIds: selectedGenres };
      if (editing) await api.admin.series.update(editing.id, body);
      else await api.admin.series.create(body);
      showForm = false;
      await invalidateAll();
    } finally { loading = false; }
  }

  async function remove(id: number) {
    if (!confirm('Xóa series này?')) return;
    await api.admin.series.delete(id);
    await invalidateAll();
  }

  function toggleGenre(id: number) {
    selectedGenres = selectedGenres.includes(id) ? selectedGenres.filter((g) => g !== id) : [...selectedGenres, id];
  }
</script>

<svelte:head><title>Quản lý Series — Admin CalaTube</title></svelte:head>

<div class="p-6">
  <div class="flex items-center justify-between mb-6">
    <h1 class="text-2xl font-bold text-[#f8fafc]">Quản lý Series</h1>
    <button onclick={openCreate} class="px-4 py-2 rounded-xl bg-[#7c3aed] text-white text-sm font-semibold hover:bg-[#6d28d9] transition-colors">+ Thêm series</button>
  </div>

  <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
    {#each data.series as s}
      <div class="p-4 rounded-2xl bg-[#13131f] border border-[#1e1e2e]">
        {#if s.thumbnailUrl}
          <img src={s.thumbnailUrl} alt={s.title} class="w-full aspect-video rounded-xl object-cover mb-3"/>
        {/if}
        <h3 class="font-semibold text-[#f8fafc] line-clamp-2 mb-1">{s.title}</h3>
        <div class="flex items-center gap-2 text-xs text-[#9ca3af] mb-3">
          <span>{s.totalEpisodes} tập</span>
          <span>·</span>
          <span class="{s.status === 'completed' ? 'text-green-400' : 'text-[#ec4899]'}">{s.status === 'completed' ? 'Hoàn thành' : 'Đang chiếu'}</span>
        </div>
        <div class="flex gap-2">
          <button onclick={() => openEdit(s)} class="flex-1 py-1.5 rounded-lg text-xs text-[#a78bfa] border border-[#7c3aed]/30 hover:bg-[#7c3aed]/10 transition-colors">Sửa</button>
          <button onclick={() => remove(s.id)} class="flex-1 py-1.5 rounded-lg text-xs text-red-400 border border-red-900/30 hover:bg-red-900/10 transition-colors">Xóa</button>
        </div>
      </div>
    {/each}
    {#if !data.series.length}
      <p class="col-span-3 text-center py-10 text-[#6b7280]">Chưa có series nào</p>
    {/if}
  </div>
</div>

{#if showForm}
  <div class="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
    <div class="w-full max-w-md bg-[#13131f] border border-[#1e1e2e] rounded-2xl p-6 space-y-4">
      <h2 class="text-lg font-bold text-[#f8fafc]">{editing ? 'Sửa series' : 'Thêm series mới'}</h2>
      <div>
        <label class="block text-xs text-[#9ca3af] mb-1.5">Tên series</label>
        <input bind:value={title} type="text" class="w-full px-3 py-2.5 rounded-xl bg-[#0f0f1a] border border-[#1e1e2e] text-[#e2e8f0] text-sm focus:outline-none focus:border-[#7c3aed]"/>
      </div>
      <div>
        <label class="block text-xs text-[#9ca3af] mb-1.5">Mô tả</label>
        <textarea bind:value={description} rows="2" class="w-full px-3 py-2.5 rounded-xl bg-[#0f0f1a] border border-[#1e1e2e] text-[#e2e8f0] text-sm focus:outline-none focus:border-[#7c3aed] resize-none"></textarea>
      </div>
      <div>
        <label class="block text-xs text-[#9ca3af] mb-1.5">Thumbnail URL</label>
        <input bind:value={thumbnailUrl} type="url" class="w-full px-3 py-2.5 rounded-xl bg-[#0f0f1a] border border-[#1e1e2e] text-[#e2e8f0] text-sm focus:outline-none focus:border-[#7c3aed]"/>
      </div>
      <div>
        <label class="block text-xs text-[#9ca3af] mb-1.5">Trạng thái</label>
        <select bind:value={status} class="w-full px-3 py-2.5 rounded-xl bg-[#0f0f1a] border border-[#1e1e2e] text-[#e2e8f0] text-sm focus:outline-none focus:border-[#7c3aed]">
          <option value="ongoing">Đang chiếu</option>
          <option value="completed">Hoàn thành</option>
        </select>
      </div>
      <div>
        <label class="block text-xs text-[#9ca3af] mb-1.5">Thể loại</label>
        <div class="flex flex-wrap gap-2">
          {#each data.genres as g}
            <button type="button" onclick={() => toggleGenre(g.id)}
              class="px-3 py-1 rounded-full text-xs font-medium border transition-colors
                {selectedGenres.includes(g.id) ? 'bg-[#7c3aed] border-[#7c3aed] text-white' : 'border-[#1e1e2e] text-[#9ca3af] hover:border-[#7c3aed]/30'}">
              {g.name}
            </button>
          {/each}
        </div>
      </div>
      <div class="flex gap-3 pt-2">
        <button onclick={() => showForm = false} class="flex-1 py-2.5 rounded-xl border border-[#1e1e2e] text-sm text-[#9ca3af] hover:text-[#e2e8f0] transition-colors">Hủy</button>
        <button onclick={save} disabled={loading || !title}
          class="flex-1 py-2.5 rounded-xl bg-[#7c3aed] text-sm text-white font-semibold hover:bg-[#6d28d9] transition-colors disabled:opacity-50">
          {loading ? 'Đang lưu...' : 'Lưu'}
        </button>
      </div>
    </div>
  </div>
{/if}
