<script lang="ts">
  import { api, type Comment } from '$lib/api.js';
  import { auth } from '$lib/auth.svelte.js';

  let { videoSlug }: { videoSlug: string } = $props();

  let comments = $state<Comment[]>([]);
  let content = $state('');
  let loading = $state(false);
  let submitting = $state(false);
  let error = $state('');

  async function loadComments() {
    loading = true;
    try {
      comments = await api.comments.list(videoSlug);
    } catch {
      // silent
    } finally {
      loading = false;
    }
  }

  async function submit(e: Event) {
    e.preventDefault();
    if (!content.trim()) return;
    submitting = true;
    error = '';
    try {
      const comment = await api.comments.create(videoSlug, content.trim());
      comments = [comment, ...comments];
      content = '';
    } catch {
      error = 'Không thể gửi bình luận';
    } finally {
      submitting = false;
    }
  }

  async function remove(id: number) {
    await api.comments.delete(videoSlug, id).catch(() => {});
    comments = comments.filter((c) => c.id !== id);
  }

  function timeAgo(dateStr: string) {
    const diff = Date.now() - new Date(dateStr).getTime();
    const m = Math.floor(diff / 60000);
    if (m < 1) return 'vừa xong';
    if (m < 60) return `${m} phút trước`;
    const h = Math.floor(m / 60);
    if (h < 24) return `${h} giờ trước`;
    const d = Math.floor(h / 24);
    if (d < 30) return `${d} ngày trước`;
    return new Date(dateStr).toLocaleDateString('vi-VN');
  }

  $effect(() => { loadComments(); });
</script>

<div class="bg-[#12121f] border border-white/[0.06] rounded-xl p-5 space-y-5">
  <h3 class="font-bold text-white text-sm">Bình luận</h3>

  {#if auth.isLoggedIn}
    <form onsubmit={submit} class="flex flex-col gap-2">
      <textarea
        bind:value={content}
        placeholder="Viết bình luận..."
        rows="3"
        maxlength="2000"
        class="w-full bg-white/[0.05] border border-white/[0.08] rounded-xl px-4 py-3 text-sm
               text-white placeholder-gray-600 resize-none focus:outline-none focus:border-purple-600
               focus:ring-2 focus:ring-purple-600/30 transition-all"
      ></textarea>
      {#if error}<p class="text-xs text-red-400">{error}</p>{/if}
      <div class="flex justify-end">
        <button type="submit" disabled={submitting || !content.trim()}
          class="px-5 py-2 rounded-full text-sm font-medium bg-purple-600 text-white
                 hover:bg-purple-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
          {submitting ? 'Đang gửi...' : 'Gửi'}
        </button>
      </div>
    </form>
  {:else}
    <p class="text-sm text-gray-500">
      <a href="/dang-nhap" class="text-purple-400 hover:text-purple-300">Đăng nhập</a>
      để bình luận
    </p>
  {/if}

  {#if loading}
    <p class="text-sm text-gray-600 text-center py-4">Đang tải...</p>
  {:else if comments.length === 0}
    <p class="text-sm text-gray-600 text-center py-4">Chưa có bình luận nào</p>
  {:else}
    <div class="space-y-4">
      {#each comments as c (c.id)}
        <div class="flex gap-3">
          <div class="w-8 h-8 rounded-full bg-purple-800 flex items-center justify-center text-white text-xs font-bold shrink-0 mt-0.5">
            {(c.displayName || c.username)[0].toUpperCase()}
          </div>
          <div class="flex-1 min-w-0">
            <div class="flex items-baseline gap-2 flex-wrap">
              <span class="text-sm font-medium text-white">{c.displayName || c.username}</span>
              <span class="text-xs text-gray-600">{timeAgo(c.createdAt)}</span>
            </div>
            <p class="text-sm text-gray-300 mt-1 break-words whitespace-pre-wrap">{c.content}</p>
          </div>
          {#if auth.user?.id === c.userId || auth.isAdmin}
            <button onclick={() => remove(c.id)}
              class="text-gray-700 hover:text-red-400 transition-colors text-xs shrink-0 self-start mt-1">
              Xóa
            </button>
          {/if}
        </div>
      {/each}
    </div>
  {/if}
</div>
