<script lang="ts">
  import { invalidateAll } from '$app/navigation';
  import { api } from '$lib/api';
  import type { PageData } from './$types';

  let { data }: { data: PageData } = $props();
  let showForm = $state(false);
  let editing = $state<number | null>(null);
  let saving = $state(false);
  let form = $state({ name: '', youtubeChannelId: '', youtubeChannelUrl: '', avatarUrl: '', description: '' });

  function resetForm() { form = { name: '', youtubeChannelId: '', youtubeChannelUrl: '', avatarUrl: '', description: '' }; editing = null; }

  function openEdit(c: (typeof data.channels)[0]) {
    form = { name: c.name, youtubeChannelId: c.youtubeChannelId ?? '', youtubeChannelUrl: c.youtubeChannelUrl ?? '', avatarUrl: c.avatarUrl ?? '', description: c.description ?? '' };
    editing = c.id; showForm = true;
  }

  async function save() {
    saving = true;
    try {
      if (editing) await api.admin.channels.update(editing, form);
      else await api.admin.channels.create(form);
      showForm = false; resetForm(); await invalidateAll();
    } finally { saving = false; }
  }

  async function remove(id: number) {
    if (!confirm('Xóa kênh này?')) return;
    await api.admin.channels.delete(id); await invalidateAll();
  }
</script>

<svelte:head><title>Kênh — Admin</title></svelte:head>

<div class="space-y-6">
  <div class="flex items-center justify-between">
    <h1 class="text-xl font-bold text-white">Kênh ({data.channels.length})</h1>
    <button onclick={() => { resetForm(); showForm = true; }} class="btn-primary">+ Thêm kênh</button>
  </div>

  {#if showForm}
    <div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div class="bg-[#12121f] border border-white/10 rounded-2xl w-full max-w-md p-6 space-y-4">
        <div class="flex items-center justify-between">
          <h2 class="font-bold text-white">{editing ? 'Sửa kênh' : 'Thêm kênh'}</h2>
          <button onclick={() => { showForm = false; resetForm(); }} class="text-gray-400 hover:text-white">✕</button>
        </div>
        <div class="space-y-3">
          <div>
            <label class="text-xs text-gray-400 block mb-1">Tên kênh *</label>
            <input bind:value={form.name} class="w-full bg-white/[0.06] border border-white/10 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-purple-600" />
          </div>
          <div>
            <label class="text-xs text-gray-400 block mb-1">YouTube Channel URL</label>
            <input bind:value={form.youtubeChannelUrl} placeholder="https://youtube.com/@..."
              class="w-full bg-white/[0.06] border border-white/10 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-purple-600" />
          </div>
          <div>
            <label class="text-xs text-gray-400 block mb-1">Avatar URL</label>
            <input bind:value={form.avatarUrl} placeholder="https://..."
              class="w-full bg-white/[0.06] border border-white/10 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-purple-600" />
          </div>
        </div>
        <div class="flex gap-3 pt-2">
          <button onclick={save} disabled={saving} class="btn-primary flex-1 py-2.5">{saving ? 'Đang lưu...' : 'Lưu'}</button>
          <button onclick={() => { showForm = false; resetForm(); }} class="btn-ghost px-6">Hủy</button>
        </div>
      </div>
    </div>
  {/if}

  <div class="space-y-2">
    {#each data.channels as c}
      <div class="card p-4 flex items-center gap-4">
        {#if c.avatarUrl}
          <img src={c.avatarUrl} alt={c.name} class="w-10 h-10 rounded-full object-cover shrink-0" />
        {:else}
          <div class="w-10 h-10 rounded-full bg-purple-600/30 flex items-center justify-center shrink-0">
            <span class="text-purple-300 font-bold">{c.name[0]}</span>
          </div>
        {/if}
        <div class="flex-1 min-w-0">
          <p class="text-white font-medium">{c.name}</p>
          {#if c.youtubeChannelUrl}
            <a href={c.youtubeChannelUrl} target="_blank" class="text-xs text-purple-400 truncate block">{c.youtubeChannelUrl}</a>
          {/if}
        </div>
        <div class="flex gap-3 shrink-0">
          <button onclick={() => openEdit(c)} class="text-xs text-blue-400 hover:text-blue-300">Sửa</button>
          <button onclick={() => remove(c.id)} class="text-xs text-red-400 hover:text-red-300">Xóa</button>
        </div>
      </div>
    {/each}
    {#if data.channels.length === 0}
      <p class="text-gray-500 text-center py-10">Chưa có kênh nào.</p>
    {/if}
  </div>
</div>
