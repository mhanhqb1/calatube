<script lang="ts">
  import { onMount } from 'svelte';
  import { useRegisterSW } from 'virtual:pwa-register/svelte';

  const INSTALL_DISMISSED_KEY = 'pwa-install-dismissed';

  const { needRefresh, updateServiceWorker } = useRegisterSW({
    onRegisteredSW(swUrl) {
      console.info('[PWA] Service worker registered:', swUrl);
    },
    onRegisterError(error) {
      console.error('[PWA] Service worker registration failed:', error);
    },
  });

  let installEvent = $state<BeforeInstallPromptEvent | null>(null);
  let installDismissed = $state(false);
  let installed = $state(false);

  const canInstall = $derived(!!installEvent && !installDismissed && !installed);

  onMount(() => {
    try {
      installDismissed = sessionStorage.getItem(INSTALL_DISMISSED_KEY) === '1';
    } catch {
      // sessionStorage may be unavailable in private browsing
    }

    if (window.matchMedia('(display-mode: standalone)').matches) {
      installed = true;
    }

    function onBeforeInstall(e: BeforeInstallPromptEvent) {
      e.preventDefault();
      installEvent = e;
    }
    function onInstalled() {
      installed = true;
      installEvent = null;
    }

    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
    };
  });

  async function install() {
    if (!installEvent) return;
    await installEvent.prompt();
    const { outcome } = await installEvent.userChoice;
    if (outcome === 'dismissed') dismissInstall();
    installEvent = null;
  }

  function dismissInstall() {
    installDismissed = true;
    try { sessionStorage.setItem(INSTALL_DISMISSED_KEY, '1'); } catch {}
  }

  function applyUpdate() {
    updateServiceWorker(true);
  }

  function dismissUpdate() {
    needRefresh.set(false);
  }
</script>

{#if $needRefresh}
  <div
    role="status"
    aria-live="polite"
    class="fixed bottom-4 right-4 left-4 sm:left-auto z-50 max-w-sm rounded-xl bg-[#13131f] border border-[#7c3aed]/40 shadow-xl p-4 flex items-start gap-3"
  >
    <div class="w-8 h-8 rounded-lg bg-[#7c3aed]/20 flex items-center justify-center text-[#a78bfa] shrink-0">
      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
        <path d="M21 12a9 9 0 0 1-9 9 9 9 0 0 1-9-9 9 9 0 0 1 9-9c2.5 0 4.8 1 6.4 2.6L21 8"/>
        <path d="M21 3v5h-5"/>
      </svg>
    </div>
    <div class="flex-1 min-w-0">
      <p class="text-sm font-semibold text-[#f8fafc]">Có phiên bản mới</p>
      <p class="text-xs text-[#9ca3af] mt-0.5">Tải lại để cập nhật nội dung mới nhất.</p>
      <div class="flex gap-2 mt-3">
        <button
          onclick={applyUpdate}
          class="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#7c3aed] text-white hover:bg-[#6d28d9] transition-colors"
        >
          Cập nhật
        </button>
        <button
          onclick={dismissUpdate}
          class="px-3 py-1.5 rounded-lg text-xs font-medium text-[#9ca3af] hover:text-[#e2e8f0] hover:bg-[#1e1e2e] transition-colors"
        >
          Để sau
        </button>
      </div>
    </div>
  </div>
{:else if canInstall}
  <div
    role="dialog"
    aria-label="Cài đặt CalaTube"
    class="fixed bottom-4 right-4 left-4 sm:left-auto z-50 max-w-sm rounded-xl bg-[#13131f] border border-[#1e1e2e] shadow-xl p-4 flex items-start gap-3"
  >
    <div class="w-8 h-8 rounded-lg bg-[#ec4899]/20 flex items-center justify-center text-[#ec4899] shrink-0">
      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
        <path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 21h14"/>
      </svg>
    </div>
    <div class="flex-1 min-w-0">
      <p class="text-sm font-semibold text-[#f8fafc]">Cài CalaTube vào máy</p>
      <p class="text-xs text-[#9ca3af] mt-0.5">Mở nhanh như app, dùng được khi mất mạng.</p>
      <div class="flex gap-2 mt-3">
        <button
          onclick={install}
          class="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#ec4899] text-white hover:bg-[#db2777] transition-colors"
        >
          Cài đặt
        </button>
        <button
          onclick={dismissInstall}
          class="px-3 py-1.5 rounded-lg text-xs font-medium text-[#9ca3af] hover:text-[#e2e8f0] hover:bg-[#1e1e2e] transition-colors"
        >
          Bỏ qua
        </button>
      </div>
    </div>
  </div>
{/if}
