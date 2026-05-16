<script lang="ts">
  import { onMount } from 'svelte';
  import { auth } from '$lib/auth.svelte.js';
  import { api } from '$lib/api.js';
  import type { Comment } from '$lib/api.js';

  let { videoId }: { videoId: number } = $props();

  let list = $state<Comment[]>([]);
  let content = $state('');
  let editingId = $state<number | null>(null);
  let editContent = $state('');
  let submitting = $state(false);
  let error = $state('');

  onMount(async () => {
    list = await api.user.comments.list(videoId);
  });

  async function submit(e: SubmitEvent) {
    e.preventDefault();
    if (!content.trim()) return;
    submitting = true;
    error = '';
    try {
      const comment = await api.user.comments.post(videoId, content);
      list = [comment, ...list];
      content = '';
    } catch (err) {
      error = err instanceof Error ? err.message : 'Lỗi khi gửi bình luận';
    } finally {
      submitting = false;
    }
  }

  async function saveEdit(id: number) {
    if (!editContent.trim()) return;
    try {
      await api.user.comments.update(id, editContent);
      list = list.map((c) => c.id === id ? { ...c, content: editContent, updatedAt: new Date().toISOString() } : c);
      editingId = null;
    } catch { /* ignore */ }
  }

  async function remove(id: number) {
    if (!confirm('Xóa bình luận này?')) return;
    try {
      await api.user.comments.delete(id);
      list = list.filter((c) => c.id !== id);
    } catch { /* ignore */ }
  }

  function startEdit(c: Comment) {
    editingId = c.id;
    editContent = c.content;
  }
</script>

<div class="mt-8">
  <h2 class="text-lg font-bold text-[#f8fafc] mb-5">Bình luận ({list.length})</h2>

  <!-- Input -->
  {#if auth.isLoggedIn}
    <form onsubmit={submit} class="mb-6">
      {#if error}
        <p class="text-red-400 text-sm mb-2">{error}</p>
      {/if}
      <div class="flex gap-3">
        <div class="w-9 h-9 rounded-full bg-[#7c3aed]/20 flex items-center justify-center shrink-0 text-[#a78bfa] font-bold text-sm">
          {auth.user?.username[0].toUpperCase()}
        </div>
        <div class="flex-1">
          <textarea
            bind:value={content}
            rows={2}
            placeholder="Viết bình luận..."
            class="w-full px-4 py-2.5 rounded-xl bg-[#13131f] border border-[#1e1e2e] text-[#f8fafc] placeholder-[#4b5563] focus:outline-none focus:border-[#7c3aed]/60 transition-colors resize-none text-sm"
          ></textarea>
          <div class="flex justify-end mt-2">
            <button
              type="submit"
              disabled={submitting || !content.trim()}
              class="px-4 py-2 rounded-xl bg-[#7c3aed] text-white text-sm font-semibold hover:bg-[#6d28d9] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {submitting ? 'Đang gửi...' : 'Gửi'}
            </button>
          </div>
        </div>
      </div>
    </form>
  {:else}
    <div class="mb-6 p-4 rounded-xl bg-[#13131f] border border-[#1e1e2e] text-sm text-[#6b7280] text-center">
      <a href="/dang-nhap" class="text-[#a78bfa] hover:text-[#c4b5fd] transition-colors">Đăng nhập</a> để bình luận
    </div>
  {/if}

  <!-- List -->
  {#if list.length === 0}
    <p class="text-[#6b7280] text-sm text-center py-6">Chưa có bình luận nào. Hãy là người đầu tiên!</p>
  {:else}
    <div class="space-y-4">
      {#each list as c (c.id)}
        <div class="flex gap-3">
          <div class="w-9 h-9 rounded-full bg-[#7c3aed]/20 flex items-center justify-center shrink-0 text-[#a78bfa] font-bold text-sm">
            {#if c.user.avatarUrl}
              <img src={c.user.avatarUrl} alt={c.user.username} class="w-full h-full rounded-full object-cover"/>
            {:else}
              {c.user.username[0].toUpperCase()}
            {/if}
          </div>
          <div class="flex-1 min-w-0">
            <div class="flex items-baseline gap-2 flex-wrap">
              <span class="text-sm font-semibold text-[#f8fafc]">{c.user.username}</span>
              <span class="text-xs text-[#4b5563]">{new Date(c.createdAt).toLocaleDateString('vi-VN')}</span>
            </div>

            {#if editingId === c.id}
              <div class="mt-2">
                <textarea
                  bind:value={editContent}
                  rows={2}
                  class="w-full px-3 py-2 rounded-xl bg-[#13131f] border border-[#7c3aed]/40 text-[#f8fafc] text-sm focus:outline-none resize-none"
                ></textarea>
                <div class="flex gap-2 mt-1.5">
                  <button onclick={() => saveEdit(c.id)} class="text-xs px-3 py-1 rounded-lg bg-[#7c3aed] text-white hover:bg-[#6d28d9] transition-colors">Lưu</button>
                  <button onclick={() => editingId = null} class="text-xs px-3 py-1 rounded-lg text-[#9ca3af] hover:text-[#f8fafc] transition-colors">Hủy</button>
                </div>
              </div>
            {:else}
              <p class="text-sm text-[#d1d5db] mt-1 leading-relaxed">{c.content}</p>
              {#if auth.user?.id === c.user.id || auth.isAdmin}
                <div class="flex gap-3 mt-1.5">
                  {#if auth.user?.id === c.user.id}
                    <button onclick={() => startEdit(c)} class="text-xs text-[#6b7280] hover:text-[#a78bfa] transition-colors">Sửa</button>
                  {/if}
                  <button onclick={() => remove(c.id)} class="text-xs text-[#6b7280] hover:text-red-400 transition-colors">Xóa</button>
                </div>
              {/if}
            {/if}
          </div>
        </div>
      {/each}
    </div>
  {/if}
</div>
