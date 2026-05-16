<script lang="ts">
  import type { PageData } from './$types';
  import { invalidateAll } from '$app/navigation';
  import { api } from '$lib/api.js';
  import type { Channel } from '$lib/api.js';

  let { data }: { data: PageData } = $props();
  let showForm = $state(false);
  let editing = $state<Channel | null>(null);
  let loading = $state(false);
  let name = $state('');
  let youtubeChannelUrl = $state('');
  let description = $state('');

  function openCreate() { editing = null; name = ''; youtubeChannelUrl = ''; description = ''; showForm = true; }
  function openEdit(c: Channel) { editing = c; name = c.name; youtubeChannelUrl = c.youtubeChannelUrl ?? ''; description = c.description ?? ''; showForm = true; }

  async function save() {
    loading = true;
    try {
      const body = { name, youtubeChannelUrl, description };
      if (editing) await api.admin.channels.update(editing.id, body);
      else await api.admin.channels.create(body);
      showForm = false;
      await invalidateAll();
    } finally { loading = false; }
  }

  async function remove(id: number) {
    if (!confirm('Xóa kênh này?')) return;
    await api.admin.channels.delete(id);
    await invalidateAll();
  }
</script>

<svelte:head><title>Quản lý Kênh — Admin CalaTube</title></svelte:head>

<div class="p-6">
  <div class="flex items-center justify-between mb-6">
    <h1 class="text-2xl font-bold text-[#f8fafc]">Quản lý Kênh</h1>
    <button onclick={openCreate} class="px-4 py-2 rounded-xl bg-[#7c3aed] text-white text-sm font-semibold hover:bg-[#6d28d9] transition-colors">+ Thêm kênh</button>
  </div>

  <div class="space-y-3">
    {#each data.channels as c}
      <div class="flex items-center gap-4 p-4 rounded-2xl bg-[#13131f] border border-[#1e1e2e]">
        <div class="w-10 h-10 rounded-full bg-[#7c3aed]/20 flex items-center justify-center shrink-0">
          <span class="text-[#a78bfa] font-bold">{c.name[0]}</span>
        </div>
        <div class="flex-1 min-w-0">
          <p class="font-semibold text-[#f8fafc]">{c.name}</p>
          {#if c.youtubeChannelUrl}<p class="text-xs text-[#6b7280] truncate">{c.youtubeChannelUrl}</p>{/if}
        </div>
        <div class="flex gap-2">
          <button onclick={() => openEdit(c)} class="px-3 py-1.5 rounded-lg text-xs text-[#a78bfa] border border-[#7c3aed]/30 hover:bg-[#7c3aed]/10 transition-colors">Sửa</button>
          <button onclick={() => remove(c.id)} class="px-3 py-1.5 rounded-lg text-xs text-red-400 border border-red-900/30 hover:bg-red-900/10 transition-colors">Xóa</button>
        </div>
      </div>
    {/each}
    {#if !data.channels.length}<p class="text-center py-10 text-[#6b7280]">Chưa có kênh nào</p>{/if}
  </div>
</div>

{#if showForm}
  <div class="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
    <div class="w-full max-w-sm bg-[#13131f] border border-[#1e1e2e] rounded-2xl p-6 space-y-4">
      <h2 class="text-lg font-bold text-[#f8fafc]">{editing ? 'Sửa kênh' : 'Thêm kênh'}</h2>
      <div>
        <label class="block text-xs text-[#9ca3af] mb-1.5">Tên kênh</label>
        <input bind:value={name} type="text" class="w-full px-3 py-2.5 rounded-xl bg-[#0f0f1a] border border-[#1e1e2e] text-[#e2e8f0] text-sm focus:outline-none focus:border-[#7c3aed]"/>
      </div>
      <div>
        <label class="block text-xs text-[#9ca3af] mb-1.5">YouTube Channel URL</label>
        <input bind:value={youtubeChannelUrl} type="url" class="w-full px-3 py-2.5 rounded-xl bg-[#0f0f1a] border border-[#1e1e2e] text-[#e2e8f0] text-sm focus:outline-none focus:border-[#7c3aed]"/>
      </div>
      <div>
        <label class="block text-xs text-[#9ca3af] mb-1.5">Mô tả</label>
        <textarea bind:value={description} rows="2" class="w-full px-3 py-2.5 rounded-xl bg-[#0f0f1a] border border-[#1e1e2e] text-[#e2e8f0] text-sm focus:outline-none focus:border-[#7c3aed] resize-none"></textarea>
      </div>
      <div class="flex gap-3 pt-2">
        <button onclick={() => showForm = false} class="flex-1 py-2.5 rounded-xl border border-[#1e1e2e] text-sm text-[#9ca3af] hover:text-[#e2e8f0] transition-colors">Hủy</button>
        <button onclick={save} disabled={loading || !name}
          class="flex-1 py-2.5 rounded-xl bg-[#7c3aed] text-sm text-white font-semibold hover:bg-[#6d28d9] transition-colors disabled:opacity-50">
          {loading ? 'Đang lưu...' : 'Lưu'}
        </button>
      </div>
    </div>
  </div>
{/if}
