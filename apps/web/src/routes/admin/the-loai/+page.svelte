<script lang="ts">
  import type { PageData } from './$types';
  import { invalidateAll } from '$app/navigation';
  import { api } from '$lib/api.js';
  import type { Genre } from '$lib/api.js';

  let { data }: { data: PageData } = $props();

  let showForm = $state(false);
  let editing = $state<Genre | null>(null);
  let loading = $state(false);
  let name = $state('');
  let description = $state('');
  let color = $state('#7c3aed');
  let icon = $state('');
  let sortOrder = $state('0');

  function openCreate() {
    editing = null; name = ''; description = ''; color = '#7c3aed'; icon = ''; sortOrder = '0';
    showForm = true;
  }
  function openEdit(g: Genre) {
    editing = g; name = g.name; description = ''; color = g.color ?? '#7c3aed'; icon = g.icon ?? ''; sortOrder = g.sortOrder.toString();
    showForm = true;
  }
  async function save() {
    loading = true;
    try {
      const body = { name, description, color, icon, sortOrder: parseInt(sortOrder) };
      if (editing) await api.admin.genres.update(editing.id, body);
      else await api.admin.genres.create(body);
      showForm = false;
      await invalidateAll();
    } finally { loading = false; }
  }
  async function remove(id: number) {
    if (!confirm('Xóa thể loại này?')) return;
    await api.admin.genres.delete(id);
    await invalidateAll();
  }
</script>

<svelte:head><title>Quản lý Thể loại — Admin CalaTube</title></svelte:head>

<div class="p-6">
  <div class="flex items-center justify-between mb-6">
    <h1 class="text-2xl font-bold text-[#f8fafc]">Quản lý Thể loại</h1>
    <button onclick={openCreate} class="px-4 py-2 rounded-xl bg-[#7c3aed] text-white text-sm font-semibold hover:bg-[#6d28d9] transition-colors">+ Thêm thể loại</button>
  </div>

  <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
    {#each data.genres as g}
      <div class="p-4 rounded-2xl bg-[#13131f] border border-[#1e1e2e] flex flex-col gap-3">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-xl flex items-center justify-center" style="background:{g.color ?? '#7c3aed'}20">
            <span class="text-xl" style="color:{g.color ?? '#7c3aed'}">●</span>
          </div>
          <div>
            <p class="font-semibold text-[#f8fafc] text-sm">{g.name}</p>
            <p class="text-xs text-[#6b7280]">{g.slug}</p>
          </div>
        </div>
        <div class="flex gap-2">
          <button onclick={() => openEdit(g)} class="flex-1 py-1.5 rounded-lg text-xs text-[#a78bfa] border border-[#7c3aed]/30 hover:bg-[#7c3aed]/10 transition-colors">Sửa</button>
          <button onclick={() => remove(g.id)} class="flex-1 py-1.5 rounded-lg text-xs text-red-400 border border-red-900/30 hover:bg-red-900/10 transition-colors">Xóa</button>
        </div>
      </div>
    {/each}
  </div>
</div>

{#if showForm}
  <div class="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
    <div class="w-full max-w-sm bg-[#13131f] border border-[#1e1e2e] rounded-2xl p-6 space-y-4">
      <h2 class="text-lg font-bold text-[#f8fafc]">{editing ? 'Sửa thể loại' : 'Thêm thể loại'}</h2>
      <div>
        <label class="block text-xs text-[#9ca3af] mb-1.5">Tên</label>
        <input bind:value={name} type="text" class="w-full px-3 py-2.5 rounded-xl bg-[#0f0f1a] border border-[#1e1e2e] text-[#e2e8f0] text-sm focus:outline-none focus:border-[#7c3aed]"/>
      </div>
      <div class="grid grid-cols-2 gap-3">
        <div>
          <label class="block text-xs text-[#9ca3af] mb-1.5">Màu</label>
          <div class="flex gap-2 items-center">
            <input bind:value={color} type="color" class="w-10 h-10 rounded-lg cursor-pointer bg-transparent border-0"/>
            <input bind:value={color} type="text" class="flex-1 px-3 py-2.5 rounded-xl bg-[#0f0f1a] border border-[#1e1e2e] text-[#e2e8f0] text-sm focus:outline-none focus:border-[#7c3aed]"/>
          </div>
        </div>
        <div>
          <label class="block text-xs text-[#9ca3af] mb-1.5">Thứ tự</label>
          <input bind:value={sortOrder} type="number" min="0" class="w-full px-3 py-2.5 rounded-xl bg-[#0f0f1a] border border-[#1e1e2e] text-[#e2e8f0] text-sm focus:outline-none focus:border-[#7c3aed]"/>
        </div>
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
