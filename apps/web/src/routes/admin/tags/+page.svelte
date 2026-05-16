<script lang="ts">
  import { invalidateAll } from '$app/navigation';
  import { api } from '$lib/api';
  import type { PageData } from './$types';

  let { data }: { data: PageData } = $props();
  let newTag = $state('');
  let saving = $state(false);

  async function addTag() {
    if (!newTag.trim()) return;
    saving = true;
    try {
      await api.admin.tags.create(newTag.trim());
      newTag = '';
      await invalidateAll();
    } finally { saving = false; }
  }

  async function remove(id: number) {
    if (!confirm('Xóa tag này?')) return;
    await api.admin.tags.delete(id); await invalidateAll();
  }
</script>

<svelte:head><title>Tags — Admin</title></svelte:head>

<div class="space-y-6">
  <div class="flex items-center justify-between">
    <h1 class="text-xl font-bold text-white">Tags ({data.tags.length})</h1>
  </div>

  <form onsubmit={(e) => { e.preventDefault(); addTag(); }} class="flex gap-3 max-w-sm">
    <input bind:value={newTag} placeholder="Tên tag mới..."
      class="flex-1 bg-white/[0.06] border border-white/10 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-purple-600" />
    <button type="submit" disabled={saving} class="btn-primary px-4">Thêm</button>
  </form>

  <div class="flex flex-wrap gap-2">
    {#each data.tags as t}
      <div class="flex items-center gap-1.5 bg-[#12121f] border border-white/[0.06] rounded-full px-3 py-1.5">
        <span class="text-sm text-gray-300">#{t.name}</span>
        <button onclick={() => remove(t.id)} class="text-gray-500 hover:text-red-400 transition-colors text-xs">✕</button>
      </div>
    {/each}
    {#if data.tags.length === 0}
      <p class="text-gray-500 text-sm">Chưa có tag nào.</p>
    {/if}
  </div>
</div>
