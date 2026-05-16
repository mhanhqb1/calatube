<script lang="ts">
  import { invalidateAll } from '$app/navigation';
  import { api } from '$lib/api';
  import type { PageData } from './$types';

  let { data }: { data: PageData } = $props();
  let showForm = $state(false);
  let editing = $state<number | null>(null);
  let saving = $state(false);
  let form = $state({ name: '', description: '', color: '#7c3aed', icon: '', sortOrder: 0 });

  function resetForm() { form = { name: '', description: '', color: '#7c3aed', icon: '', sortOrder: 0 }; editing = null; }

  function openEdit(g: (typeof data.genres)[0]) {
    form = { name: g.name, description: g.description ?? '', color: g.color ?? '#7c3aed', icon: g.icon ?? '', sortOrder: g.sortOrder };
    editing = g.id; showForm = true;
  }

  async function save() {
    saving = true;
    try {
      if (editing) {
        await api.admin.genres.update(editing, form);
      } else {
        await api.admin.genres.create(form);
      }
      showForm = false; resetForm(); await invalidateAll();
    } finally { saving = false; }
  }

  async function remove(id: number) {
    if (!confirm('Xóa thể loại này?')) return;
    await api.admin.genres.delete(id); await invalidateAll();
  }
</script>

<svelte:head><title>Thể loại — Admin</title></svelte:head>

<div class="space-y-6">
  <div class="flex items-center justify-between">
    <h1 class="text-xl font-bold text-white">Thể loại ({data.genres.length})</h1>
    <button onclick={() => { resetForm(); showForm = true; }} class="btn-primary">+ Thêm thể loại</button>
  </div>

  {#if showForm}
    <div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div class="bg-[#12121f] border border-white/10 rounded-2xl w-full max-w-md p-6 space-y-4">
        <div class="flex items-center justify-between">
          <h2 class="font-bold text-white">{editing ? 'Sửa thể loại' : 'Thêm thể loại'}</h2>
          <button onclick={() => { showForm = false; resetForm(); }} class="text-gray-400 hover:text-white">✕</button>
        </div>
        <div class="space-y-3">
          <div>
            <label class="text-xs text-gray-400 block mb-1">Tên *</label>
            <input bind:value={form.name} class="w-full bg-white/[0.06] border border-white/10 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-purple-600" />
          </div>
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="text-xs text-gray-400 block mb-1">Màu sắc</label>
              <div class="flex items-center gap-2">
                <input type="color" bind:value={form.color} class="w-10 h-8 rounded cursor-pointer border-none bg-transparent" />
                <input bind:value={form.color} class="flex-1 bg-white/[0.06] border border-white/10 rounded-lg px-2 py-1.5 text-xs text-white outline-none" />
              </div>
            </div>
            <div>
              <label class="text-xs text-gray-400 block mb-1">Thứ tự</label>
              <input type="number" bind:value={form.sortOrder} min="0"
                class="w-full bg-white/[0.06] border border-white/10 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-purple-600" />
            </div>
          </div>
        </div>
        <div class="flex gap-3 pt-2">
          <button onclick={save} disabled={saving} class="btn-primary flex-1 py-2.5">{saving ? 'Đang lưu...' : 'Lưu'}</button>
          <button onclick={() => { showForm = false; resetForm(); }} class="btn-ghost px-6">Hủy</button>
        </div>
      </div>
    </div>
  {/if}

  <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
    {#each data.genres as g}
      <div class="card p-4 flex items-center gap-3">
        <span class="w-4 h-4 rounded-full shrink-0" style="background:{g.color}"></span>
        <div class="flex-1 min-w-0">
          <p class="text-white text-sm font-medium truncate">{g.name}</p>
          <p class="text-gray-500 text-xs">#{g.sortOrder}</p>
        </div>
        <div class="flex gap-2 shrink-0">
          <button onclick={() => openEdit(g)} class="text-xs text-blue-400 hover:text-blue-300">Sửa</button>
          <button onclick={() => remove(g.id)} class="text-xs text-red-400 hover:text-red-300">Xóa</button>
        </div>
      </div>
    {/each}
  </div>
</div>
