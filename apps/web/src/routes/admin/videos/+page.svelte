<script lang="ts">
  import { invalidateAll } from '$app/navigation';
  import { api } from '$lib/api';
  import type { PageData } from './$types';

  let { data }: { data: PageData } = $props();

  // Form state
  let showForm = $state(false);
  let editing = $state<number | null>(null);
  let saving = $state(false);
  let error = $state('');

  let form = $state({
    youtubeUrl: '',
    type: 'single' as 'single' | 'series',
    seriesId: '',
    seriesOrder: '',
    channelId: '',
    status: 'draft',
    genreIds: [] as number[],
    tagIds: [] as number[],
  });

  function resetForm() {
    form = { youtubeUrl: '', type: 'single', seriesId: '', seriesOrder: '', channelId: '', status: 'draft', genreIds: [], tagIds: [] };
    editing = null;
    error = '';
  }

  function openCreate() { resetForm(); showForm = true; }

  function openEdit(v: (typeof data.videos)[0]) {
    form = {
      youtubeUrl: v.youtubeUrl ?? '',
      type: v.type as 'single' | 'series',
      seriesId: String(v.seriesId ?? ''),
      seriesOrder: String(v.seriesOrder ?? ''),
      channelId: String(v.channelId ?? ''),
      status: v.status,
      genreIds: v.genres.map((g) => g.id),
      tagIds: v.tags.map((t) => t.id),
    };
    editing = v.id;
    showForm = true;
  }

  async function save() {
    saving = true; error = '';
    try {
      const payload = {
        youtubeUrl: form.youtubeUrl,
        type: form.type,
        seriesId: form.seriesId ? Number(form.seriesId) : undefined,
        seriesOrder: form.seriesOrder ? Number(form.seriesOrder) : undefined,
        channelId: form.channelId ? Number(form.channelId) : undefined,
        status: form.status,
        genreIds: form.genreIds,
        tagIds: form.tagIds,
        autoFetch: true,
      };
      if (editing) {
        await api.admin.videos.update(editing, payload);
      } else {
        await api.admin.videos.create(payload);
      }
      showForm = false;
      resetForm();
      await invalidateAll();
    } catch (e) {
      error = (e as Error).message;
    } finally {
      saving = false;
    }
  }

  async function remove(id: number) {
    if (!confirm('Xóa video này?')) return;
    await api.admin.videos.delete(id);
    await invalidateAll();
  }

  function toggleGenre(id: number) {
    form.genreIds = form.genreIds.includes(id)
      ? form.genreIds.filter((x) => x !== id)
      : [...form.genreIds, id];
  }

  function toggleTag(id: number) {
    form.tagIds = form.tagIds.includes(id)
      ? form.tagIds.filter((x) => x !== id)
      : [...form.tagIds, id];
  }
</script>

<svelte:head><title>Quản lý Video — Admin</title></svelte:head>

<div class="space-y-6">
  <div class="flex items-center justify-between">
    <h1 class="text-xl font-bold text-white">Video ({data.videos.length})</h1>
    <button onclick={openCreate} class="btn-primary">+ Thêm video</button>
  </div>

  <!-- Form modal -->
  {#if showForm}
    <div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div class="bg-[#12121f] border border-white/10 rounded-2xl w-full max-w-xl max-h-[90vh]
                  overflow-y-auto p-6 space-y-4">
        <div class="flex items-center justify-between">
          <h2 class="font-bold text-white">{editing ? 'Sửa video' : 'Thêm video mới'}</h2>
          <button onclick={() => { showForm = false; resetForm(); }} class="text-gray-400 hover:text-white">✕</button>
        </div>

        {#if error}
          <div class="bg-red-900/30 border border-red-700 text-red-300 text-sm px-4 py-2 rounded-lg">{error}</div>
        {/if}

        <div class="space-y-3">
          <div>
            <label class="text-xs text-gray-400 block mb-1">YouTube URL *</label>
            <input bind:value={form.youtubeUrl} placeholder="https://youtube.com/watch?v=..."
              class="w-full bg-white/[0.06] border border-white/10 rounded-lg px-3 py-2 text-sm text-white outline-none
                     focus:border-purple-600" />
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="text-xs text-gray-400 block mb-1">Dạng truyện</label>
              <select bind:value={form.type}
                class="w-full bg-[#0a0a16] border border-white/10 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-purple-600">
                <option value="single">Truyện đơn</option>
                <option value="series">Nhiều tập</option>
              </select>
            </div>
            <div>
              <label class="text-xs text-gray-400 block mb-1">Trạng thái</label>
              <select bind:value={form.status}
                class="w-full bg-[#0a0a16] border border-white/10 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-purple-600">
                <option value="draft">Bản nháp</option>
                <option value="published">Xuất bản</option>
                <option value="hidden">Ẩn</option>
              </select>
            </div>
          </div>

          {#if form.type === 'series'}
            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="text-xs text-gray-400 block mb-1">Series</label>
                <select bind:value={form.seriesId}
                  class="w-full bg-[#0a0a16] border border-white/10 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-purple-600">
                  <option value="">— Chọn series —</option>
                  {#each data.series as s}
                    <option value={String(s.id)}>{s.title}</option>
                  {/each}
                </select>
              </div>
              <div>
                <label class="text-xs text-gray-400 block mb-1">Số tập</label>
                <input type="number" bind:value={form.seriesOrder} min="1"
                  class="w-full bg-white/[0.06] border border-white/10 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-purple-600" />
              </div>
            </div>
          {/if}

          <div>
            <label class="text-xs text-gray-400 block mb-1">Kênh</label>
            <select bind:value={form.channelId}
              class="w-full bg-[#0a0a16] border border-white/10 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-purple-600">
              <option value="">— Không chọn —</option>
              {#each data.channels as c}
                <option value={String(c.id)}>{c.name}</option>
              {/each}
            </select>
          </div>

          <div>
            <label class="text-xs text-gray-400 block mb-2">Thể loại</label>
            <div class="flex flex-wrap gap-2">
              {#each data.genres as g}
                <button type="button" onclick={() => toggleGenre(g.id)}
                  class="text-xs px-3 py-1 rounded-full border transition-all
                    {form.genreIds.includes(g.id)
                      ? 'text-white border-transparent'
                      : 'text-gray-400 border-white/10 hover:border-purple-600'}"
                  style={form.genreIds.includes(g.id) ? `background:${g.color || '#7c3aed'}` : ''}>
                  {g.name}
                </button>
              {/each}
            </div>
          </div>

          <div>
            <label class="text-xs text-gray-400 block mb-2">Tags</label>
            <div class="flex flex-wrap gap-2">
              {#each data.tags as t}
                <button type="button" onclick={() => toggleTag(t.id)}
                  class="text-xs px-3 py-1 rounded-full border transition-all
                    {form.tagIds.includes(t.id)
                      ? 'bg-purple-600/30 border-purple-500 text-purple-200'
                      : 'border-white/10 text-gray-400 hover:border-purple-600'}">
                  #{t.name}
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

  <!-- Table -->
  <div class="bg-[#12121f] border border-white/[0.06] rounded-xl overflow-hidden">
    <table class="w-full text-sm">
      <thead class="border-b border-white/[0.06]">
        <tr class="text-left text-xs text-gray-500 uppercase tracking-wider">
          <th class="px-4 py-3">Video</th>
          <th class="px-4 py-3">Dạng</th>
          <th class="px-4 py-3">Trạng thái</th>
          <th class="px-4 py-3">Lượt xem</th>
          <th class="px-4 py-3 text-right">Thao tác</th>
        </tr>
      </thead>
      <tbody>
        {#each data.videos as v}
          <tr class="border-b border-white/[0.03] hover:bg-white/[0.02] transition-colors">
            <td class="px-4 py-3">
              <div class="flex items-center gap-3">
                {#if v.thumbnailUrl}
                  <img src={v.thumbnailUrl} alt={v.title} class="w-16 h-10 object-cover rounded-lg shrink-0" />
                {:else}
                  <div class="w-16 h-10 bg-gray-800 rounded-lg shrink-0"></div>
                {/if}
                <div>
                  <p class="text-white font-medium line-clamp-1">{v.title}</p>
                  <p class="text-gray-500 text-xs">{v.youtubeId}</p>
                </div>
              </div>
            </td>
            <td class="px-4 py-3">
              <span class="text-xs px-2 py-0.5 rounded-full
                {v.type === 'series' ? 'bg-purple-600/20 text-purple-300' : 'bg-gray-700 text-gray-300'}">
                {v.type === 'series' ? `Nhiều tập (T${v.seriesOrder})` : 'Đơn'}
              </span>
            </td>
            <td class="px-4 py-3">
              <span class="text-xs px-2 py-0.5 rounded-full
                {v.status === 'published' ? 'bg-green-600/20 text-green-400'
                  : v.status === 'hidden' ? 'bg-red-600/20 text-red-400'
                  : 'bg-yellow-600/20 text-yellow-400'}">
                {v.status === 'published' ? 'Xuất bản' : v.status === 'hidden' ? 'Ẩn' : 'Nháp'}
              </span>
            </td>
            <td class="px-4 py-3 text-gray-400">{v.viewCount.toLocaleString()}</td>
            <td class="px-4 py-3 text-right">
              <div class="flex gap-2 justify-end">
                <a href="/xem/{v.slug}" target="_blank"
                  class="text-xs text-purple-400 hover:text-purple-300">Xem</a>
                <button onclick={() => openEdit(v)}
                  class="text-xs text-blue-400 hover:text-blue-300">Sửa</button>
                <button onclick={() => remove(v.id)}
                  class="text-xs text-red-400 hover:text-red-300">Xóa</button>
              </div>
            </td>
          </tr>
        {/each}
        {#if data.videos.length === 0}
          <tr>
            <td colspan="5" class="px-4 py-10 text-center text-gray-500">
              Chưa có video nào. Nhấn "+ Thêm video" để bắt đầu.
            </td>
          </tr>
        {/if}
      </tbody>
    </table>
  </div>
</div>
