<script lang="ts">
  import { invalidateAll } from '$app/navigation';
  import { api } from '$lib/api';
  import type { PageData } from './$types';

  let { data }: { data: PageData } = $props();

  let showForm = $state(false);
  let editing = $state<number | null>(null);
  let saving = $state(false);
  let error = $state('');

  let form = $state({
    title: '', description: '', thumbnailUrl: '', status: 'ongoing',
    genreIds: [] as number[], tagIds: [] as number[],
  });

  function resetForm() {
    form = { title: '', description: '', thumbnailUrl: '', status: 'ongoing', genreIds: [], tagIds: [] };
    editing = null; error = '';
  }

  function openCreate() { resetForm(); showForm = true; }

  function openEdit(s: (typeof data.series)[0]) {
    form = {
      title: s.title,
      description: s.description ?? '',
      thumbnailUrl: s.thumbnailUrl ?? '',
      status: s.status,
      genreIds: s.genres?.map((g: {id:number}) => g.id) ?? [],
      tagIds: s.tags?.map((t: {id:number}) => t.id) ?? [],
    };
    editing = s.id;
    showForm = true;
  }

  async function save() {
    saving = true; error = '';
    try {
      if (editing) {
        await api.admin.series.update(editing, form);
      } else {
        await api.admin.series.create(form);
      }
      showForm = false; resetForm();
      await invalidateAll();
    } catch (e) {
      error = (e as Error).message;
    } finally { saving = false; }
  }

  async function remove(id: number) {
    if (!confirm('Xóa series này?')) return;
    await api.admin.series.delete(id);
    await invalidateAll();
  }

  function toggleGenre(id: number) {
    form.genreIds = form.genreIds.includes(id) ? form.genreIds.filter(x=>x!==id) : [...form.genreIds, id];
  }
</script>

<svelte:head><title>Quản lý Series — Admin</title></svelte:head>

<div class="space-y-6">
  <div class="flex items-center justify-between">
    <h1 class="text-xl font-bold text-white">Series ({data.series.length})</h1>
    <button onclick={openCreate} class="btn-primary">+ Thêm series</button>
  </div>

  {#if showForm}
    <div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div class="bg-[#12121f] border border-white/10 rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-6 space-y-4">
        <div class="flex items-center justify-between">
          <h2 class="font-bold text-white">{editing ? 'Sửa series' : 'Thêm series mới'}</h2>
          <button onclick={() => { showForm = false; resetForm(); }} class="text-gray-400 hover:text-white">✕</button>
        </div>

        {#if error}
          <div class="bg-red-900/30 border border-red-700 text-red-300 text-sm px-4 py-2 rounded-lg">{error}</div>
        {/if}

        <div class="space-y-3">
          <div>
            <label class="text-xs text-gray-400 block mb-1">Tiêu đề *</label>
            <input bind:value={form.title} placeholder="Tên bộ truyện"
              class="w-full bg-white/[0.06] border border-white/10 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-purple-600" />
          </div>
          <div>
            <label class="text-xs text-gray-400 block mb-1">Mô tả</label>
            <textarea bind:value={form.description} rows="3"
              class="w-full bg-white/[0.06] border border-white/10 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-purple-600 resize-none"
              placeholder="Mô tả ngắn về bộ truyện..."></textarea>
          </div>
          <div>
            <label class="text-xs text-gray-400 block mb-1">Thumbnail URL</label>
            <input bind:value={form.thumbnailUrl} placeholder="https://..."
              class="w-full bg-white/[0.06] border border-white/10 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-purple-600" />
          </div>
          <div>
            <label class="text-xs text-gray-400 block mb-1">Trạng thái</label>
            <select bind:value={form.status}
              class="w-full bg-[#0a0a16] border border-white/10 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-purple-600">
              <option value="ongoing">Đang chiếu</option>
              <option value="completed">Hoàn thành</option>
            </select>
          </div>
          <div>
            <label class="text-xs text-gray-400 block mb-2">Thể loại</label>
            <div class="flex flex-wrap gap-2">
              {#each data.genres as g}
                <button type="button" onclick={() => toggleGenre(g.id)}
                  class="text-xs px-3 py-1 rounded-full border transition-all
                    {form.genreIds.includes(g.id) ? 'text-white border-transparent' : 'text-gray-400 border-white/10'}"
                  style={form.genreIds.includes(g.id) ? `background:${g.color || '#7c3aed'}` : ''}>
                  {g.name}
                </button>
              {/each}
            </div>
          </div>
        </div>

        <div class="flex gap-3 pt-2">
          <button onclick={save} disabled={saving} class="btn-primary flex-1 py-2.5">
            {saving ? 'Đang lưu...' : 'Lưu'}
          </button>
          <button onclick={() => { showForm = false; resetForm(); }} class="btn-ghost px-6">Hủy</button>
        </div>
      </div>
    </div>
  {/if}

  <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
    {#each data.series as s}
      <div class="card p-4 space-y-2">
        <div class="flex items-start justify-between gap-2">
          <h3 class="font-semibold text-white line-clamp-2 flex-1">{s.title}</h3>
          <span class="text-xs px-2 py-0.5 rounded-full shrink-0
            {s.status === 'completed' ? 'bg-green-600/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'}">
            {s.status === 'completed' ? 'Hoàn thành' : 'Đang chiếu'}
          </span>
        </div>
        <p class="text-xs text-gray-400">{s.totalEpisodes} tập</p>
        <div class="flex gap-3 pt-1">
          <a href="/series/{s.slug}" target="_blank" class="text-xs text-purple-400 hover:text-purple-300">Xem</a>
          <button onclick={() => openEdit(s)} class="text-xs text-blue-400 hover:text-blue-300">Sửa</button>
          <button onclick={() => remove(s.id)} class="text-xs text-red-400 hover:text-red-300">Xóa</button>
        </div>
      </div>
    {/each}
    {#if data.series.length === 0}
      <p class="text-gray-500 col-span-full py-10 text-center">Chưa có series nào.</p>
    {/if}
  </div>
</div>
