<script lang="ts">
  import type { PageData } from './$types';
  import { invalidateAll } from '$app/navigation';
  import { api } from '$lib/api.js';

  let { data }: { data: PageData } = $props();
  let newTag = $state('');
  let loading = $state(false);

  async function create() {
    if (!newTag.trim()) return;
    loading = true;
    try {
      await api.admin.tags.create(newTag.trim());
      newTag = '';
      await invalidateAll();
    } finally { loading = false; }
  }

  async function remove(id: number) {
    await api.admin.tags.delete(id);
    await invalidateAll();
  }
</script>

<svelte:head><title>Quản lý Tags — Admin CalaTube</title></svelte:head>

<div class="p-6">
  <h1 class="text-2xl font-bold text-[#f8fafc] mb-6">Quản lý Tags</h1>

  <div class="flex gap-3 mb-8 max-w-sm">
    <input
      bind:value={newTag}
      type="text"
      placeholder="Tên tag mới..."
      onkeydown={(e) => e.key === 'Enter' && create()}
      class="flex-1 px-3 py-2.5 rounded-xl bg-[#13131f] border border-[#1e1e2e] text-[#e2e8f0] text-sm focus:outline-none focus:border-[#7c3aed]"
    />
    <button onclick={create} disabled={loading || !newTag.trim()}
      class="px-4 py-2.5 rounded-xl bg-[#7c3aed] text-white text-sm font-semibold hover:bg-[#6d28d9] transition-colors disabled:opacity-50">
      Thêm
    </button>
  </div>

  <div class="flex flex-wrap gap-2">
    {#each data.tags as tag}
      <div class="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#13131f] border border-[#1e1e2e]">
        <span class="text-sm text-[#e2e8f0]">#{tag.name}</span>
        <button onclick={() => remove(tag.id)} class="w-4 h-4 rounded-full flex items-center justify-center text-[#6b7280] hover:text-red-400 hover:bg-red-900/20 transition-colors text-xs leading-none">
          ×
        </button>
      </div>
    {/each}
    {#if !data.tags.length}<p class="text-[#6b7280]">Chưa có tag nào</p>{/if}
  </div>
</div>
