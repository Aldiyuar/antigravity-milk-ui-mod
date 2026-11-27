/**
 * Antigravity Core Enhancements:
 * Real-Time Token, Speed & Performance Monitor (Updated for Antigravity 2.32+ / Electron 44+)
 * Displays turns, steps, tok/s, context size, cache hit rate, and model-aware context window %.
 */

(function () {
  if (typeof window === 'undefined') return;

  // Clean up any old intervals/listeners if re-injected
  if (window.__antigravity_core_mod_installed) {
    try {
      if (window.__antigravity_stats_interval) {
        clearInterval(window.__antigravity_stats_interval);
      }
      if (window.__antigravity_visibility_handler) {
        document.removeEventListener('visibilitychange', window.__antigravity_visibility_handler);
      }
      if (window.__antigravity_blur_handler) {
        window.removeEventListener('blur', window.__antigravity_blur_handler);
      }
      if (window.__antigravity_focus_handler) {
        window.removeEventListener('focus', window.__antigravity_focus_handler);
      }
      if (window.__antigravity_done_timer) {
        clearTimeout(window.__antigravity_done_timer);
      }
      if (window.__antigravity_menu_outside_click) {
        document.removeEventListener('mousedown', window.__antigravity_menu_outside_click, true);
      }
      if (window.__antigravity_menu_keydown) {
        document.removeEventListener('keydown', window.__antigravity_menu_keydown, true);
      }
      if (window.__antigravity_nav_handler) {
        window.removeEventListener('popstate', window.__antigravity_nav_handler);
        window.removeEventListener('hashchange', window.__antigravity_nav_handler);
        window.__antigravity_nav_handler = null;
      }
      if (window.__antigravity_nav_click_handler) {
        document.removeEventListener('click', window.__antigravity_nav_click_handler, true);
        window.__antigravity_nav_click_handler = null;
      }
      if (window.__antigravity_orig_pushState) {
        window.history.pushState = window.__antigravity_orig_pushState;
      }
      if (window.__antigravity_orig_replaceState) {
        window.history.replaceState = window.__antigravity_orig_replaceState;
      }
      if (window.__antigravity_sidebar_hover_el && window.__antigravity_sidebar_hover_fn) {
        try {
          window.__antigravity_sidebar_hover_el.removeEventListener('mouseover', window.__antigravity_sidebar_hover_fn, { passive: true });
          if (window.__antigravity_sidebar_hover_el.dataset) {
            delete window.__antigravity_sidebar_hover_el.dataset.agyHoverWired;
          }
        } catch (_) {}
        window.__antigravity_sidebar_hover_el = null;
        window.__antigravity_sidebar_hover_fn = null;
      }
      const oldMilkStyle = document.getElementById('antigravity-milk-style');
      if (oldMilkStyle) oldMilkStyle.remove();
      const oldChatFrame = document.getElementById('agy-milk-chat-frame');
      if (oldChatFrame) oldChatFrame.remove();
      const oldWpLayer = document.getElementById('antigravity-wallpaper-layer');
      if (oldWpLayer) oldWpLayer.remove();
      const oldStatsBar = document.getElementById('antigravity-token-stats-bar');
      if (oldStatsBar) oldStatsBar.remove();
      const oldWpMenu = document.getElementById('antigravity-wallpaper-menu');
      if (oldWpMenu) oldWpMenu.remove();
      const oldWpCtrl = document.getElementById('antigravity-wallpaper-ctrl');
      if (oldWpCtrl) oldWpCtrl.remove();
      const oldSwarmCorner = document.getElementById('antigravity-swarm-corner-btn');
      if (oldSwarmCorner) oldSwarmCorner.remove();
      const oldCornerDock = document.getElementById('antigravity-corner-dock');
      if (oldCornerDock) oldCornerDock.remove();
      const leftoverPopover = document.getElementById('antigravity-token-popover');
      if (leftoverPopover) leftoverPopover.remove();
      const leftoverSwarm = document.getElementById('antigravity-swarm-modal');
      if (leftoverSwarm) leftoverSwarm.remove();
      if (typeof window.__antigravity_music_cleanup === 'function') {
        try { window.__antigravity_music_cleanup(); } catch (_) {}
      }
      for (const mid of [
        'antigravity-music-island',
        'antigravity-music-popover',
        'antigravity-music-lyrics-modal',
        'antigravity-music-hub-modal',
        'antigravity-music-auth-modal',
        'antigravity-music-sidebar-btn',
        'antigravity-styles-sidebar-btn',
        'antigravity-styles-modal',
        'agy-lg-composer-snowdrift'
      ]) {
        const mel = document.getElementById(mid);
        if (mel) mel.remove();
      }
      if (typeof document.querySelectorAll === 'function') {
        document.querySelectorAll('.agy-lg-transparent-shell').forEach((n) => {
          if (n && n.classList) n.classList.remove('agy-lg-transparent-shell');
        });
      }
      if (window.__antigravity_wallpaper_timer) {
        clearInterval(window.__antigravity_wallpaper_timer);
      }
      if (window.__antigravity_overview_observer) {
        window.__antigravity_overview_observer.disconnect();
        window.__antigravity_overview_observer = null;
      }
      if (window.__antigravity_overview_debounce) {
        clearTimeout(window.__antigravity_overview_debounce);
        window.__antigravity_overview_debounce = 0;
      }
      if (window.__antigravity_hole_resize_obs) {
        try { window.__antigravity_hole_resize_obs.disconnect(); } catch (_) {}
        window.__antigravity_hole_resize_obs = null;
      }
      if (window.__antigravity_hole_resize_fn) {
        window.removeEventListener('resize', window.__antigravity_hole_resize_fn);
        window.__antigravity_hole_resize_fn = null;
      }
      if (typeof window.__antigravity_stop_fx === 'function') {
        window.__antigravity_stop_fx(true);
      }
    } catch (_) {}
  }
  window.__antigravity_core_mod_installed = true;

  const DEFAULT_ZERO_STATS = {
    turns: 0,
    steps: 0,
    plannerSteps: 0,
    speed: 0,
    speedHistory: [],
    contextTokens: '0',
    rawContextTokens: 0,
    lastInput: '0',
    lastCache: '0',
    sessionInput: '0',
    sessionCache: '0',
    totalOutput: '0',
    grandTotalTokens: '0',
    chatTotalTokens: '0',
    subagentTotalTokens: '0',
    subagentCount: 0,
    subagents: [],
    swarmRoot: null,
    grandTotalRaw: 0,
    totalWorkTime: '0s',
    chatWorkTime: '0s',
    subagentWorkTime: '0s',
    totalWorkTimeSec: 0,
    cacheHit: 0,
    sessionCacheHit: 0,
    percent: 0,
    exactPercent: 0,
    modelLimitLabel: '1M',
    apiCost: '$0.00',
    apiCostRaw: 0,
    apiCostChat: '$0.00',
    apiCostSubagents: '$0.00',
    apiCostInput: '$0.00',
    apiCostCache: '$0.00',
    apiCostOutput: '$0.00',
    pricingLabel: '',
    contextInspector: {
      summary: { reads: 0, edits: 0, cmds: 0, web: 0, mcp: 0, subagents: 0, other: 0, total: 0, approxTokens: '0' },
      topTools: [],
      files: []
    },
    hasTokens: false
  };

  let lastStatsData = { ...DEFAULT_ZERO_STATS };
  let currentActiveConvId = null;
  let isMountingBar = false;
  let pendingEnsureTokenBar = false;
  let popoverActiveTab = 'overview'; // 'overview' | 'context'
  let selectedSwarmNodeId = null;
  let swarmZoom = 1;
  let swarmPanX = 0;
  let swarmPanY = 0;
  let swarmInitializedView = false;
  let swarmIsDragging = false;

  let agentVisualState = 'idle'; // 'idle' | 'thinking' | 'done'
  let agentDoneUntilMs = 0;
  let agentActivityBumpMs = 0;
  let agentStatsBaselineConvId = null;
  let agentLastSteps = 0;
  let agentLastOutput = '';
  let isWindowBlurred = false;
  let swarmPrevFocusEl = null;
  let popoverPrevFocusEl = null;
  let wpPrevFocusEl = null;
  let wpMenuActiveTab = 'scenes'; // 'scenes' | 'fx'
  let copyFeedbackKey = '';
  let copyFeedbackUntilMs = 0;
  let lastOverviewTreeWalkMs = 0;

  function isAppInactive() {
    return Boolean(document.hidden || isWindowBlurred);
  }

  function isReducedMotion() {
    try {
      return Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (_) {
      return false;
    }
  }

  function agyIcon(name, size = 13) {
    const base = `width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex-shrink:0;display:inline-block;vertical-align:middle;"`;
    switch (name) {
      case 'pin':
        return `<svg ${base}><path d="M12 17v5"/><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/></svg>`;
      case 'pause':
        return `<svg ${base}><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>`;
      case 'play':
        return `<svg ${base}><polygon points="6 4 20 12 6 20 6 4"/></svg>`;
      case 'refresh':
        return `<svg ${base}><path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/><path d="M16 16h5v5"/></svg>`;
      case 'folder':
        return `<svg ${base}><path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z"/></svg>`;
      case 'copy':
        return `<svg ${base}><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>`;
      case 'check':
        return `<svg ${base}><polyline points="20 6 9 17 4 12"/></svg>`;
      case 'network':
        return `<svg ${base}><circle cx="5" cy="12" r="2.5"/><circle cx="19" cy="6" r="2.5"/><circle cx="19" cy="18" r="2.5"/><path d="M7.3 11.1 16.7 6.9"/><path d="M7.3 12.9 16.7 17.1"/></svg>`;
      default:
        return '';
    }
  }

  function cssAttrEscape(val) {
    const s = String(val == null ? '' : val);
    return (typeof CSS !== 'undefined' && typeof CSS.escape === 'function')
      ? CSS.escape(s)
      : s.replace(/["\\]/g, '\\$&');
  }

  function captureFocusDescriptor(root) {
    try {
      if (!root || typeof root.contains !== 'function') return null;
      const active = document.activeElement;
      if (!active || active === document.body || !root.contains(active)) return null;
      if (active.id) return `#${cssAttrEscape(active.id)}`;
      const attrs = [
        'data-swarm-node',
        'data-pop-tab',
        'data-wp-tab',
        'data-wp-file',
        'data-pin-scope',
        'data-greeting-mode',
        'data-fx-key',
        'data-sub-id',
        'data-file-path',
        'data-wp-action'
      ];
      for (const attr of attrs) {
        const v = active.getAttribute && active.getAttribute(attr);
        if (v !== null && v !== '') return `[${attr}="${cssAttrEscape(v)}"]`;
      }
    } catch (_) {}
    return null;
  }

  function restoreFocusDescriptor(root, selector) {
    if (!root || !selector || typeof root.querySelector !== 'function') return false;
    try {
      const target = root.querySelector(selector);
      if (target && typeof target.focus === 'function') {
        try {
          target.focus({ preventScroll: true });
        } catch (_) {
          target.focus();
        }
        return true;
      }
    } catch (_) {}
    return false;
  }

  function wireTablistArrowKeys(tablistRoot) {
    if (!tablistRoot || typeof tablistRoot.querySelectorAll !== 'function') return;
    const tabs = Array.from(tablistRoot.querySelectorAll('[role="tab"]'));
    if (tabs.length < 2) return;
    tabs.forEach((tb, idx) => {
      tb.onkeydown = (e) => {
        if (!e) return;
        let nextIdx = -1;
        if (e.key === 'ArrowRight') nextIdx = (idx + 1) % tabs.length;
        else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + tabs.length) % tabs.length;
        else if (e.key === 'Home') nextIdx = 0;
        else if (e.key === 'End') nextIdx = tabs.length - 1;
        if (nextIdx >= 0) {
          if (e.preventDefault) e.preventDefault();
          if (e.stopPropagation) e.stopPropagation();
          const targetTab = tabs[nextIdx];
          if (targetTab) {
            // Focus targetTab before click() so captureFocusDescriptor preserves focus on the new tab across re-render
            if (typeof targetTab.focus === 'function') {
              try { targetTab.focus({ preventScroll: true }); } catch (_) { try { targetTab.focus(); } catch (__) {} }
            }
            if (typeof targetTab.click === 'function') targetTab.click();
          }
        }
      };
    });
  }

  function isCopyFeedbackActive(key) {
    return Boolean(key && copyFeedbackKey === key && Date.now() < copyFeedbackUntilMs);
  }

  function triggerCopyFeedback(key, ms, rerenderFn) {
    copyFeedbackKey = key || '';
    copyFeedbackUntilMs = Date.now() + (ms || 1150);
    setTimeout(() => {
      if (copyFeedbackKey === key && Date.now() >= copyFeedbackUntilMs - 20) {
        copyFeedbackKey = '';
        copyFeedbackUntilMs = 0;
        if (typeof rerenderFn === 'function') rerenderFn();
      }
    }, ms || 1150);
  }

  function hasDomStopIndicator(box) {
    const selectors = 'button[aria-label*="Stop" i], button[aria-label*="Cancel" i], button[title*="Stop" i], button[title*="Cancel" i], [data-testid*="stop" i]';
    try {
      if (box && typeof box.querySelector === 'function' && box.querySelector(selectors)) {
        return true;
      }
      const parent = box && box.parentElement;
      if (parent && parent !== document.body && parent !== document.documentElement && typeof parent.querySelector === 'function') {
        const hit = parent.querySelector(selectors);
        if (hit && (!hit.closest || !hit.closest('#antigravity-wallpaper-menu, #antigravity-token-popover, #antigravity-swarm-modal'))) {
          return true;
        }
      }
    } catch (_) {}
    return false;
  }

  function syncAgentStateOnUi(box, stats) {
    const now = Date.now();
    const convId = getConversationIdFromLocation();
    if (!convId) {
      agentStatsBaselineConvId = null;
      agentLastSteps = 0;
      agentLastOutput = '';
      agentActivityBumpMs = 0;
    } else if (stats && typeof stats.turns === 'number') {
      if (agentStatsBaselineConvId !== convId) {
        agentStatsBaselineConvId = convId;
        agentLastSteps = stats.steps || 0;
        agentLastOutput = stats.totalOutput || '';
        agentActivityBumpMs = 0;
      } else {
        if ((stats.steps || 0) > agentLastSteps || (stats.totalOutput || '') !== agentLastOutput) {
          agentActivityBumpMs = now;
        }
        agentLastSteps = stats.steps || 0;
        agentLastOutput = stats.totalOutput || '';
      }
    }

    const isThinking = Boolean(
      hasDomStopIndicator(box)
      || (agentActivityBumpMs > 0 && (now - agentActivityBumpMs) < 2400)
    );

    if (isThinking) {
      agentVisualState = 'thinking';
    } else {
      agentVisualState = 'idle';
    }
    agentDoneUntilMs = 0;
    if (window.__antigravity_done_timer) {
      clearTimeout(window.__antigravity_done_timer);
      window.__antigravity_done_timer = 0;
    }

    const targetBox = box || findInputBox();
    if (targetBox && targetBox.classList) {
      if (agentVisualState === 'thinking') {
        targetBox.classList.add('agy-milk-thinking');
      } else {
        targetBox.classList.remove('agy-milk-thinking');
      }
      targetBox.classList.remove('agy-milk-done');
    }
    return agentVisualState;
  }

  function escapeAttr(val) {
    return String(val == null ? '' : val)
      .replace(/&/g, '&amp;')
      .replace(/"/g, '&quot;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function getConversationIdFromLocation() {
    const pathname = window.location.pathname || '';
    const match = pathname.match(/\/c\/([a-zA-Z0-9_\-]+)/);
    if (match && match[1] && match[1] !== 'new') {
      return match[1];
    }

    try {
      const hash = window.location.hash || '';
      const hashMatch = hash.match(/\/c\/([a-zA-Z0-9_\-]+)/);
      if (hashMatch && hashMatch[1] && hashMatch[1] !== 'new') {
        return hashMatch[1];
      }
    } catch (_) {}

    try {
      const urlParams = new URLSearchParams(window.location.search);
      const queryId = urlParams.get('conversationId') || urlParams.get('c');
      if (queryId && queryId !== 'new') return queryId;
    } catch (_) {}

    return null;
  }

  function findInputBox() {
    const direct = document.getElementById('antigravity.agentSidePanelInputBox')
      || document.querySelector('[data-testid="agent-input-box"]')
      || document.querySelector('.bg-card-border.rounded-2xl');
    if (direct) return direct;

    const container = document.querySelector('div.flex.flex-col.w-full.shrink-0');
    if (!container) return null;

    const children = Array.from(container.children).filter(
      (el) => el && el.id !== 'antigravity-token-stats-bar'
    );
    return children.length > 0 ? children[children.length - 1] : null;
  }

  let lastKnownModelName = '';

  function looksLikeFileOrPathLabel(text) {
    // e.g. "argon_notes.md", "src/flash.ts", "C:\\pro\\x" - attachment chips, not the model picker.
    // Note: extension must start with a letter ([a-z]) with no whitespace before '.', so version numbers like "Gemini 3.8 Flash" are never rejected.
    return /[\\/]/.test(text) || /\S\.[a-z][a-z0-9]{0,5}$/i.test(text);
  }

  function getActiveModelName(box) {
    try {
      const targetBox = box || findInputBox();
      if (!targetBox) return lastKnownModelName;
      const scopes = [targetBox];
      if (targetBox.parentElement) scopes.push(targetBox.parentElement);
      const modelPattern = /\b(hydrogen|neon|argon|carbon|3\.8\s*flash|gemini\s*3\.8|flash)\b/i;
      let firstMatch = '';
      for (const scope of scopes) {
        if (!scope || typeof scope.querySelectorAll !== 'function') continue;
        const buttons = scope.querySelectorAll('button, [role="button"]');
        for (const btn of buttons) {
          if (btn.closest && btn.closest('#antigravity-token-stats-bar, #antigravity-wallpaper-menu, #antigravity-wallpaper-ctrl, #antigravity-corner-dock')) {
            continue;
          }
          const text = (btn.textContent || '').replace(/\s+/g, ' ').trim();
          if (!text || text.length < 2 || text.length > 48 || !modelPattern.test(text)) continue;
          if (looksLikeFileOrPathLabel(text)) continue;
          // A real model picker is a dropdown trigger: prefer it over any other lookalike button
          const isDropdownTrigger = Boolean(btn.getAttribute && (btn.getAttribute('aria-haspopup') || btn.hasAttribute('aria-expanded')));
          if (isDropdownTrigger) {
            lastKnownModelName = text;
            return text;
          }
          if (!firstMatch) firstMatch = text;
        }
      }
      if (firstMatch) {
        lastKnownModelName = firstMatch;
        return firstMatch;
      }
    } catch (_) {}
    return lastKnownModelName;
  }

  function isLightSurface() {
    try {
      const bg = window.getComputedStyle(document.body).backgroundColor;
      const m = bg && bg.match(/rgba?\(\s*(\d+),\s*(\d+),\s*(\d+)(?:,\s*([0-9.]+))?\s*\)/i);
      if (m && (m[4] === undefined || parseFloat(m[4]) > 0.05)) {
        const lum = (0.299 * Number(m[1]) + 0.587 * Number(m[2]) + 0.114 * Number(m[3])) / 255;
        return lum > 0.55;
      }
    } catch (_) {}
    try {
      return window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches;
    } catch (_) {
      return false;
    }
  }

  function isMilkWallpaperActive() {
    const layer = typeof document.getElementById === 'function' ? document.getElementById('antigravity-wallpaper-layer') : null;
    return Boolean(layer && layer.style && layer.style.display !== 'none' && wallpaperFiles.length > 0);
  }

  function syncSurfaceThemeClass() {
    try {
      const root = document.documentElement;
      if (!root || !root.classList) return;
      const light = !isMilkWallpaperActive() && isLightSurface();
      root.classList.toggle('agy-light-surface', light);
    } catch (_) {}
  }

  async function fetchStats(modelName) {
    const convId = getConversationIdFromLocation();

    if (convId !== currentActiveConvId) {
      currentActiveConvId = convId;
      lastStatsData = { ...DEFAULT_ZERO_STATS };
    }

    if (!convId || convId === 'new') {
      currentActiveConvId = null;
      lastStatsData = { ...DEFAULT_ZERO_STATS };
      return lastStatsData;
    }

    try {
      if (window.antigravityTokenBridge && typeof window.antigravityTokenBridge.getStats === 'function') {
        const res = await window.antigravityTokenBridge.getStats(convId, modelName);
        if (getConversationIdFromLocation() !== convId) {
          currentActiveConvId = null;
          lastStatsData = { ...DEFAULT_ZERO_STATS };
          return lastStatsData;
        }
        if (res && typeof res.turns === 'number') {
          const hasTokens = typeof res.hasTokens === 'boolean'
            ? res.hasTokens
            : (res.contextTokens !== '0' && res.contextTokens !== 0 && res.contextTokens !== undefined);
          const exactPercent = typeof res.exactPercent === 'number' ? res.exactPercent : (res.percent || 0);
          lastStatsData = { ...DEFAULT_ZERO_STATS, ...res, hasTokens, exactPercent };
          return lastStatsData;
        }
      }
    } catch (_) {}
    return lastStatsData;
  }

  async function ensureTokenBar() {
    if (document.hidden) return;
    if (isMountingBar) {
      pendingEnsureTokenBar = true;
      return;
    }
    const box = findInputBox();
    if (!box || !box.parentElement) return;

    isMountingBar = true;
    try {
      let bar = document.getElementById('antigravity-token-stats-bar');
      const modelName = getActiveModelName(box);
      const stats = await fetchStats(modelName);
      const light = !isMilkWallpaperActive() && isLightSurface();
      const isLg = isLiquidGlassTheme();
      syncSurfaceThemeClass();
      const palette = isLg
        ? {
            muted: 'rgba(226, 238, 250, 0.80)',
            strong: '#f4f8fc',
            pillBg: 'rgba(255, 255, 255, 0.10)',
            pillBorder: 'rgba(255, 255, 255, 0.22)',
            track: 'rgba(255, 255, 255, 0.18)',
            barBg: 'rgba(12, 20, 30, var(--agy-lg-input-alpha, 0.19))',
            barBorder: 'rgba(255, 255, 255, 0.11)'
          }
        : (light
          ? {
              muted: '#52525b',
              strong: '#18181b',
              pillBg: 'rgba(0, 0, 0, 0.05)',
              pillBorder: 'rgba(0, 0, 0, 0.14)',
              track: 'rgba(0, 0, 0, 0.14)',
              barBg: 'rgba(248, 248, 250, 0.90)',
              barBorder: 'rgba(0, 0, 0, 0.09)'
            }
          : {
              muted: 'rgba(var(--agy-secondary-rgb, 248, 224, 192), 0.80)',
              strong: '#f8f0e8',
              pillBg: 'rgba(var(--agy-accent-rgb, 198, 52, 60), 0.16)',
              pillBorder: 'rgba(var(--agy-accent-bright-rgb, 255, 68, 82), 0.46)',
              track: 'rgba(248, 224, 192, 0.16)',
              barBg: 'rgba(9, 10, 16, 0.84)',
              barBorder: 'rgba(var(--agy-accent-rgb, 198, 52, 60), 0.38)'
            });

      const convIdNow = getConversationIdFromLocation();
      const isIdleHome = !convIdNow && !stats.hasTokens && (stats.turns || 0) === 0 && (stats.steps || 0) === 0;

      const statsHash = [
        stats.turns,
        stats.steps,
        stats.plannerSteps,
        stats.speed,
        stats.contextTokens,
        stats.lastInput,
        stats.lastCache,
        stats.totalOutput,
        stats.grandTotalTokens,
        stats.subagentCount,
        stats.totalWorkTimeSec,
        stats.cacheHit,
        stats.sessionCacheHit,
        stats.percent,
        stats.exactPercent,
        stats.modelLimitLabel,
        stats.apiCost,
        stats.contextInspector && stats.contextInspector.summary ? stats.contextInspector.summary.total : 0,
        stats.hasTokens ? 1 : 0,
        isIdleHome ? 1 : 0,
        isLg ? 'LG' : (light ? 'L' : 'D'),
        modelName
      ].join('|');

      if (!bar || !bar.isConnected || bar.parentElement !== box.parentElement) {
        if (!bar) {
          bar = document.createElement('div');
          bar.id = 'antigravity-token-stats-bar';
          bar.style.cssText = [
            'display: flex',
            'align-items: center',
            'justify-content: space-between',
            'width: 100%',
            'margin-top: 4px',
            'padding: 7px 12px',
            'border-radius: 6px',
            `background: ${palette.barBg}`,
            `border: 1px solid ${palette.barBorder}`,
            'font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
            'font-size: 12px',
            'font-variant-numeric: tabular-nums',
            `color: ${palette.muted}`,
            'user-select: none',
            'box-sizing: border-box',
            'line-height: 1.4',
            'position: relative'
          ].join(';');
        }
        box.insertAdjacentElement('afterend', bar);
      }

      if (isLg && isIdleHome) {
        bar.style.display = 'none';
        const openPop = document.getElementById('antigravity-token-popover');
        if (openPop && openPop.style && openPop.style.display !== 'none') {
          closeTokenPopover(false);
        }
        return;
      }

      bar.style.display = 'flex';
      bar.style.borderRadius = isLg ? '12px' : '6px';
      bar.style.backdropFilter = isLg ? 'blur(var(--agy-lg-glass-blur, 10px)) saturate(185%)' : '';
      bar.style.webkitBackdropFilter = isLg ? 'blur(var(--agy-lg-glass-blur, 10px)) saturate(185%)' : '';
      bar.style.backgroundImage = isLg ? 'linear-gradient(180deg, rgba(255, 255, 255, 0.06) 0%, rgba(255, 255, 255, 0.01) 100%)' : '';
      bar.style.boxShadow = isLg ? '0 8px 24px rgba(0, 0, 0, 0.22), inset 0 1px 0 rgba(255, 255, 255, 0.12)' : '';
      try {
        const stg = findMainStage(box);
        const dockEl = document.getElementById('antigravity-corner-dock');
        if (stg && dockEl && typeof stg.getBoundingClientRect === 'function' && typeof bar.getBoundingClientRect === 'function') {
          const sr = stg.getBoundingClientRect();
          const br = bar.getBoundingClientRect();
          const dockW = Math.max(150, (dockEl.getBoundingClientRect && dockEl.getBoundingClientRect().width) || 150);
          bar.style.marginBottom = (br.width > 0 && br.right > sr.right - dockW - 22) ? '36px' : '0px';
        }
      } catch (_) {}

      if (bar.dataset.statsHash !== statsHash) {
        bar.dataset.statsHash = statsHash;
        bar.style.color = palette.muted;
        bar.style.background = palette.barBg;
        bar.style.borderColor = palette.barBorder;

        const progressColor = getContextProgressColor(stats.percent);
        const percentText = stats.hasTokens && stats.percent === 0 ? '<1%' : `${stats.percent}%`;
        const arcDash = stats.hasTokens ? Math.max(1, Math.min(100, stats.exactPercent || stats.percent)) : 0;

        const leftTitle = escapeAttr(
          `Ходы: ${stats.turns} | Записей в логе: ${stats.steps} (ответов модели: ${stats.plannerSteps}) | Скорость генерации: ${stats.speed} tok/s`
        );
        const midTitle = escapeAttr(
          `Текущий контекст: ${stats.contextTokens} tok (новые: ${stats.lastInput}, кэш: ${stats.lastCache}) | Кэш шага: ${stats.cacheHit}% (за сессию: ${stats.sessionCacheHit}%) | Сгенерировано всего: ${stats.totalOutput}`
        );
        const totalTitle = escapeAttr(
          stats.subagentCount > 0
            ? `Всего прогнано через чат (с субагентами): ${stats.grandTotalTokens} tok | Основной чат: ${stats.chatTotalTokens} | Субагенты (${stats.subagentCount}): ${stats.subagentTotalTokens}`
            : `Всего прогнано через чат: ${stats.grandTotalTokens} tok (включая кэш и генерацию)`
        );
        const subagentSuffix = stats.subagentCount > 0
          ? ` <span style="opacity: 0.75;">(+${stats.subagentCount} sub)</span>`
          : '';
        const pillTitle = escapeAttr(
          `Контекстное окно${modelName ? ` (${modelName})` : ''}: ${stats.contextTokens} tok (${stats.exactPercent}% от лимита ${stats.modelLimitLabel})`
        );
        const workTimeTitle = escapeAttr(
          stats.subagentCount > 0
            ? `Суммарное время работы ИИ (с субагентами): ${stats.totalWorkTime} | Основной чат: ${stats.chatWorkTime} | Субагенты (${stats.subagentCount}): ${stats.subagentWorkTime}`
            : `Время активной работы ИИ в чате: ${stats.totalWorkTime}`
        );
        const costTitle = escapeAttr(
          `Стоимость чата по API (${stats.pricingLabel || modelName || 'Gemini'}): ${stats.apiCost}`
          + ` | Input: ${stats.apiCostInput} · Cache: ${stats.apiCostCache} · Output: ${stats.apiCostOutput}`
          + (stats.subagentCount > 0 ? ` | Чат: ${stats.apiCostChat} · Субагенты: ${stats.apiCostSubagents}` : '')
        );

        const progressArc = stats.hasTokens
          ? `<path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="${progressColor}" stroke-width="4" stroke-dasharray="${arcDash}, 100" stroke-linecap="round" />`
          : '';

        // #antigravity-token-popover lives on document.body (fixed overlay above input box)
        let barContent = bar.querySelector && bar.querySelector('#antigravity-token-bar-content');
        if (!barContent) {
          bar.innerHTML = '';
          barContent = document.createElement('div');
          barContent.id = 'antigravity-token-bar-content';
          barContent.style.cssText = 'display:flex;align-items:center;justify-content:space-between;width:100%;gap:8px;';
          bar.appendChild(barContent);
        }

        const popOpenNow = Boolean(
          document.getElementById('antigravity-token-popover')
          && document.getElementById('antigravity-token-popover').style
          && document.getElementById('antigravity-token-popover').style.display !== 'none'
        );

        const monoValStyle = `color: ${palette.strong}; font-weight: 600; font-family: var(--agy-font-mono, Consolas, monospace);`;
        const metricsLeftHtml = isIdleHome
          ? `<div style="display: flex; align-items: center; gap: 6px; color: ${palette.muted};">
               <span style="width: 6px; height: 6px; border-radius: 2px; background: rgb(var(--agy-accent-bright-rgb, 255, 68, 82)); opacity: 0.85; display: inline-block;"></span>
               <span>Монитор: новый чат</span>
             </div>`
          : `<div style="display: flex; align-items: center; flex-wrap: wrap; gap: 4px 14px;">
            <div style="display: flex; align-items: center; gap: 5px;" title="${leftTitle}">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="opacity: 0.84;">
                <circle cx="12" cy="12" r="10"></circle>
                <polyline points="12 6 12 12 16 14"></polyline>
              </svg>
              <span><strong style="${monoValStyle}">${stats.turns}</strong> turns <strong style="${monoValStyle}">${stats.steps}</strong> steps · <strong style="${monoValStyle}">${stats.speed}</strong> tok/s</span>
            </div>

            <div style="display: flex; align-items: center; gap: 5px;" title="${midTitle}">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="opacity: 0.84;">
                <ellipse cx="12" cy="5" rx="9" ry="3"></ellipse>
                <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"></path>
                <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"></path>
              </svg>
              <span><strong style="${monoValStyle}">${stats.contextTokens}</strong> tok · Cache hit <strong style="${monoValStyle}">${stats.cacheHit}%</strong></span>
            </div>

            <div style="display: flex; align-items: center; gap: 5px;" title="${totalTitle}">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="opacity: 0.84;">
                <polygon points="12 2 2 7 12 12 22 7 12 2"></polygon>
                <polyline points="2 17 12 22 22 17"></polyline>
                <polyline points="2 12 12 17 22 12"></polyline>
              </svg>
              <span><strong style="${monoValStyle}">${stats.grandTotalTokens}</strong> total${subagentSuffix}</span>
            </div>
          </div>`;

        const rightMetricsHtml = isIdleHome
          ? ''
          : `<span aria-hidden="true" style="width: 1px; height: 12px; background: var(--agy-border-subtle, rgba(248, 224, 192, 0.16)); display: inline-block;"></span>
            <div style="display: flex; align-items: center; gap: 3px;" title="${costTitle}">
              <span><strong style="${monoValStyle}">${escapeAttr(formatUniformCost(stats.apiCost))}</strong></span>
            </div>

            <div style="display: flex; align-items: center; gap: 4px;" title="${workTimeTitle}">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="opacity: 0.84;">
                <path d="M5 22h14"></path>
                <path d="M5 2h14"></path>
                <path d="M17 22v-4.172a2 2 0 0 0-.586-1.414L12 12l-4.414 4.414A2 2 0 0 0 7 17.828V22"></path>
                <path d="M7 2v4.172a2 2 0 0 0 .586 1.414L12 12l4.414-4.414A2 2 0 0 0 17 6.172V2"></path>
              </svg>
              <span><strong style="${monoValStyle}">${escapeAttr(stats.totalWorkTime)}</strong></span>
            </div>`;

        barContent.innerHTML = `
          ${metricsLeftHtml}

          <div style="display: flex; align-items: center; gap: 10px; flex-shrink: 0;">
            ${rightMetricsHtml}

            <button id="antigravity-token-pill" type="button" aria-haspopup="dialog" aria-expanded="${popOpenNow ? 'true' : 'false'}" style="
              display: inline-flex;
              align-items: center;
              gap: 6px;
              padding: 3px 9px;
              border-radius: 4px;
              background: ${palette.pillBg};
              border: 1px solid ${palette.pillBorder};
              color: ${palette.strong};
              font: inherit;
              font-family: var(--agy-font-mono, Consolas, monospace);
              user-select: none;
              cursor: pointer;
              transition: background 0.15s ease, border-color 0.15s ease;
            " aria-label="${pillTitle}" title="${pillTitle} (ЛКМ: подробная статистика)">
              <svg width="13" height="13" viewBox="0 0 36 36" aria-hidden="true">
                <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="${palette.track}" stroke-width="4" />
                ${progressArc}
              </svg>
              <span style="color: ${palette.strong}; font-weight: 600;">${escapeAttr(percentText)}</span>
            </button>
          </div>
        `;

        const pillEl = bar.querySelector && bar.querySelector('#antigravity-token-pill');
        if (pillEl) {
          pillEl.onclick = (e) => {
            if (e && e.stopPropagation) e.stopPropagation();
            toggleTokenPopover(bar, lastStatsData, getActiveModelName(box));
          };
        }
      }

      const openPopover = document.getElementById('antigravity-token-popover');
      if (openPopover && openPopover.style && openPopover.style.display !== 'none') {
        const overlayHost = document.body || document.documentElement;
        if (overlayHost && openPopover.parentElement !== overlayHost) {
          overlayHost.appendChild(openPopover);
        }
        positionTokenPopover(bar, openPopover);
        renderTokenPopover(openPopover, stats, modelName);
      }

      const openSwarm = document.getElementById('antigravity-swarm-modal');
      if (openSwarm && openSwarm.style && openSwarm.style.display !== 'none') {
        renderSwarmModal(openSwarm, stats, modelName);
      }

      syncAgentStateOnUi(box, stats);
      updateSwarmCornerButton(stats, modelName);
      if (milkBackdropNodes.length > 0) {
        for (const mb of milkBackdropNodes) {
          if (mb && mb.isConnected) constrainTablesInDialogBox(mb);
        }
      }
      if (wallpaperFiles.length > 0) {
        const wpLayerNow = document.getElementById('antigravity-wallpaper-layer');
        const wantBodyHost = isLiquidGlassTheme();
        const wpDisconnected = !wpLayerNow
          || !wpLayerNow.isConnected
          || wpLayerNow.style.display === 'none'
          || (wantBodyHost && wpLayerNow.parentElement !== document.body);
        if (wpDisconnected) {
          ensureHomeWallpaper();
        } else if (wantBodyHost) {
          const curStg = findMainStage(box);
          let needsLgHeal = Boolean(curStg && curStg.classList && !curStg.classList.contains('agy-lg-transparent-shell'));
          if (!needsLgHeal) {
            for (const n of lgTransparentAncestors) {
              if (n && n.isConnected && n.classList && !n.classList.contains('agy-lg-transparent-shell')) {
                needsLgHeal = true;
                break;
              }
            }
          }
          if (needsLgHeal && curStg) {
            syncLgTransparentAncestors(curStg, milkSidebarEl, milkHeaderEls);
          }
          syncBrowserHoleCutout();
        }
      }
    } finally {
      isMountingBar = false;
      if (pendingEnsureTokenBar) {
        pendingEnsureTokenBar = false;
        setTimeout(() => { ensureTokenBar(); }, 0);
      }
    }
  }

  function copyTextToClipboard(text) {
    if (!text) return false;
    try {
      if (navigator && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        navigator.clipboard.writeText(String(text)).catch(() => {});
        return true;
      }
    } catch (_) {}
    try {
      const ta = document.createElement('textarea');
      ta.value = String(text);
      ta.style.cssText = 'position:fixed;top:-9999px;left:-9999px;opacity:0;';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      return true;
    } catch (_) {
      return false;
    }
  }

  function formatUniformCost(raw) {
    if (raw === null || raw === undefined || raw === '') return '$0.00';
    const str = String(raw).trim();
    const m = str.match(/^\$?\s*([0-9]+(?:\.[0-9]+)?)$/);
    if (!m) return str;
    const num = Number(m[1]);
    if (!Number.isFinite(num) || num <= 0) return '$0.00';
    if (num < 0.01) return `$${num.toFixed(3)}`;
    return `$${num.toFixed(2)}`;
  }

  function buildSpeedSparklineSvg(speeds) {
    const arr = Array.isArray(speeds) ? speeds.filter((n) => typeof n === 'number' && n > 0) : [];
    const w = 248;
    const h = 38;
    if (arr.length === 0) {
      return `<div style="height:${h}px;display:flex;align-items:center;justify-content:center;color:var(--agy-text-muted, rgba(248, 224, 192, 0.78));font-size:12px;border:1px dashed var(--agy-border-hairline, rgba(248,224,192,0.12));border-radius:4px;">Ожидание замеров скорости...</div>`;
    }
    const sorted = [...arr].sort((a, b) => a - b);
    const medianV = sorted[Math.floor(sorted.length / 2)] || sorted[0];
    const maxV = Math.max(...arr, 10);
    const minV = Math.min(...arr);
    // Compress extreme outliers (e.g. single 896 tok/s spike flattening normal ~68 tok/s history)
    const useSqrtScale = arr.length >= 3 && maxV > medianV * 2.5;
    const mapV = (v) => (useSqrtScale ? Math.sqrt(Math.max(0, v)) : v);
    const mappedMin = mapV(minV * 0.6);
    const mappedMax = mapV(maxV);
    const span = Math.max(useSqrtScale ? 1 : 10, mappedMax - mappedMin);
    const padX = 6;
    const padY = 5;
    const innerW = w - padX * 2;
    const innerH = h - padY * 2;

    let peakIdx = 0;
    for (let i = 1; i < arr.length; i++) {
      if (arr[i] > arr[peakIdx]) peakIdx = i;
    }

    const pts = arr.map((v, i) => {
      const x = arr.length === 1 ? w / 2 : padX + (i / (arr.length - 1)) * innerW;
      const norm = Math.max(0, Math.min(1, (mapV(v) - mappedMin) / span));
      const y = padY + innerH - norm * innerH;
      return { x: Number(x.toFixed(1)), y: Number(y.toFixed(1)), v };
    });

    const polyPoints = pts.map((p) => `${p.x},${p.y}`).join(' ');
    const areaPoints = arr.length > 1
      ? `${pts[0].x},${h - 2} ${polyPoints} ${pts[pts.length - 1].x},${h - 2}`
      : `${padX},${h - 2} ${padX},${pts[0].y} ${w - padX},${pts[0].y} ${w - padX},${h - 2}`;

    const lastIdx = pts.length - 1;
    const lastPt = pts[lastIdx];
    const peakPt = pts[peakIdx];
    const peakDot = (arr.length > 1 && peakIdx !== lastIdx)
      ? `<circle cx="${peakPt.x}" cy="${peakPt.y}" r="2.2" fill="rgb(var(--agy-accent-bright-rgb, 255, 68, 82))" />`
      : '';
    const lastDot = `<circle cx="${lastPt.x}" cy="${lastPt.y}" r="2.7" fill="rgb(var(--agy-secondary-rgb, 248, 224, 192))" />`;

    return `
      <svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="display:block;width:100%;height:${h}px;border-radius:4px;background:rgba(0,0,0,0.28);border:1px solid var(--agy-border-hairline, rgba(248,224,192,0.10));">
        <polygon points="${areaPoints}" fill="rgba(var(--agy-secondary-rgb, 248, 224, 192), 0.11)" />
        ${arr.length > 1 ? `<polyline points="${polyPoints}" fill="none" stroke="rgba(var(--agy-secondary-rgb, 248, 224, 192), 0.86)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />` : `<line x1="${padX}" y1="${pts[0].y}" x2="${w - padX}" y2="${pts[0].y}" stroke="rgba(var(--agy-secondary-rgb, 248, 224, 192), 0.86)" stroke-width="1.6" stroke-dasharray="3,3" />`}
        ${peakDot}
        ${lastDot}
      </svg>
    `;
  }

  function closeTokenPopover(restoreFocus) {
    const pop = document.getElementById('antigravity-token-popover');
    if (pop && pop.style) {
      pop.style.display = 'none';
    }
    const pill = document.getElementById('antigravity-token-pill');
    if (pill) {
      pill.setAttribute('aria-expanded', 'false');
    }
    const prev = popoverPrevFocusEl;
    popoverPrevFocusEl = null;
    if (restoreFocus) {
      const target = (prev && prev.isConnected && typeof prev.focus === 'function') ? prev : pill;
      if (target && typeof target.focus === 'function') {
        try { target.focus(); } catch (_) {}
      }
    }
  }

  function wrapSvgTextLines(text, maxChars = 35, maxLines = 2) {
    const clean = String(text || '').replace(/\s+/g, ' ').trim();
    if (!clean) return [''];
    const rawWords = clean.split(' ');
    // Expand overly long unbroken tokens (e.g. C:\Users\...\file.png) into chunked segments
    const tokens = [];
    for (const rw of rawWords) {
      let rem = rw;
      while (rem.length > maxChars) {
        let cut = maxChars;
        for (let j = maxChars; j >= Math.floor(maxChars * 0.45); j--) {
          const ch = rem[j - 1];
          if (ch === '\\' || ch === '/' || ch === '-' || ch === '_' || ch === '.') {
            cut = j;
            break;
          }
        }
        tokens.push({ text: rem.slice(0, cut), joinSpace: tokens.length > 0 && rem === rw });
        rem = rem.slice(cut);
      }
      if (rem) {
        tokens.push({ text: rem, joinSpace: tokens.length > 0 && rem === rw });
      }
    }

    const lines = [];
    let cur = '';
    const pushEllipsis = () => {
      const idx = lines.length - 1;
      if (idx < 0) return;
      const prev = lines[idx];
      lines[idx] = prev.length >= maxChars ? `${prev.slice(0, maxChars - 1)}…` : `${prev}…`;
    };

    for (let i = 0; i < tokens.length; i++) {
      const tk = tokens[i];
      const sep = cur && tk.joinSpace ? ' ' : '';
      if (!cur) {
        cur = tk.text;
      } else if ((cur.length + sep.length + tk.text.length) <= maxChars) {
        cur = `${cur}${sep}${tk.text}`;
      } else {
        lines.push(cur);
        if (lines.length >= maxLines) {
          pushEllipsis();
          return lines;
        }
        cur = tk.text;
      }
    }
    if (cur) {
      if (lines.length >= maxLines) {
        pushEllipsis();
      } else if (cur.length > maxChars) {
        lines.push(`${cur.slice(0, maxChars - 1)}…`);
      } else {
        lines.push(cur);
      }
    }
    return lines.slice(0, maxLines);
  }

  function cleanRoleLabel(raw) {
    let s = String(raw == null ? '' : raw).trim();
    while ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'"))) {
      s = s.slice(1, -1).trim();
    }
    return s;
  }

  function computeSwarmLayout(s, convId, selId) {
    const subagents = Array.isArray(s.subagents) ? s.subagents : [];
    const rootNode = s.swarmRoot || {
      id: convId || 'root',
      role: 'Main Chat',
      steps: s.steps || 0,
      turns: s.turns || 0,
      tokens: s.chatTotalTokens || '0',
      rawTokens: 0,
      cost: s.apiCostChat || '$0.00',
      workTime: s.chatWorkTime || '0s',
      lastTool: '',
      isActive: agentVisualState === 'thinking'
    };

    if (subagents.length === 0) {
      return { empty: true, rootEntry: rootNode, activeCount: 0, maxDepth: 0, svgW: 400, svgH: 200, svgInner: '', sel: rootNode };
    }

    const nodeMap = new Map();
    const childrenMap = new Map();
    const rootEntry = { ...rootNode, role: cleanRoleLabel(rootNode.role || 'Main Chat'), parentId: null, depth: 0 };
    nodeMap.set(rootEntry.id, rootEntry);
    childrenMap.set(rootEntry.id, []);

    for (const rawSub of subagents) {
      const cleanRole = cleanRoleLabel(rawSub.role || 'Subagent');
      const item = {
        ...rawSub,
        role: cleanRole,
        parentId: rawSub.parentId || rootEntry.id,
        depth: Math.max(1, rawSub.depth || 1)
      };
      nodeMap.set(item.id, item);
      if (!childrenMap.has(item.id)) childrenMap.set(item.id, []);
    }

    for (const n of nodeMap.values()) {
      if (n.id === rootEntry.id) continue;
      const pId = nodeMap.has(n.parentId) ? n.parentId : rootEntry.id;
      n.parentId = pId;
      childrenMap.get(pId).push(n);
    }

    const nodeW = 308;
    const nodeH = 82;
    const colGap = 46;
    const rowGap = 12;
    const padX = 24;
    const padY = 20;
    const unitH = nodeH + rowGap;

    const subtreeH = new Map();
    let maxDepth = 0;

    function measureTree(node, depth) {
      node.depth = depth;
      if (depth > maxDepth) maxDepth = depth;
      const kids = childrenMap.get(node.id) || [];
      if (kids.length === 0) {
        subtreeH.set(node.id, unitH);
        return unitH;
      }
      let sum = 0;
      for (const k of kids) {
        sum += measureTree(k, depth + 1);
      }
      const h = Math.max(unitH, sum);
      subtreeH.set(node.id, h);
      return h;
    }

    const totalTreeH = measureTree(rootEntry, 0);
    const posMap = new Map();

    function layoutTree(node, topY) {
      const h = subtreeH.get(node.id) || unitH;
      const x = padX + node.depth * (nodeW + colGap);
      const y = topY + (h - nodeH) / 2;
      posMap.set(node.id, { x: Number(x.toFixed(1)), y: Number(y.toFixed(1)), node });
      const kids = childrenMap.get(node.id) || [];
      let curY = topY;
      for (const k of kids) {
        const kh = subtreeH.get(k.id) || unitH;
        layoutTree(k, curY);
        curY += kh;
      }
    }

    layoutTree(rootEntry, padY);

    const svgW = Math.max(520, padX * 2 + (maxDepth + 1) * nodeW + maxDepth * colGap);
    const svgH = Math.max(240, Math.round(totalTreeH + padY * 2 + 16));

    const activeSelId = (selId && posMap.has(selId))
      ? selId
      : ((subagents.find((x) => x.isActive) || subagents[0] || rootEntry).id);

    const isLg = isLiquidGlassTheme();

    let edgesSvg = '';
    for (const item of posMap.values()) {
      const n = item.node;
      if (!n.parentId || !posMap.has(n.parentId)) continue;
      const pPos = posMap.get(n.parentId);
      const x1 = pPos.x + nodeW;
      const y1 = Number((pPos.y + nodeH / 2).toFixed(1));
      const x2 = item.x;
      const y2 = Number((item.y + nodeH / 2).toFixed(1));
      const cx = Number(((x1 + x2) / 2).toFixed(1));
      const pathD = `M ${x1} ${y1} C ${cx} ${y1}, ${cx} ${y2}, ${x2} ${y2}`;
      const isLive = Boolean(n.isActive);
      const isSelEdge = n.id === activeSelId || n.parentId === activeSelId;
      const strokeCol = isLg
        ? (isLive ? '#7dd3fc' : (isSelEdge ? 'rgba(186, 230, 253, 0.82)' : 'rgba(224, 242, 254, 0.30)'))
        : (isLive
          ? 'rgba(var(--agy-accent-bright-rgb, 255, 68, 82), 0.95)'
          : (isSelEdge ? 'rgba(var(--agy-secondary-rgb, 248, 224, 192), 0.65)' : 'rgba(var(--agy-secondary-rgb, 248, 224, 192), 0.28)'));
      edgesSvg += `<path d="${pathD}" fill="none" stroke="${strokeCol}" stroke-width="${isLive || isSelEdge ? 2.1 : 1.4}" ${isLive ? 'class="agy-swarm-edge-active"' : ''} />`;
    }

    let defsSvg = '';
    if (isLg) {
      defsSvg += `
        <linearGradient id="agy-lg-sn-sel" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#7dd3fc" stop-opacity="0.34"/>
          <stop offset="48%" stop-color="#38bdf8" stop-opacity="0.20"/>
          <stop offset="100%" stop-color="#0f253c" stop-opacity="0.38"/>
        </linearGradient>
        <linearGradient id="agy-lg-sn-root" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#ffffff" stop-opacity="0.18"/>
          <stop offset="52%" stop-color="#7dd3fc" stop-opacity="0.10"/>
          <stop offset="100%" stop-color="#102236" stop-opacity="0.28"/>
        </linearGradient>
        <linearGradient id="agy-lg-sn-idle" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#ffffff" stop-opacity="0.14"/>
          <stop offset="55%" stop-color="#bae6fd" stop-opacity="0.06"/>
          <stop offset="100%" stop-color="#0f1d2e" stop-opacity="0.24"/>
        </linearGradient>
      `;
    }
    let nodesSvg = '';
    const activeCount = subagents.filter((x) => x.isActive).length;
    let nodeClipIdx = 0;
    for (const item of posMap.values()) {
      const n = item.node;
      const isRoot = n.depth === 0;
      const isSelected = n.id === activeSelId;
      const isLive = Boolean(n.isActive);
      const clipId = `agy-sn-clip-${nodeClipIdx++}`;
      const titleClipId = `${clipId}-t`;

      const bgCol = isLg
        ? (isSelected ? 'url(#agy-lg-sn-sel)' : (isRoot ? 'url(#agy-lg-sn-root)' : 'url(#agy-lg-sn-idle)'))
        : (isSelected
          ? 'rgba(var(--agy-accent-rgb, 198, 52, 60), 0.30)'
          : (isRoot ? 'rgba(var(--agy-accent-rgb, 198, 52, 60), 0.14)' : 'rgba(14, 15, 24, 0.96)'));
      const borderCol = isLg
        ? (isSelected
          ? 'rgba(186, 230, 253, 0.88)'
          : (isLive
            ? '#7dd3fc'
            : (isRoot ? 'rgba(186, 230, 253, 0.42)' : 'rgba(255, 255, 255, 0.24)')))
        : (isSelected
          ? 'rgb(var(--agy-secondary-rgb, 248, 224, 192))'
          : (isLive
            ? 'rgb(var(--agy-accent-bright-rgb, 255, 68, 82))'
            : (isRoot ? 'rgba(var(--agy-accent-rgb, 198, 52, 60), 0.62)' : 'rgba(var(--agy-accent-rgb, 198, 52, 60), 0.42)')));

      const rawLabel = isRoot ? 'Main Chat' : cleanSwarmDisplayText(n.role || 'Subagent') || 'Subagent';
      const shortLabel = rawLabel.length > 30 ? `${rawLabel.slice(0, 29)}…` : rawLabel;
      const tagText = isLive ? 'LIVE' : (isRoot ? 'ROOT' : `S${n.depth}`);
      const cleanTask = cleanSwarmDisplayText(n.task || '');
      const cleanType = cleanSwarmDisplayText(n.agentType || '');
      const cleanTarget = cleanSwarmDisplayText(n.lastTarget || '');
      const rawTask = (cleanTask || cleanTarget || n.lastTool || (isRoot ? 'Основной чат' : 'Субагент')).replace(/\s+/g, ' ').trim();
      const taskLines = wrapSvgTextLines(rawTask, 40, 2);
      const taskLine1 = taskLines[0] || '';
      const taskLine2 = taskLines[1] || '';
      const toolLabel = (n.lastTool && n.lastTool !== 'Ответ модели') ? n.lastTool : '';
      const actionHint = toolLabel ? ` · ${toolLabel}` : '';
      const rawMeta = `${n.tokens || '0'} tok · ${formatUniformCost(n.cost || '$0')} · ${n.workTime || '0s'}${actionHint}`;
      const metaLine = rawMeta.length > 46 ? `${rawMeta.slice(0, 45)}…` : rawMeta;
      const fullTooltip = [
        rawLabel + (cleanType ? ` [${cleanType}]` : ''),
        cleanTask ? `Задача: ${cleanTask}` : '',
        n.modelLabel ? `Модель: ${cleanSwarmDisplayText(n.modelLabel)}` : '',
        n.lastTool ? `Действие: ${n.lastTool}${cleanTarget ? ` (${cleanTarget})` : ''}` : ''
      ].filter(Boolean).join('\n');
      const nodeAriaLabel = `${rawLabel} (${tagText}). ${rawTask}. ${metaLine}`;

      const tagReserve = isLive ? 54 : (isRoot ? 48 : 34);
      const nodeRx = isLg ? 14 : 5;
      const tagColor = isLg
        ? (isLive ? '#7dd3fc' : 'rgba(186, 230, 253, 0.86)')
        : (isLive ? 'rgb(var(--agy-accent-bright-rgb, 255, 68, 82))' : 'rgba(var(--agy-secondary-rgb, 248, 224, 192), 0.80)');
      const line1Col = isLg ? 'rgba(232, 244, 255, 0.88)' : 'rgba(248,224,192,0.92)';
      const line2Col = isLg ? 'rgba(214, 234, 252, 0.78)' : 'rgba(248,224,192,0.82)';
      const metaCol = isLg ? 'rgba(186, 224, 252, 0.82)' : 'rgba(248,240,232,0.78)';
      const liveDotCol = isLg ? '#7dd3fc' : 'rgb(var(--agy-accent-bright-rgb, 255, 68, 82))';
      const glassHighlight = isLg
        ? `<line x1="${item.x + 12}" y1="${item.y + 1.2}" x2="${item.x + nodeW - 12}" y2="${item.y + 1.2}" stroke="rgba(255,255,255,${isSelected ? '0.45' : '0.26'})" stroke-width="1" stroke-linecap="round" style="pointer-events:none;" />`
        : '';
      defsSvg += `
        <clipPath id="${clipId}"><rect x="${item.x + 8}" y="${item.y + 4}" width="${nodeW - 16}" height="${nodeH - 8}" rx="${isLg ? 8 : 3}" /></clipPath>
        <clipPath id="${titleClipId}"><rect x="${item.x + 8}" y="${item.y + 4}" width="${nodeW - 16 - tagReserve}" height="22" /></clipPath>
      `;

      nodesSvg += `
        <g class="agy-swarm-node-g" data-swarm-node="${escapeAttr(n.id)}" tabindex="0" role="button" aria-pressed="${isSelected ? 'true' : 'false'}" aria-label="${escapeAttr(nodeAriaLabel)}" style="cursor:pointer;${isLg && isSelected ? 'filter:drop-shadow(0 6px 18px rgba(56,189,248,0.22));' : ''}">
          <title>${escapeAttr(fullTooltip)}</title>
          <rect x="${item.x}" y="${item.y}" width="${nodeW}" height="${nodeH}" rx="${nodeRx}" fill="${bgCol}" stroke="${borderCol}" stroke-width="${isSelected ? 1.65 : 1.05}" />
          ${glassHighlight}
          <text x="${item.x + 14}" y="${item.y + 20}" clip-path="url(#${titleClipId})" fill="#f8fbff" font-size="12.5" font-weight="${isSelected || isRoot ? '700' : '600'}" style="pointer-events:none;">${escapeAttr(shortLabel)}</text>
          <text x="${item.x + nodeW - (isLive ? 22 : 12)}" y="${item.y + 19}" text-anchor="end" fill="${tagColor}" font-size="11.5" font-weight="600" font-family="var(--agy-font-mono, Consolas, monospace)" style="pointer-events:none;">${escapeAttr(tagText)}</text>
          ${isLive ? `<circle cx="${item.x + nodeW - 12}" cy="${item.y + 15}" r="3.2" fill="${liveDotCol}" class="agy-swarm-node-pulse" />` : ''}
          <g clip-path="url(#${clipId})">
            <text x="${item.x + 14}" y="${item.y + 38}" fill="${line1Col}" font-size="12" style="pointer-events:none;">${escapeAttr(taskLine1)}</text>
            ${taskLine2 ? `<text x="${item.x + 14}" y="${item.y + 53}" fill="${line2Col}" font-size="12" style="pointer-events:none;">${escapeAttr(taskLine2)}</text>` : ''}
            <text x="${item.x + 14}" y="${item.y + 71}" fill="${metaCol}" font-size="11.5" font-family="var(--agy-font-mono, Consolas, monospace)" style="pointer-events:none;">${escapeAttr(metaLine)}</text>
          </g>
        </g>
      `;
    }

    const selItem = posMap.get(activeSelId);
    const sel = selItem ? selItem.node : rootEntry;
    return {
      empty: false,
      rootEntry,
      activeCount,
      maxDepth,
      svgW,
      svgH,
      svgInner: `<defs>${defsSvg}</defs>${edgesSvg}${nodesSvg}`,
      sel
    };
  }

  function closeSwarmModal() {
    const modal = document.getElementById('antigravity-swarm-modal');
    if (modal && modal.style) {
      modal.style.display = 'none';
    }
    const prev = swarmPrevFocusEl;
    swarmPrevFocusEl = null;
    if (prev && prev.isConnected && typeof prev.focus === 'function') {
      try { prev.focus(); } catch (_) {}
    }
  }

  function cleanSwarmDisplayText(raw) {
    if (!raw) return '';
    return String(raw)
      .replace(/\\r\\n|\\n|\\r/g, ' ')
      .replace(/\\"/g, '"')
      .replace(/\\\\/g, '\\')
      .replace(/^["'\s]+|["'\s]+$/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function applySwarmCanvasTransform(modal) {
    if (!modal) return;
    const stageEl = modal.querySelector && modal.querySelector('#agy-swarm-stage');
    if (stageEl && stageEl.style) {
      stageEl.style.left = `${Math.round(swarmPanX)}px`;
      stageEl.style.top = `${Math.round(swarmPanY)}px`;
      stageEl.style.transform = 'none';
    }
    const svgEl = modal.querySelector && modal.querySelector('#agy-swarm-svg');
    if (svgEl) {
      const baseW = Number(svgEl.getAttribute && svgEl.getAttribute('data-base-w')) || 480;
      const baseH = Number(svgEl.getAttribute && svgEl.getAttribute('data-base-h')) || 240;
      const drawW = Math.max(1, Math.round(baseW * swarmZoom));
      const drawH = Math.max(1, Math.round(baseH * swarmZoom));
      if (typeof svgEl.setAttribute === 'function') {
        svgEl.setAttribute('width', String(drawW));
        svgEl.setAttribute('height', String(drawH));
      }
      if (svgEl.style) {
        svgEl.style.width = `${drawW}px`;
        svgEl.style.height = `${drawH}px`;
      }
    }
    const zoomLbl = modal.querySelector && modal.querySelector('#agy-swarm-zoom-lbl');
    if (zoomLbl) {
      zoomLbl.textContent = `${Math.round(swarmZoom * 100)}%`;
    }
  }

  function fitSwarmCanvasToViewport(modal, svgW, svgH, minScale = 0.30) {
    if (!modal) return;
    const vp = modal.querySelector && modal.querySelector('#agy-swarm-viewport');
    const vpW = (vp && vp.clientWidth) ? vp.clientWidth : 820;
    const vpH = (vp && vp.clientHeight) ? vp.clientHeight : 440;
    // Reserve bottom 38px so the graph always sits cleanly above #agy-swarm-hint-pill
    const hintReserve = 38;
    const usableH = Math.max(120, vpH - hintReserve);
    const scaleX = (vpW - 28) / Math.max(1, svgW);
    const scaleY = (usableH - 20) / Math.max(1, svgH);
    const fit = Math.max(minScale, Math.min(1.12, Math.min(scaleX, scaleY)));
    swarmZoom = Number(fit.toFixed(3));
    const drawW = svgW * swarmZoom;
    const drawH = svgH * swarmZoom;
    swarmPanX = drawW <= vpW - 24 ? Math.round((vpW - drawW) / 2) : 14;
    swarmPanY = drawH <= usableH - 16 ? Math.round((usableH - drawH) / 2) : 12;
    applySwarmCanvasTransform(modal);
  }

  function renderSwarmModal(modal, stats, modelName) {
    if (!modal) return;
    const s = stats || DEFAULT_ZERO_STATS;
    const convId = getConversationIdFromLocation() || '';
    const subagents = Array.isArray(s.subagents) ? s.subagents : [];
    const layout = computeSwarmLayout(s, convId, selectedSwarmNodeId);

    const rootInfo = layout.rootEntry || {};
    const isLg = isLiquidGlassTheme();
    const renderKey = [
      isLg ? 'LG' : 'MK',
      convId,
      modelName,
      selectedSwarmNodeId || '',
      s.grandTotalTokens,
      s.apiCost,
      s.subagentCount,
      rootInfo.isActive ? 1 : 0,
      rootInfo.steps || 0,
      rootInfo.tokens || '',
      rootInfo.lastTool || '',
      subagents.map((x) => `${x.id}:${x.steps}:${x.tokens || ''}:${x.cost || ''}:${x.workTime || ''}:${x.isActive ? 1 : 0}:${x.lastTool || ''}:${x.lastTarget || ''}:${(x.task || '').length}`).join(',')
    ].join('|');

    if (modal.dataset && modal.dataset.renderKey === renderKey) {
      return;
    }
    // Do not rebuild the DOM while the user is dragging the graph (would abort the drag)
    if (swarmIsDragging && modal.dataset && modal.dataset.renderKey) {
      return;
    }
    if (modal.dataset) modal.dataset.renderKey = renderKey;

    const prevSwarmFocus = captureFocusDescriptor(modal);
    const prevTaskBox = modal.querySelector && modal.querySelector('#agy-swarm-task-box');
    const prevTaskScrollTop = prevTaskBox ? prevTaskBox.scrollTop : 0;
    const prevSelNodeId = modal.dataset ? (modal.dataset.selNodeId || '') : '';

    const sel = layout.sel || {};
    const swarmCopyKey = sel.id ? `swarm:${sel.id}` : '';
    const swarmCopied = isCopyFeedbackActive(swarmCopyKey);
    const statusBadge = sel.isActive
      ? '<span class="agy-wp-menu-pill is-on">ACTIVE</span>'
      : '<span class="agy-wp-menu-pill is-off">DONE</span>';
    const shortSelId = sel.id && sel.id.length > 14 ? `${sel.id.slice(0, 10)}…` : (sel.id || '');
    const cleanSelRole = cleanSwarmDisplayText(sel.role || 'Node') || 'Node';
    const cleanSelType = cleanSwarmDisplayText(sel.agentType || '');
    const cleanSelModel = cleanSwarmDisplayText(sel.modelLabel || '');
    const cleanSelTask = cleanSwarmDisplayText(sel.task || '');
    const cleanSelTarget = cleanSwarmDisplayText(sel.lastTarget || '');
    const typeAndModel = [cleanSelType, cleanSelModel].filter(Boolean).join(' · ');
    const actionCombined = sel.lastTool
      ? (cleanSelTarget ? `${sel.lastTool} (${cleanSelTarget})` : sel.lastTool)
      : '—';
    const filesMeta = sel.filesCount > 0 ? ` · Файлов: <strong style="color:var(--agy-text-primary, #ffffff);">${sel.filesCount}</strong>` : '';
    const taskBlockHtml = cleanSelTask
      ? `<div id="agy-swarm-task-box" style="margin:6px 0 7px;padding:6px 9px;border-radius:4px;background:rgba(0,0,0,0.28);font-size:12px;line-height:1.45;color:var(--agy-text-primary, rgba(248,240,232,0.94));max-height:62px;overflow-y:auto;">
           <span style="color:var(--agy-text-muted, rgba(248,224,192,0.82));font-weight:600;margin-right:5px;">Задача:</span>${escapeAttr(cleanSelTask)}
         </div>`
      : '';

    const bodyHtml = layout.empty
      ? `<div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;color:var(--agy-text-muted, rgba(248,224,192,0.82));font-size:13px;gap:8px;">
           <div style="opacity:0.86;color:rgb(var(--agy-accent-bright-rgb, 255, 68, 82));">${agyIcon('network', 28)}</div>
           <div style="color:var(--agy-text-primary, #f8f0e8);font-weight:600;">В этом чате субагенты ещё не запускались</div>
           <div style="font-size:12px;">Как только агент вызовет субагентов, здесь появится интерактивное дерево роя</div>
         </div>`
      : `
          <div id="agy-swarm-viewport" style="position:relative;flex:1;overflow:hidden;border-radius:6px;background:rgba(5,6,11,0.82);border:1px solid rgba(var(--agy-accent-rgb, 198, 52, 60), 0.26);cursor:grab;touch-action:none;">
            <div id="agy-swarm-stage" style="position:absolute;top:0;left:0;">
              <svg id="agy-swarm-svg" data-base-w="${layout.svgW}" data-base-h="${layout.svgH}" width="${Math.max(1, Math.round(layout.svgW * swarmZoom))}" height="${Math.max(1, Math.round(layout.svgH * swarmZoom))}" viewBox="0 0 ${layout.svgW} ${layout.svgH}" shape-rendering="geometricPrecision" text-rendering="geometricPrecision" style="display:block;">
                ${layout.svgInner}
              </svg>
            </div>
            <div id="agy-swarm-hint-pill" style="position:absolute;bottom:8px;right:10px;padding:3px 9px;border-radius:4px;background:rgba(5,6,11,0.88);border:1px solid rgba(var(--agy-accent-rgb, 198, 52, 60), 0.28);font-size:12px;color:var(--agy-text-muted, rgba(248,224,192,0.82));pointer-events:none;">
              Перетаскивайте фон · Колёсико: масштаб · Клик / Enter: детали · Стрелки: узлы
            </div>
          </div>

          <div id="agy-swarm-detail-card" style="margin-top:10px;padding:10px 12px;border-radius:6px;background:rgba(var(--agy-accent-rgb, 198, 52, 60), 0.09);border:1px solid rgba(var(--agy-accent-rgb, 198, 52, 60), 0.38);">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;">
              <div style="display:flex;align-items:center;gap:8px;min-width:0;">
                <span style="font-weight:700;color:var(--agy-text-primary, #f8f0e8);font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escapeAttr(cleanSelRole)}</span>
                <span class="agy-mono" style="font-size:12px;color:var(--agy-text-muted, rgba(248,224,192,0.82));">${sel.depth ? `S${sel.depth}` : 'Корень'}</span>
                ${typeAndModel ? `<span style="font-size:12px;padding:1px 6px;border-radius:4px;background:var(--agy-surface-subtle, rgba(248,224,192,0.06));color:var(--agy-text-secondary, rgba(248,240,232,0.88));white-space:nowrap;">${escapeAttr(typeAndModel)}</span>` : ''}
              </div>
              <div style="display:flex;align-items:center;gap:6px;flex-shrink:0;">
                ${statusBadge}
                ${sel.id ? `<button type="button" id="agy-swarm-copy-id" data-copy-id="${escapeAttr(sel.id)}" class="agy-wp-menu-chip agy-mono" style="padding:3px 8px;font-size:12px;" title="Скопировать ID: ${escapeAttr(sel.id)}">${swarmCopied ? `${agyIcon('check', 12)}<span>Скопировано</span>` : `<span>${escapeAttr(shortSelId)}</span>${agyIcon('copy', 12)}`}</button>` : ''}
              </div>
            </div>
            ${taskBlockHtml}
            <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;font-size:12px;color:var(--agy-text-secondary, rgba(248,240,232,0.88));margin-top:${cleanSelTask ? '0' : '5px'};">
              <span>Токены: <strong class="agy-mono" style="color:var(--agy-text-primary, #ffffff);">${escapeAttr(sel.tokens || '0')}</strong> · API: <strong class="agy-mono" style="color:var(--agy-text-primary, #ffffff);">${escapeAttr(formatUniformCost(sel.cost))}</strong> · Шаги: <strong class="agy-mono" style="color:var(--agy-text-primary, #ffffff);">${sel.steps || 0}</strong> · Время: <strong class="agy-mono" style="color:var(--agy-text-primary, #ffffff);">${escapeAttr(sel.workTime || '0s')}</strong>${filesMeta}</span>
              <span style="color:var(--agy-text-muted, rgba(248,224,192,0.84));overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:46%;">Действие: <strong style="color:var(--agy-text-primary, #f8f0e8);">${escapeAttr(actionCombined)}</strong></span>
            </div>
          </div>
        `;

    modal.innerHTML = `
      <div id="antigravity-swarm-card" style="
        width: min(1040px, 92vw);
        height: min(720px, 82vh);
        display: flex;
        flex-direction: column;
        padding: 14px 16px;
        border-radius: 6px;
        background: var(--agy-surface-panel, rgba(11, 12, 19, 0.97));
        backdrop-filter: blur(10px);
        -webkit-backdrop-filter: blur(10px);
        border: 1px solid rgba(var(--agy-accent-rgb, 198, 52, 60), 0.50);
        box-shadow: 0 24px 60px rgba(0, 0, 0, 0.84);
        color: var(--agy-text-primary, #f8f0e8);
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        font-variant-numeric: tabular-nums;
        box-sizing: border-box;
      ">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px;flex-shrink:0;">
          <div style="display:flex;flex-direction:column;gap:0;min-width:0;">
            <span id="agy-swarm-title" style="font-weight:700;color:var(--agy-text-primary, #f8f0e8);font-size:14px;">Карта роя субагентов</span>
            <span class="agy-mono" style="font-size:12px;color:var(--agy-text-muted, rgba(248,224,192,0.82));">
              Узлов: ${subagents.length + 1} (1 + ${subagents.length}) · Глубина: ${layout.maxDepth} · Активно: ${layout.activeCount} · Всего: ${escapeAttr(s.grandTotalTokens || '0')} tok (${escapeAttr(formatUniformCost(s.apiCost))})
            </span>
          </div>
          <div style="display:flex;align-items:center;gap:5px;flex-shrink:0;">
            ${layout.empty ? '' : `
              <button type="button" id="agy-swarm-zoom-out" class="agy-wp-menu-chip agy-mono" title="Уменьшить" aria-label="Уменьшить масштаб">−</button>
              <button type="button" id="agy-swarm-zoom-fit" class="agy-wp-menu-chip" title="Вписать весь граф в окно"><span id="agy-swarm-zoom-lbl" class="agy-mono">${Math.round(swarmZoom * 100)}%</span> · Вписать</button>
              <button type="button" id="agy-swarm-zoom-in" class="agy-wp-menu-chip agy-mono" title="Увеличить" aria-label="Увеличить масштаб">+</button>
            `}
            <button type="button" id="agy-swarm-close" class="agy-wp-menu-chip" style="padding:4px 9px;" title="Закрыть (Esc)" aria-label="Закрыть карту роя">✕</button>
          </div>
        </div>
        ${bodyHtml}
      </div>
    `;

    const cardEl = modal.querySelector && modal.querySelector('#antigravity-swarm-card');
    if (cardEl) {
      cardEl.onclick = (e) => { if (e && e.stopPropagation) e.stopPropagation(); };
    }

    const closeBtn = modal.querySelector && modal.querySelector('#agy-swarm-close');
    if (closeBtn) {
      closeBtn.onclick = (e) => {
        if (e && e.stopPropagation) e.stopPropagation();
        closeSwarmModal();
      };
    }

    if (!layout.empty) {
      if (!swarmInitializedView) {
        swarmInitializedView = true;
        if (typeof requestAnimationFrame === 'function') {
          requestAnimationFrame(() => fitSwarmCanvasToViewport(modal, layout.svgW, layout.svgH, 0.30));
        } else {
          fitSwarmCanvasToViewport(modal, layout.svgW, layout.svgH, 0.30);
        }
      } else {
        applySwarmCanvasTransform(modal);
      }

      const vp = modal.querySelector && modal.querySelector('#agy-swarm-viewport');
      if (vp) {
        let isDragging = false;
        let activePointerId = null;
        let startX = 0;
        let startY = 0;
        let origPanX = 0;
        let origPanY = 0;

        vp.onpointerdown = (e) => {
          if (typeof e.button === 'number' && e.button !== 0) return;
          if (e.target && e.target.closest && e.target.closest('[data-swarm-node]')) return;
          isDragging = true;
          swarmIsDragging = true;
          activePointerId = e.pointerId != null ? e.pointerId : null;
          startX = e.clientX;
          startY = e.clientY;
          origPanX = swarmPanX;
          origPanY = swarmPanY;
          vp.style.cursor = 'grabbing';
          if (activePointerId != null && typeof vp.setPointerCapture === 'function') {
            try { vp.setPointerCapture(activePointerId); } catch (_) {}
          }
        };
        vp.onpointermove = (e) => {
          if (!isDragging) return;
          if (activePointerId != null && e.pointerId != null && e.pointerId !== activePointerId) return;
          swarmPanX = origPanX + (e.clientX - startX);
          swarmPanY = origPanY + (e.clientY - startY);
          applySwarmCanvasTransform(modal);
        };
        const endDrag = (e) => {
          if (!isDragging) return;
          if (activePointerId != null && e && typeof vp.releasePointerCapture === 'function') {
            try { vp.releasePointerCapture(activePointerId); } catch (_) {}
          }
          isDragging = false;
          swarmIsDragging = false;
          activePointerId = null;
          vp.style.cursor = 'grab';
        };
        vp.onpointerup = endDrag;
        vp.onpointercancel = endDrag;

        vp.onwheel = (e) => {
          if (e && e.preventDefault) e.preventDefault();
          const rect = vp.getBoundingClientRect();
          const mx = e.clientX - rect.left;
          const my = e.clientY - rect.top;
          const factor = e.deltaY < 0 ? 1.12 : 0.89;
          const nextZoom = Math.max(0.28, Math.min(2.4, swarmZoom * factor));
          const ratio = nextZoom / swarmZoom;
          swarmPanX = mx - (mx - swarmPanX) * ratio;
          swarmPanY = my - (my - swarmPanY) * ratio;
          swarmZoom = Number(nextZoom.toFixed(3));
          applySwarmCanvasTransform(modal);
        };
      }

      const zoomAroundCenter = (nextZoomRaw) => {
        const vpEl = modal.querySelector && modal.querySelector('#agy-swarm-viewport');
        const vpW = (vpEl && vpEl.clientWidth) ? vpEl.clientWidth : 820;
        const vpH = (vpEl && vpEl.clientHeight) ? vpEl.clientHeight : 440;
        const cx = vpW / 2;
        const cy = vpH / 2;
        const nextZoom = Math.max(0.28, Math.min(2.4, Number(nextZoomRaw.toFixed(3))));
        const ratio = nextZoom / Math.max(0.01, swarmZoom);
        swarmPanX = cx - (cx - swarmPanX) * ratio;
        swarmPanY = cy - (cy - swarmPanY) * ratio;
        swarmZoom = nextZoom;
        applySwarmCanvasTransform(modal);
      };

      const zOut = modal.querySelector && modal.querySelector('#agy-swarm-zoom-out');
      if (zOut) {
        zOut.onclick = (e) => {
          e.stopPropagation();
          zoomAroundCenter(swarmZoom * 0.85);
        };
      }
      const zIn = modal.querySelector && modal.querySelector('#agy-swarm-zoom-in');
      if (zIn) {
        zIn.onclick = (e) => {
          e.stopPropagation();
          zoomAroundCenter(swarmZoom * 1.18);
        };
      }
      const zFit = modal.querySelector && modal.querySelector('#agy-swarm-zoom-fit');
      if (zFit) {
        zFit.onclick = (e) => {
          e.stopPropagation();
          fitSwarmCanvasToViewport(modal, layout.svgW, layout.svgH);
        };
      }

      const swarmNodes = modal.querySelectorAll ? Array.from(modal.querySelectorAll('[data-swarm-node]')) : [];
      const selectSwarmNode = (nid, focusSelected) => {
        if (!nid) return;
        selectedSwarmNodeId = nid;
        if (modal.dataset) modal.dataset.renderKey = '';
        renderSwarmModal(modal, lastStatsData, modelName);
        if (focusSelected && modal.querySelector) {
          const sameNode = modal.querySelector(`[data-swarm-node="${CSS && CSS.escape ? CSS.escape(nid) : nid.replace(/"/g, '\\"')}"]`) || modal.querySelector('[data-swarm-node]');
          if (sameNode && typeof sameNode.focus === 'function') {
            try { sameNode.focus(); } catch (_) {}
          }
        }
      };

      swarmNodes.forEach((sn, idx) => {
        sn.onclick = (e) => {
          if (e && e.stopPropagation) e.stopPropagation();
          const nid = sn.dataset ? sn.dataset.swarmNode : '';
          if (nid && nid !== selectedSwarmNodeId) selectSwarmNode(nid, false);
        };
        sn.onkeydown = (e) => {
          if (!e) return;
          if (e.key === 'Enter' || e.key === ' ') {
            if (e.preventDefault) e.preventDefault();
            if (e.stopPropagation) e.stopPropagation();
            const nid = sn.dataset ? sn.dataset.swarmNode : '';
            if (nid) selectSwarmNode(nid, true);
          } else if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
            if (e.preventDefault) e.preventDefault();
            const nextNode = swarmNodes[(idx + 1) % swarmNodes.length];
            if (nextNode && typeof nextNode.focus === 'function') nextNode.focus();
          } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
            if (e.preventDefault) e.preventDefault();
            const prevNode = swarmNodes[(idx - 1 + swarmNodes.length) % swarmNodes.length];
            if (prevNode && typeof prevNode.focus === 'function') prevNode.focus();
          }
        };
      });

      const swarmCopyBtn = modal.querySelector && modal.querySelector('#agy-swarm-copy-id');
      if (swarmCopyBtn) {
        swarmCopyBtn.onclick = (e) => {
          if (e && e.stopPropagation) e.stopPropagation();
          const cid = swarmCopyBtn.dataset ? swarmCopyBtn.dataset.copyId : '';
          if (cid && copyTextToClipboard(cid)) {
            swarmCopyBtn.innerHTML = `${agyIcon('check', 12)}<span>Скопировано</span>`;
            triggerCopyFeedback(`swarm:${cid}`, 1100, () => {
              if (modal.isConnected && modal.style && modal.style.display !== 'none') {
                if (modal.dataset) modal.dataset.renderKey = '';
                renderSwarmModal(modal, lastStatsData, modelName);
              }
            });
          }
        };
      }
    }

    if (modal.dataset) modal.dataset.selNodeId = sel.id || '';
    const nextTaskBox = modal.querySelector && modal.querySelector('#agy-swarm-task-box');
    if (nextTaskBox && prevTaskScrollTop > 0 && prevSelNodeId && prevSelNodeId === (sel.id || '')) {
      nextTaskBox.scrollTop = prevTaskScrollTop;
    }
    if (prevSwarmFocus) {
      restoreFocusDescriptor(modal, prevSwarmFocus);
    }
  }

  function toggleSwarmModal(stats, modelName) {
    ensureMilkThemeStyles();
    installWallpaperMenuDismissListeners();
    closeTokenPopover(false);
    closeWallpaperMenu();
    let modal = document.getElementById('antigravity-swarm-modal');
    if (modal && modal.style && modal.style.display !== 'none') {
      closeSwarmModal();
      return;
    }
    swarmPrevFocusEl = document.activeElement || null;
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'antigravity-swarm-modal';
      modal.setAttribute('role', 'dialog');
      modal.setAttribute('aria-modal', 'true');
      modal.setAttribute('aria-labelledby', 'agy-swarm-title');
      modal.style.cssText = [
        'position: fixed',
        'inset: 0',
        'z-index: 10020',
        'display: flex',
        'align-items: center',
        'justify-content: center',
        'background: rgba(5, 6, 12, 0.86)',
        'backdrop-filter: blur(4px)',
        '-webkit-backdrop-filter: blur(4px)'
      ].join(';');
      modal.onclick = () => closeSwarmModal();
      modal.onkeydown = (e) => {
        if (!e || e.key !== 'Tab') return;
        const focusables = Array.from(modal.querySelectorAll('button:not([disabled]), [data-swarm-node][tabindex="0"], [tabindex]:not([tabindex="-1"])'));
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const inside = modal.contains && modal.contains(document.activeElement);
        if (!inside) {
          if (e.preventDefault) e.preventDefault();
          (e.shiftKey ? last : first).focus();
        } else if (e.shiftKey && document.activeElement === first) {
          if (e.preventDefault) e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          if (e.preventDefault) e.preventDefault();
          first.focus();
        }
      };
      (document.body || document.documentElement).appendChild(modal);
    }
    swarmInitializedView = false;
    swarmIsDragging = false;
    if (modal.dataset) modal.dataset.renderKey = '';
    modal.style.display = 'flex';
    renderSwarmModal(modal, stats, modelName);
    const focusTarget = (modal.querySelector && (modal.querySelector('#agy-swarm-close') || modal.querySelector('[data-swarm-node]'))) || null;
    if (focusTarget && typeof focusTarget.focus === 'function') {
      try { focusTarget.focus(); } catch (_) {}
    }
  }

  function getContextProgressColor(percent) {
    if (percent > 85) return '#ff2a3c';
    if (percent > 65) return '#f59e0b';
    return 'rgb(var(--agy-secondary-rgb, 248, 224, 192))';
  }

  function renderTokenPopover(popover, stats, modelName) {
    if (!popover) return;
    const s = stats || DEFAULT_ZERO_STATS;
    const convId = getConversationIdFromLocation() || '';
    const shortConv = convId ? (convId.length > 12 ? `${convId.slice(0, 8)}…` : convId) : 'Нет чата';
    const progressColor = getContextProgressColor(s.percent);
    const barWidth = s.hasTokens ? Math.max(2, Math.min(100, s.exactPercent || s.percent)) : 0;

    const speeds = Array.isArray(s.speedHistory) ? s.speedHistory : (s.speed > 0 ? [s.speed] : []);
    const peakSpeed = speeds.length > 0 ? Math.max(...speeds) : (s.speed || 0);
    const minSpeed = speeds.length > 0 ? Math.min(...speeds) : (s.speed || 0);

    const subagents = Array.isArray(s.subagents) ? s.subagents : [];
    const inspector = s.contextInspector || {};
    const inspSummary = inspector.summary || { reads: 0, edits: 0, cmds: 0, web: 0, mcp: 0, subagents: 0, other: 0, total: 0, approxTokens: '0' };
    const topTools = Array.isArray(inspector.topTools) ? inspector.topTools : [];
    const inspFiles = Array.isArray(inspector.files) ? inspector.files : [];

    const renderKey = [
      popoverActiveTab,
      convId,
      modelName,
      s.turns,
      s.steps,
      s.plannerSteps,
      s.speed,
      speeds.join(','),
      s.contextTokens,
      s.lastInput,
      s.lastCache,
      s.totalOutput,
      s.grandTotalTokens,
      s.subagentCount,
      s.totalWorkTime,
      s.cacheHit,
      s.sessionCacheHit,
      s.exactPercent,
      s.apiCost,
      s.pricingLabel,
      subagents.map((x) => `${x.id}:${x.steps}:${x.tokens || ''}:${x.cost || ''}:${x.workTime || ''}:${x.isActive ? 1 : 0}`).join(','),
      inspSummary.total,
      inspSummary.approxTokens,
      inspFiles.map((f) => `${f.name}:${f.reads}:${f.edits}`).join(',')
    ].join('|');

    if (popover.dataset && popover.dataset.renderKey === renderKey) {
      return;
    }
    if (popover.dataset) popover.dataset.renderKey = renderKey;
    const prevPopFocus = captureFocusDescriptor(popover);
    popover.setAttribute('role', 'dialog');
    popover.setAttribute('aria-label', 'Монитор сессии');

    const overviewHtml = `
      <div style="margin-bottom:8px;">
        <div style="display:flex;align-items:center;justify-content:space-between;font-size:12px;margin-bottom:4px;">
          <span style="color:var(--agy-text-secondary, rgba(248,240,232,0.88));">Контекст</span>
          <strong class="agy-mono" style="color:var(--agy-text-primary, #ffffff);font-weight:600;">${escapeAttr(s.contextTokens)} / ${escapeAttr(s.modelLimitLabel)}</strong>
        </div>
        <div style="width:100%;height:5px;border-radius:3px;background:var(--agy-border-subtle, rgba(248,224,192,0.14));overflow:hidden;">
          <div style="width:${barWidth}%;height:100%;border-radius:3px;background:${progressColor};transition:width 0.25s ease;"></div>
        </div>
      </div>

      <div class="agy-pop-metric-grid cols-3">
        <div class="agy-pop-metric-cell">
          <span class="agy-pop-stat-lbl">Вход (In)</span>
          <span class="agy-pop-stat-val">${escapeAttr(s.lastInput)}</span>
          <span class="agy-mono" style="font-size:10.5px;color:var(--agy-text-muted, rgba(248,224,192,0.72));">${escapeAttr(formatUniformCost(s.apiCostInput))}</span>
        </div>
        <div class="agy-pop-metric-cell">
          <span class="agy-pop-stat-lbl">Кэш (${s.sessionCacheHit}%)</span>
          <span class="agy-pop-stat-val">${escapeAttr(s.lastCache)}</span>
          <span class="agy-mono" style="font-size:10.5px;color:var(--agy-text-muted, rgba(248,224,192,0.72));">${escapeAttr(formatUniformCost(s.apiCostCache))}</span>
        </div>
        <div class="agy-pop-metric-cell">
          <span class="agy-pop-stat-lbl">Ответы (Out)</span>
          <span class="agy-pop-stat-val">${escapeAttr(s.totalOutput)}</span>
          <span class="agy-mono" style="font-size:10.5px;color:var(--agy-text-muted, rgba(248,224,192,0.72));">${escapeAttr(formatUniformCost(s.apiCostOutput))}</span>
        </div>
      </div>

      <div>
        <div style="display:flex;align-items:center;justify-content:space-between;font-size:11.5px;color:var(--agy-text-muted, rgba(248,224,192,0.82));margin-bottom:4px;">
          <span>Динамика скорости</span>
          <span class="agy-mono">мин ${minSpeed} · пик ${peakSpeed} tok/s</span>
        </div>
        ${buildSpeedSparklineSvg(speeds)}
      </div>
    `;

    const topToolsHtml = topTools.length > 0
      ? `<div style="display:flex;flex-wrap:wrap;gap:4px;margin-bottom:8px;">${topTools.map((t) => `<span class="agy-pop-tool-chip agy-mono">${escapeAttr(t.name)} ×${t.count}</span>`).join('')}</div>`
      : '';

    const filesRowsHtml = inspFiles.length > 0
      ? inspFiles.map((f) => {
          const isHot = (f.reads || 0) >= 3 && (f.edits || 0) === 0;
          const badgeR = f.reads > 0 ? `<span style="opacity:0.88;">R×${f.reads}</span>` : '';
          const badgeE = f.edits > 0 ? `<span style="color:rgb(var(--agy-secondary-rgb, 248, 224, 192));font-weight:700;">E×${f.edits}</span>` : '';
          const badges = [badgeR, badgeE].filter(Boolean).join(' ');
          const isCopied = isCopyFeedbackActive(`file:${f.path || ''}`);
          return `
            <button type="button" class="agy-pop-sub-row${isHot ? ' is-warn' : ''}" data-file-path="${escapeAttr(f.path)}" title="${escapeAttr(f.path)} (ЛКМ: скопировать путь)">
              <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:170px;font-weight:${f.edits > 0 ? '600' : '500'};color:${f.edits > 0 ? 'var(--agy-text-primary, #f8f0e8)' : 'var(--agy-text-secondary, rgba(248,240,232,0.88))'};">${isCopied ? 'Скопировано' : escapeAttr(f.name)}</span>
              <span class="agy-mono" style="display:flex;gap:5px;font-size:12px;flex-shrink:0;">${badges}</span>
            </button>
          `;
        }).join('')
      : `<div style="padding:10px;text-align:center;color:var(--agy-text-muted, rgba(248,224,192,0.78));font-size:12px;border:1px dashed var(--agy-border-hairline, rgba(248,224,192,0.12));border-radius:4px;">Файлы в этом чате ещё не читались</div>`;

    const contextHtml = `
      <div class="agy-pop-metric-grid cols-3">
        <div class="agy-pop-metric-cell">
          <span class="agy-pop-stat-lbl">Чтение</span>
          <span class="agy-pop-stat-val">${inspSummary.reads}</span>
        </div>
        <div class="agy-pop-metric-cell">
          <span class="agy-pop-stat-lbl">Правки</span>
          <span class="agy-pop-stat-val">${inspSummary.edits}</span>
        </div>
        <div class="agy-pop-metric-cell">
          <span class="agy-pop-stat-lbl">Команды</span>
          <span class="agy-pop-stat-val">${inspSummary.cmds}</span>
        </div>
        <div class="agy-pop-metric-cell">
          <span class="agy-pop-stat-lbl">Веб</span>
          <span class="agy-pop-stat-val">${inspSummary.web}</span>
        </div>
        <div class="agy-pop-metric-cell">
          <span class="agy-pop-stat-lbl">MCP / Суб</span>
          <span class="agy-pop-stat-val">${inspSummary.mcp} / ${inspSummary.subagents}</span>
        </div>
        <div class="agy-pop-metric-cell" title="Примерный объём ответов инструментов (символы / 4)">
          <span class="agy-pop-stat-lbl">Вывод тулзов</span>
          <span class="agy-pop-stat-val">~${escapeAttr(inspSummary.approxTokens || '0')}</span>
        </div>
      </div>
      ${topToolsHtml}
      <div style="display:flex;align-items:center;justify-content:space-between;font-size:12px;color:var(--agy-text-muted, rgba(248,224,192,0.82));margin-bottom:5px;">
        <span>Файлы (${inspFiles.length})</span>
      </div>
      <div style="display:flex;flex-direction:column;gap:4px;max-height:175px;overflow-y:auto;padding-right:2px;">
        ${filesRowsHtml}
      </div>
    `;

    const __popScrolls = popover.querySelectorAll
      ? Array.from(popover.querySelectorAll('div')).filter((d) => d.style && d.style.overflowY === 'auto').map((d) => d.scrollTop)
      : [];
    popover.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px;">
        <span style="font-weight:700;color:var(--agy-text-primary, #f8f0e8);font-size:13px;">Монитор сессии</span>
        ${convId ? `<button type="button" id="agy-pop-copy-conv" class="agy-wp-menu-chip agy-mono" title="Скопировать ID чата: ${escapeAttr(convId)}">${isCopyFeedbackActive(`conv:${convId}`) ? `${agyIcon('check', 12)}<span>Скопировано</span>` : `<span>${escapeAttr(shortConv)}</span>${agyIcon('copy', 12)}`}</button>` : ''}
      </div>

      <div id="agy-pop-tablist" role="tablist" aria-label="Разделы монитора" style="display:flex;gap:5px;margin-bottom:9px;padding-bottom:7px;border-bottom:1px solid var(--agy-border-hairline, rgba(248,224,192,0.10));">
        <button type="button" role="tab" aria-selected="${popoverActiveTab === 'overview' ? 'true' : 'false'}" class="agy-wp-menu-chip${popoverActiveTab === 'overview' ? ' is-active' : ''}" data-pop-tab="overview" style="flex:1;padding:4px 6px;">Обзор</button>
        <button type="button" role="tab" aria-selected="${popoverActiveTab === 'context' ? 'true' : 'false'}" class="agy-wp-menu-chip${popoverActiveTab === 'context' ? ' is-active' : ''}" data-pop-tab="context" style="flex:1;padding:4px 6px;">Инспектор (<span class="agy-mono">${inspSummary.total}</span>)</button>
      </div>

      <div role="tabpanel">
        ${popoverActiveTab === 'context' ? contextHtml : overviewHtml}
      </div>
    `;

    if (__popScrolls.length > 0) {
      const scrollers = Array.from(popover.querySelectorAll('div')).filter((d) => d.style && d.style.overflowY === 'auto');
      scrollers.forEach((d, i) => { if (typeof __popScrolls[i] === 'number') d.scrollTop = __popScrolls[i]; });
    }

    const tabBtns = popover.querySelectorAll ? popover.querySelectorAll('[data-pop-tab]') : [];
    for (const tb of tabBtns) {
      tb.onclick = (e) => {
        if (e && e.stopPropagation) e.stopPropagation();
        const nextTab = tb.dataset ? tb.dataset.popTab : 'overview';
        if (nextTab && nextTab !== popoverActiveTab) {
          popoverActiveTab = nextTab;
          if (popover.dataset) popover.dataset.renderKey = '';
          renderTokenPopover(popover, lastStatsData, modelName);
        }
      };
    }
    const popTablist = popover.querySelector && popover.querySelector('#agy-pop-tablist');
    if (popTablist) wireTablistArrowKeys(popTablist);

    const copyBtn = popover.querySelector && popover.querySelector('#agy-pop-copy-conv');
    if (copyBtn && convId) {
      copyBtn.onclick = (e) => {
        if (e && e.stopPropagation) e.stopPropagation();
        if (copyTextToClipboard(convId)) {
          copyBtn.innerHTML = `${agyIcon('check', 12)}<span>Скопировано</span>`;
          triggerCopyFeedback(`conv:${convId}`, 1600, () => {
            if (popover.isConnected && popover.style && popover.style.display !== 'none') {
              if (popover.dataset) popover.dataset.renderKey = '';
              renderTokenPopover(popover, lastStatsData, modelName);
            }
          });
        }
      };
    }

    const subBtns = popover.querySelectorAll ? popover.querySelectorAll('.agy-pop-sub-row') : [];
    for (const btn of subBtns) {
      btn.onclick = (e) => {
        if (e && e.stopPropagation) e.stopPropagation();
        const subId = btn.dataset ? (btn.dataset.subId || '') : '';
        const filePath = btn.dataset ? (btn.dataset.filePath || '') : '';
        const val = subId || filePath;
        const fbKey = subId ? `sub:${subId}` : `file:${filePath}`;
        if (val && copyTextToClipboard(val)) {
          const firstSpan = btn.querySelector && btn.querySelector('span');
          if (firstSpan) firstSpan.textContent = 'Скопировано';
          triggerCopyFeedback(fbKey, 1500, () => {
            if (popover.isConnected && popover.style && popover.style.display !== 'none') {
              if (popover.dataset) popover.dataset.renderKey = '';
              renderTokenPopover(popover, lastStatsData, modelName);
            }
          });
        }
      };
    }
    if (prevPopFocus) {
      restoreFocusDescriptor(popover, prevPopFocus);
    }
  }

  function positionTokenPopover(bar, popover) {
    if (!bar || !popover || !popover.style) return;
    try {
      const vw = window.innerWidth || 1200;
      const vh = window.innerHeight || 800;
      const anchorEl = document.getElementById('antigravity-token-pill') || bar;
      const barRect = bar.getBoundingClientRect ? bar.getBoundingClientRect() : null;
      const pillRect = anchorEl && anchorEl.getBoundingClientRect ? anchorEl.getBoundingClientRect() : barRect;
      if (!barRect || barRect.height <= 0) return;
      const bottomPx = Math.max(12, Math.round(vh - barRect.top + 8));
      const rightAnchor = pillRect ? pillRect.right : barRect.right;
      const rightPx = Math.max(12, Math.min(vw - 24, Math.round(vw - rightAnchor)));
      const maxH = Math.max(160, Math.round(barRect.top - 52));
      popover.style.bottom = `${bottomPx}px`;
      popover.style.right = `${rightPx}px`;
      popover.style.maxHeight = `${maxH}px`;
    } catch (_) {}
  }

  function toggleTokenPopover(bar, stats, modelName) {
    if (!bar) return;
    ensureMilkThemeStyles();
    installWallpaperMenuDismissListeners();
    let popover = document.getElementById('antigravity-token-popover');
    if (popover && popover.style && popover.style.display !== 'none') {
      closeTokenPopover(false);
      return;
    }
    popoverPrevFocusEl = document.activeElement || null;
    if (!popover) {
      popover = document.createElement('div');
      popover.id = 'antigravity-token-popover';
      popover.setAttribute('role', 'dialog');
      popover.setAttribute('aria-label', 'Монитор сессии');
      popover.onclick = (e) => { if (e && e.stopPropagation) e.stopPropagation(); };
    }
    const overlayHost = document.body || document.documentElement;
    if (overlayHost && popover.parentElement !== overlayHost) {
      overlayHost.appendChild(popover);
    }
    if (popover.dataset) popover.dataset.renderKey = '';
    renderTokenPopover(popover, stats, modelName);
    positionTokenPopover(bar, popover);
    popover.style.display = 'block';
    const pill = document.getElementById('antigravity-token-pill');
    if (pill) pill.setAttribute('aria-expanded', 'true');
    const popFocusTarget = popover.querySelector && (popover.querySelector('[role="tab"][aria-selected="true"]') || popover.querySelector('button'));
    if (popFocusTarget && typeof popFocusTarget.focus === 'function') {
      try { popFocusTarget.focus({ preventScroll: true }); } catch (_) { try { popFocusTarget.focus(); } catch (__) {} }
    }
  }

  // =========================================================================
  // Home Screen Wallpaper Engine (periodic rotation, crossfade, auto-hide)
  // =========================================================================
  const WALLPAPER_ROTATE_MS = 45000;
  let wallpaperFiles = [];
  let wallpaperLastScanMs = 0;
  let wallpaperIndex = 0;
  let wallpaperActiveSlot = 0;
  let wallpaperLastSwitchMs = 0;
  let wallpaperBusy = false;
  let wallpaperSlotUrls = [null, null];
  let wallpaperBlobCache = new Map();
  let wallpaperThumbCache = new Map();
  let wallpaperThumbInflight = new Map();
  let wpLockHintMsg = '';
  let wpLockHintTimer = 0;
  let isCheckingWallpaper = false;
  let wallpaperTransitionRestoreTimer = 0;
  let backdropScanSignature = '';
  let backdropScanSkips = 0;

  let wallpaperTransparentNodes = [];
  let wallpaperClearedGradients = [];
  let milkBackdropNodes = [];
  let milkScrollFeedEl = null;
  let milkChatFrameEl = null;
  let milkFrameStageEl = null;
  let milkFrameFeedEl = null;
  let milkFrameColEl = null;
  let milkFrameRaf = 0;
  let milkFrameResizeObs = null;
  let milkScrollBoundFeed = null;
  let milkSidebarEl = null;
  let milkHeaderEl = null;
  let milkHeaderEls = [];
  let milkGreetingEl = null;
  let milkOverviewCardEl = null;
  let milkActiveSidebarItem = null;

  const FX_PREFS_STORAGE_KEY = 'agy_milk_fx_prefs_v1';
  const DEFAULT_FX_PREFS = {
    autoRotate: false,
    particles: true,
    crt: true,
    parallax: true,
    spotlight: true,
    vhsSwitch: true,
    scrimOpacity: 100,
    greetingMode: 'center',
    homeWpFile: '',
    chatWpFile: '',
    activeThemeId: 'milk-ui',
    // Liquid Glass dedicated preferences (iOS 26 / macOS Tahoe / Qusa Glass — matches reference videos)
    lgScrimOpacity: 10,
    lgGlassAlpha: 10,
    lgMessageOpacity: 85,
    lgGlassBlur: 10,
    lgBgScale: 100,
    lgBgOffsetX: 0,
    lgBgOffsetY: 0,
    lgParticles: true,
    lgSnowdrift: true,
    lgParticleMode: 'auto',
    lgHomeWpFile: '',
    lgChatWpFile: ''
  };

  function loadFxPrefs() {
    try {
      if (window.localStorage && typeof window.localStorage.getItem === 'function') {
        const raw = window.localStorage.getItem(FX_PREFS_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && typeof parsed === 'object') {
            return { ...DEFAULT_FX_PREFS, ...parsed };
          }
        }
      }
    } catch (_) {}
    return { ...DEFAULT_FX_PREFS };
  }

  function saveFxPrefs() {
    try {
      if (window.localStorage && typeof window.localStorage.setItem === 'function') {
        window.localStorage.setItem(FX_PREFS_STORAGE_KEY, JSON.stringify(fxPrefs));
      }
    } catch (_) {}
    try {
      const bridge = window.antigravityTokenBridge;
      if (bridge && typeof bridge.setFxPrefs === 'function') {
        const ret = bridge.setFxPrefs({ ...fxPrefs });
        if (ret && typeof ret.catch === 'function') ret.catch(() => {});
      }
    } catch (_) {}
  }

  function applyLgGlassVars() {
    try {
      const rootStyle = document.documentElement && document.documentElement.style;
      if (!rootStyle || typeof rootStyle.setProperty !== 'function') return;
      const rawGlass = (typeof fxPrefs.lgGlassAlpha === 'number' && !Number.isNaN(fxPrefs.lgGlassAlpha))
        ? Math.max(0, Math.min(100, fxPrefs.lgGlassAlpha))
        : 10;
      const rawBlur = (typeof fxPrefs.lgGlassBlur === 'number' && !Number.isNaN(fxPrefs.lgGlassBlur))
        ? Math.max(0, Math.min(40, fxPrefs.lgGlassBlur))
        : 10;
      const rawMsg = (typeof fxPrefs.lgMessageOpacity === 'number' && !Number.isNaN(fxPrefs.lgMessageOpacity))
        ? Math.max(20, Math.min(100, fxPrefs.lgMessageOpacity))
        : 85;
      const rawScale = (typeof fxPrefs.lgBgScale === 'number' && !Number.isNaN(fxPrefs.lgBgScale))
        ? Math.max(100, Math.min(160, fxPrefs.lgBgScale))
        : 100;
      const rawOx = (typeof fxPrefs.lgBgOffsetX === 'number' && !Number.isNaN(fxPrefs.lgBgOffsetX))
        ? Math.max(-50, Math.min(50, fxPrefs.lgBgOffsetX))
        : 0;
      const rawOy = (typeof fxPrefs.lgBgOffsetY === 'number' && !Number.isNaN(fxPrefs.lgBgOffsetY))
        ? Math.max(-50, Math.min(50, fxPrefs.lgBgOffsetY))
        : 0;

      // Map 0..100 slider to ultra-clear crystal frosted alpha range (matching reference videos 1-to-1)
      const glassAlpha = +(0.03 + (rawGlass / 100) * 0.56).toFixed(3);
      const inputAlpha = +(Math.min(0.76, glassAlpha + 0.10)).toFixed(3);
      const panelAlpha = +(Math.min(0.78, glassAlpha + 0.14)).toFixed(3);
      const popoverAlpha = +(Math.min(0.88, Math.max(0.46, glassAlpha + 0.36))).toFixed(3);
      const msgAlpha = +(rawMsg / 100).toFixed(3);

      rootStyle.setProperty('--agy-lg-glass-alpha', String(glassAlpha));
      rootStyle.setProperty('--agy-lg-input-alpha', String(inputAlpha));
      rootStyle.setProperty('--agy-lg-panel-alpha', String(panelAlpha));
      rootStyle.setProperty('--agy-lg-popover-alpha', String(popoverAlpha));
      rootStyle.setProperty('--agy-lg-msg-alpha', String(msgAlpha));
      rootStyle.setProperty('--agy-lg-glass-blur', `${rawBlur}px`);
      rootStyle.setProperty('--agy-lg-bg-scale', String((rawScale / 100).toFixed(3)));
      rootStyle.setProperty('--agy-lg-bg-ox', `${rawOx}%`);
      rootStyle.setProperty('--agy-lg-bg-oy', `${rawOy}%`);
    } catch (_) {}
  }

  function applyScrimStyle(inChat) {
    const scrim = document.getElementById('antigravity-wp-scrim');
    if (!scrim) return;
    if (isLiquidGlassTheme()) {
      const rawPct = (typeof fxPrefs.lgScrimOpacity === 'number' && !Number.isNaN(fxPrefs.lgScrimOpacity))
        ? Math.max(0, Math.min(100, fxPrefs.lgScrimOpacity))
        : 10;
      const rawMsg = (typeof fxPrefs.lgMessageOpacity === 'number' && !Number.isNaN(fxPrefs.lgMessageOpacity))
        ? Math.max(20, Math.min(100, fxPrefs.lgMessageOpacity))
        : 85;
      const homeBase = (rawPct / 100) * 0.52;
      if (inChat) {
        // Gentle readability wash in chat so the full wallpaper scene stays vivid behind messages (matches v2/frame_019)
        const chatAlpha = Math.min(0.72, Math.max(homeBase + 0.16, ((rawMsg / 100) * 0.24) + (rawPct / 100) * 0.28));
        const edgeAlpha = Math.min(0.82, chatAlpha + 0.12);
        scrim.style.background = `radial-gradient(circle at center, rgba(6, 10, 16, ${chatAlpha.toFixed(3)}) 0%, rgba(4, 8, 14, ${edgeAlpha.toFixed(3)}) 100%)`;
        scrim.style.backdropFilter = 'none';
      } else {
        const centerA = (homeBase * 0.42).toFixed(3);
        const edgeA = (homeBase * 0.80).toFixed(3);
        const bottomA = Math.min(0.42, homeBase * 0.95 + 0.04).toFixed(3);
        scrim.style.background = `radial-gradient(circle at center, rgba(5, 9, 16, ${centerA}) 0%, rgba(5, 9, 16, ${edgeA}) 100%), linear-gradient(to top, rgba(5, 9, 16, ${bottomA}) 0%, transparent 28%)`;
        scrim.style.backdropFilter = 'none';
      }
      return;
    }
    const rawPct = typeof fxPrefs.scrimOpacity === 'number' && !Number.isNaN(fxPrefs.scrimOpacity)
      ? fxPrefs.scrimOpacity
      : 100;
    const mult = Math.max(0, Math.min(1, rawPct / 100));
    const a = (base) => (base * mult).toFixed(3);
    scrim.style.background = inChat
      ? `radial-gradient(circle at center, rgba(10,10,14,${a(0.24)}) 0%, rgba(10,10,14,${a(0.58)}) 100%)`
      : `radial-gradient(circle at center, rgba(10,10,14,${a(0.14)}) 0%, rgba(10,10,14,${a(0.52)}) 100%), linear-gradient(to top, rgba(10,10,14,${a(0.86)}) 0%, rgba(10,10,14,${a(0.12)}) 38%, rgba(10,10,14,${a(0.20)}) 100%)`;
    scrim.style.backdropFilter = 'none';
  }

  let fxPrefs = loadFxPrefs();
  let fxPrefsHydrated = false;
  let fxPrefsHydratePromise = null;

  function hydrateFxPrefsFromDisk() {
    if (fxPrefsHydrated) return Promise.resolve(fxPrefs);
    if (fxPrefsHydratePromise) return fxPrefsHydratePromise;
    fxPrefsHydratePromise = (async () => {
      try {
        const bridge = window.antigravityTokenBridge;
        if (bridge && typeof bridge.getFxPrefs === 'function') {
          const diskPrefs = await bridge.getFxPrefs();
          if (diskPrefs && typeof diskPrefs === 'object') {
            fxPrefs = { ...DEFAULT_FX_PREFS, ...fxPrefs, ...diskPrefs };
            try {
              if (window.localStorage && typeof window.localStorage.setItem === 'function') {
                window.localStorage.setItem(FX_PREFS_STORAGE_KEY, JSON.stringify(fxPrefs));
              }
            } catch (_) {}
            applyDynamicPalette();
            applyLgGlassVars();
          } else if (typeof bridge.setFxPrefs === 'function' && (fxPrefs.homeWpFile || fxPrefs.chatWpFile || fxPrefs.lgHomeWpFile || fxPrefs.lgChatWpFile)) {
            const ret = bridge.setFxPrefs({ ...fxPrefs });
            if (ret && typeof ret.catch === 'function') ret.catch(() => {});
          }
        }
      } catch (_) {}
      fxPrefsHydrated = true;
      return fxPrefs;
    })();
    return fxPrefsHydratePromise;
  }
  // Fixed crimson/red Milk palette used uniformly across all wallpapers
  const RED_PALETTE = {
    accent: '198, 52, 60',
    bright: '255, 68, 82',
    secondary: '248, 224, 192',
    spotlight: '245, 165, 145',
    dust: '224, 64, 76'
  };
  // Crystal ice-cyan palette for Apple iOS 26 / macOS Tahoe Liquid Glass
  const LIQUID_GLASS_PALETTE = {
    accent: '56, 189, 248',
    bright: '125, 211, 252',
    secondary: '240, 249, 255',
    spotlight: '186, 230, 253',
    dust: '224, 242, 254'
  };
  // Curated Liquid Glass scenes (paired with generated + built-in lg_* wallpapers)
  const LG_SCENE_PRESETS = [
    {
      file: 'lg_07_winter_night_crossing.jpg',
      name: 'Зимняя Ночь',
      desc: 'Тёмный снег + живой снегопад',
      fx: 'snow',
      accent: '#7dd3fc',
      orbBg: 'radial-gradient(circle at 35% 35%, #38bdf8 0%, #102530 62%, #070e14 100%)'
    },
    {
      file: 'lg_08_poolrooms_colorful.jpg',
      name: 'Dreamcore Бассейн',
      desc: 'Poolrooms лиминальный зал + пузыри',
      fx: 'bubbles',
      accent: '#2dd4bf',
      orbBg: 'radial-gradient(circle at 35% 35%, #5eead4 0%, #0f4c5c 62%, #091d24 100%)'
    },
    {
      file: 'lg_09_dreamcore_hill.jpg',
      name: 'Dreamcore Луг',
      desc: 'Сюрреалистичный луг + сонные блики',
      fx: 'bokeh',
      accent: '#60a5fa',
      orbBg: 'linear-gradient(155deg, #38bdf8 0%, #93c5fd 48%, #4ade80 100%)'
    },
    {
      file: 'lg_10_cyber_rain_glass.jpg',
      name: 'Кибер-дождь',
      desc: 'Неон-циан, стекло, ночной дождь',
      fx: 'rain',
      accent: '#22d3ee',
      orbBg: 'radial-gradient(circle at 35% 35%, #22d3ee 0%, #0e3a52 60%, #070d18 100%)'
    },
    {
      file: 'lg_01_tahoe_waves.jpg',
      name: 'Tahoe Waves',
      desc: 'Кристальные волны iOS 26 / Tahoe',
      fx: 'bokeh',
      accent: '#38bdf8',
      orbBg: 'linear-gradient(135deg, #1d4ed8 0%, #38bdf8 55%, #e0f2fe 100%)'
    },
    {
      file: 'lg_11_tahoe_midnight.jpg',
      name: 'Tahoe Полночь',
      desc: 'Тёмный сапфир · волны Liquid Glass',
      fx: 'bokeh',
      accent: '#60a5fa',
      orbBg: 'radial-gradient(circle at 35% 35%, #2563eb 0%, #0f274a 60%, #071122 100%)'
    },
    {
      file: 'lg_12_tahoe_abyss_teal.jpg',
      name: 'Tahoe Океан',
      desc: 'Глубокий бирюзовый глянец без бликов',
      fx: 'bokeh',
      accent: '#2dd4bf',
      orbBg: 'radial-gradient(circle at 35% 35%, #14b8a6 0%, #0a2f3a 60%, #04151b 100%)'
    },
    {
      file: 'lg_13_tahoe_obsidian.jpg',
      name: 'Tahoe Обсидиан',
      desc: 'Дымчатый графит и ледяной край',
      fx: 'bokeh',
      accent: '#94a3b8',
      orbBg: 'radial-gradient(circle at 35% 35%, #475569 0%, #161e2b 62%, #080b10 100%)'
    },
    {
      file: 'lg_14_tahoe_indigo.jpg',
      name: 'Tahoe Индиго',
      desc: 'Ночной индиго · мягкий фиолетовый',
      fx: 'bokeh',
      accent: '#818cf8',
      orbBg: 'radial-gradient(circle at 35% 35%, #6366f1 0%, #1c1a42 62%, #0a0919 100%)'
    },
    {
      file: 'lg_15_tahoe_emerald.jpg',
      name: 'Tahoe Изумруд',
      desc: 'Тёмный изумруд и нефритовое стекло',
      fx: 'bokeh',
      accent: '#34d399',
      orbBg: 'radial-gradient(circle at 35% 35%, #10b981 0%, #0b2e22 62%, #05140f 100%)'
    },
    {
      file: 'lg_16_tahoe_plum.jpg',
      name: 'Tahoe Аметист',
      desc: 'Тёмная слива и дымчатый гранат',
      fx: 'bokeh',
      accent: '#f472b6',
      orbBg: 'radial-gradient(circle at 35% 35%, #a855f7 0%, #2b1427 62%, #110913 100%)'
    },
    {
      file: 'lg_05_aurora_glass.jpg',
      name: 'Северное Сияние',
      desc: 'Зимний лес, аврора и снег',
      fx: 'snow',
      accent: '#34d399',
      orbBg: 'radial-gradient(circle at 35% 35%, #34d399 0%, #0d4a46 62%, #06181c 100%)'
    },
    {
      file: 'lg_02_poolrooms_glass.jpg',
      name: 'Poolrooms Свет',
      desc: 'Светлый зал + летящие пузыри',
      fx: 'bubbles',
      accent: '#67e8f9',
      orbBg: 'linear-gradient(135deg, #e0f2fe 0%, #67e8f9 55%, #14b8a6 100%)'
    },
    {
      file: 'lg_03_prism_dark.jpg',
      name: 'Чистое Стекло',
      desc: 'Минимализм, мягкая тёмная призма',
      fx: 'bokeh',
      accent: '#a78bfa',
      orbBg: 'radial-gradient(circle at 35% 35%, #818cf8 0%, #1e293b 62%, #090d16 100%)'
    },
    {
      file: 'lg_06_fuji_twilight.jpg',
      name: 'Зимний Фудзи',
      desc: 'Сумерки у Фудзи + падающий снег',
      fx: 'snow',
      accent: '#93c5fd',
      orbBg: 'linear-gradient(135deg, #334155 0%, #60a5fa 65%, #e2e8f0 100%)'
    },
    {
      file: 'lg_04_dreamcore_meadow.jpg',
      name: 'Летний Луг',
      desc: 'Ясное небо + тёплые блики',
      fx: 'bokeh',
      accent: '#4ade80',
      orbBg: 'linear-gradient(155deg, #0ea5e9 0%, #7dd3fc 48%, #84cc16 100%)'
    }
  ];

  // Extensible UI Theme Registry — MilkUI + Apple iOS 26 Liquid Glass
  const THEME_REGISTRY = [
    {
      id: 'milk-ui',
      name: 'MilkUI',
      subtitle: 'Obsidian-Crimson · Живые обои · CRT/VHS FX',
      badge: 'Obsidian-Crimson',
      previewBg: 'linear-gradient(135deg, #250b14 0%, #0b0c13 54%, #310e19 100%)',
      swatches: ['#0b0c13', '#c6343c', '#ff4452', '#f8e0c0'],
      palette: { ...RED_PALETTE },
      wallpaperPrefix: '',
      defaultHomeWp: '04_milk_balcony.png',
      defaultChatWp: '12_milk_room_blink.mp4'
    },
    {
      id: 'liquid-glass',
      name: 'Liquid Glass',
      subtitle: 'Кристальное стекло · Пузыри, снег и живые сцены',
      badge: 'iOS 26 / Tahoe',
      previewBg: 'linear-gradient(135deg, #0b1628 0%, #163759 48%, #38bdf8 100%)',
      swatches: ['#0c121e', '#1e3a5f', '#7dd3fc', '#f0f9ff'],
      palette: { ...LIQUID_GLASS_PALETTE },
      wallpaperPrefix: 'lg_',
      defaultHomeWp: 'lg_07_winter_night_crossing.jpg',
      defaultChatWp: 'lg_07_winter_night_crossing.jpg'
    }
  ];

  function getActiveThemePreset() {
    const wantId = (fxPrefs && typeof fxPrefs.activeThemeId === 'string') ? fxPrefs.activeThemeId : 'milk-ui';
    return THEME_REGISTRY.find((t) => t.id === wantId) || THEME_REGISTRY[0];
  }

  function isLiquidGlassTheme() {
    const p = getActiveThemePreset();
    return Boolean(p && p.id === 'liquid-glass');
  }

  function resolveLgParticleMode(fileName) {
    const pref = (fxPrefs && typeof fxPrefs.lgParticleMode === 'string') ? fxPrefs.lgParticleMode : 'auto';
    if (pref === 'off' || pref === 'snow' || pref === 'bubbles' || pref === 'rain' || pref === 'bokeh') {
      return pref;
    }
    const fn = String(fileName || (wallpaperFiles && wallpaperFiles[wallpaperIndex]) || '').toLowerCase();
    const preset = LG_SCENE_PRESETS.find((s) => s.file.toLowerCase() === fn);
    if (preset && preset.fx) return preset.fx;
    if (/pool|aqua|water|bubble/i.test(fn)) return 'bubbles';
    if (/winter|snow|fuji|aurora|night_crossing/i.test(fn)) return 'snow';
    if (/rain|cyber|neon/i.test(fn)) return 'rain';
    return 'bokeh';
  }

  function getThemePinFile(inChat) {
    if (isLiquidGlassTheme()) {
      return inChat ? (fxPrefs.lgChatWpFile || '') : (fxPrefs.lgHomeWpFile || '');
    }
    return inChat ? (fxPrefs.chatWpFile || '') : (fxPrefs.homeWpFile || '');
  }

  function setThemePinFile(inChat, fileName) {
    if (isLiquidGlassTheme()) {
      if (inChat) fxPrefs.lgChatWpFile = fileName || '';
      else fxPrefs.lgHomeWpFile = fileName || '';
      return;
    }
    if (inChat) fxPrefs.chatWpFile = fileName || '';
    else fxPrefs.homeWpFile = fileName || '';
  }

  function filterWallpapersForActiveTheme(allFiles) {
    if (!Array.isArray(allFiles) || allFiles.length === 0) return [];
    if (isLiquidGlassTheme()) {
      const lgFiles = allFiles.filter((f) => typeof f === 'string' && f.startsWith('lg_'));
      return lgFiles.length > 0 ? lgFiles : allFiles.slice();
    }
    const milkFiles = allFiles.filter((f) => typeof f === 'string' && !f.startsWith('lg_'));
    return milkFiles.length > 0 ? milkFiles : allFiles.slice();
  }

  let currentDynamicPalette = { ...RED_PALETTE };

  function applyDynamicPalette(customPalette) {
    const preset = getActiveThemePreset();
    const src = (customPalette && typeof customPalette === 'object' && customPalette.accent)
      ? customPalette
      : ((preset && preset.palette) ? preset.palette : RED_PALETTE);
    currentDynamicPalette = { ...RED_PALETTE, ...src };
    try {
      const rootEl = document.documentElement;
      if (rootEl && rootEl.classList) {
        rootEl.classList.toggle('agy-theme-liquid-glass', isLiquidGlassTheme());
      }
      if (rootEl && typeof rootEl.setAttribute === 'function') {
        rootEl.setAttribute('data-agy-theme', preset ? preset.id : 'milk-ui');
      }
      const rootStyle = rootEl && rootEl.style;
      if (rootStyle && typeof rootStyle.setProperty === 'function') {
        rootStyle.setProperty('--agy-accent-rgb', currentDynamicPalette.accent);
        rootStyle.setProperty('--agy-accent-bright-rgb', currentDynamicPalette.bright);
        rootStyle.setProperty('--agy-secondary-rgb', currentDynamicPalette.secondary);
        rootStyle.setProperty('--agy-spotlight-rgb', currentDynamicPalette.spotlight);
      }
      applyLgGlassVars();
    } catch (_) {}
    syncSurfaceThemeClass();

    if (typeof FX_PALETTE !== 'undefined' && Array.isArray(FX_PALETTE)) {
      FX_PALETTE[0] = currentDynamicPalette.bright;
      FX_PALETTE[1] = currentDynamicPalette.accent;
      FX_PALETTE[2] = currentDynamicPalette.secondary;
      FX_PALETTE[3] = currentDynamicPalette.dust;
      if (typeof fxParticles !== 'undefined' && Array.isArray(fxParticles)) {
        for (let i = 0; i < fxParticles.length; i++) {
          fxParticles[i].color = FX_PALETTE[i % FX_PALETTE.length];
        }
      }
    }
  }

  const MOD_OWNED_IDS = new Set([
    'antigravity-milk-style',
    'agy-milk-chat-frame',
    'antigravity-wallpaper-layer',
    'antigravity-wallpaper-menu',
    'antigravity-wallpaper-ctrl',
    'antigravity-wp-camera',
    'antigravity-wp-slot-0',
    'antigravity-wp-slot-1',
    'antigravity-wp-scrim',
    'antigravity-wp-spotlight',
    'antigravity-wp-fx-canvas',
    'antigravity-wp-crt',
    'antigravity-corner-dock',
    'antigravity-swarm-corner-btn',
    'antigravity-swarm-modal',
    'antigravity-swarm-card',
    'antigravity-token-stats-bar',
    'antigravity-token-bar-content',
    'antigravity-token-pill',
    'antigravity-token-popover',
    'antigravity-music-island',
    'antigravity-music-popover',
    'antigravity-music-lyrics-modal',
    'antigravity-music-hub-modal',
    'antigravity-music-auth-modal',
    'antigravity-music-sidebar-btn',
    'antigravity-styles-sidebar-btn',
    'antigravity-styles-modal',
    'antigravity-ytm-webview',
    'agy-lg-composer-snowdrift'
  ]);

  function isModOwnedNode(el) {
    let cur = el;
    let hops = 0;
    while (cur && cur !== document.body && cur !== document.documentElement && hops < 16) {
      const id = cur.id;
      if (id && MOD_OWNED_IDS.has(id)) {
        return true;
      }
      cur = cur.parentElement;
      hops++;
    }
    return false;
  }

  const NATIVE_PORTAL_SEL = '[data-radix-portal], [data-radix-popper-content-wrapper], [data-floating-ui-portal], [data-base-ui-portal], [data-hover-card-popup], [data-select-popup], [data-radix-focus-guard], [id^="headlessui-portal"]';
  const NATIVE_OVERLAY_ROLE_SEL = '[role="dialog"], [role="alertdialog"], [role="menu"], [role="tooltip"]';

  function isNativeOverlayNode(el) {
    if (!el || el.nodeType !== 1 || isModOwnedNode(el)) return false;
    try {
      // Never misclassify the main app shell, stage, sidebar, or input box as an overlay
      if (el === milkSidebarEl || (milkSidebarEl && el.contains && el.contains(milkSidebarEl))) return false;
      if (el.hasAttribute && (
        el.hasAttribute('data-radix-portal')
        || el.hasAttribute('data-radix-popper-content-wrapper')
        || el.hasAttribute('data-floating-ui-portal')
        || el.hasAttribute('data-base-ui-portal')
        || el.hasAttribute('data-hover-card-popup')
        || el.hasAttribute('data-select-popup')
        || el.hasAttribute('data-radix-focus-guard')
        || (el.id && el.id.startsWith('headlessui-portal'))
      )) {
        return true;
      }
      const role = el.getAttribute ? (el.getAttribute('role') || '') : '';
      if (/^(dialog|alertdialog|menu|tooltip)$/i.test(role)) {
        if (!el.querySelector || !el.querySelector('textarea, [contenteditable="true"]')) return true;
      }
      if (el.closest) {
        const portalHit = el.closest(NATIVE_PORTAL_SEL);
        if (portalHit && !isModOwnedNode(portalHit)) return true;
        const roleHit = el.closest(NATIVE_OVERLAY_ROLE_SEL);
        if (roleHit && !isModOwnedNode(roleHit) && (!roleHit.contains || !milkSidebarEl || !roleHit.contains(milkSidebarEl))) {
          return true;
        }
      }
    } catch (_) {}
    return false;
  }

  function hasOpenNativeOverlay() {
    try {
      if (!document.body || typeof document.body.querySelectorAll !== 'function') return false;
      const nodes = document.body.querySelectorAll('[role="alertdialog"], [data-radix-popper-content-wrapper], [role="dialog"]');
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        if (!n || isModOwnedNode(n)) continue;
        if (n.classList && n.classList.contains('agy-milk-overview-card')) continue;
        if (milkSidebarEl && n.contains && n.contains(milkSidebarEl)) continue;
        const st = window.getComputedStyle(n);
        if (!st || st.display === 'none' || st.visibility === 'hidden' || parseFloat(st.opacity || '1') <= 0.01) continue;
        const isPopper = n.hasAttribute && n.hasAttribute('data-radix-popper-content-wrapper');
        const isAlert = n.getAttribute && n.getAttribute('role') === 'alertdialog';
        const isFixedDialog = st.position === 'fixed' || (n.parentElement && n.parentElement === document.body);
        if (!isPopper && !isAlert && !isFixedDialog) continue;
        const r = typeof n.getBoundingClientRect === 'function' ? n.getBoundingClientRect() : null;
        if (r && r.width >= 24 && r.height >= 20) return true;
      }
    } catch (_) {}
    return false;
  }

  const OVERVIEW_PANEL_CSS = `
      html body .agy-milk-overview-card,
      .agy-milk-overview-card {
        background-color: rgba(11, 10, 17, 0.93) !important;
        background-image: linear-gradient(170deg, rgba(var(--agy-accent-rgb, 198, 52, 60), 0.12) 0%, rgba(11, 10, 17, 0.92) 48%, rgba(8, 8, 14, 0.96) 100%) !important;
        backdrop-filter: blur(10px);
        -webkit-backdrop-filter: blur(10px);
        border: 1px solid rgba(var(--agy-accent-rgb, 198, 52, 60), 0.46) !important;
        border-radius: 6px !important;
        box-shadow: 0 14px 34px rgba(0, 0, 0, 0.68), inset 0 1px 0 rgba(248, 224, 192, 0.06) !important;
        scrollbar-width: thin;
        scrollbar-color: rgba(var(--agy-accent-rgb, 198, 52, 60), 0.36) transparent;
        transition: border-color 0.35s ease, box-shadow 0.35s ease, background-color 0.3s ease;
      }
      .agy-milk-overview-card * {
        scrollbar-width: thin;
        scrollbar-color: rgba(var(--agy-accent-rgb, 198, 52, 60), 0.36) transparent;
      }
      .agy-milk-overview-card > div:not([role="button"]),
      .agy-milk-overview-card > div > div:not([role="button"]),
      .agy-milk-overview-inner-bg {
        background-color: transparent !important;
        box-shadow: none !important;
      }
      .agy-milk-overview-sep,
      .agy-milk-overview-card hr,
      .agy-milk-overview-card [class*="border-t"],
      .agy-milk-overview-card [class*="border-b"] {
        border-color: rgba(var(--agy-accent-rgb, 198, 52, 60), 0.26) !important;
      }
      .agy-milk-overview-line {
        background-color: rgba(var(--agy-accent-rgb, 198, 52, 60), 0.26) !important;
      }
      .agy-milk-overview-card button,
      .agy-milk-overview-card [role="button"],
      .agy-milk-overview-card [role="menuitem"],
      .agy-milk-overview-card [class*="cursor-pointer"],
      .agy-milk-overview-card a {
        transition: background-color 0.15s ease, color 0.15s ease, border-color 0.2s ease;
      }
      .agy-milk-overview-card button:hover,
      .agy-milk-overview-card [role="button"]:hover,
      .agy-milk-overview-card [role="menuitem"]:hover,
      .agy-milk-overview-card [class*="cursor-pointer"]:hover,
      .agy-milk-overview-card a:hover {
        background-color: rgba(var(--agy-accent-rgb, 198, 52, 60), 0.18) !important;
      }
      .agy-milk-overview-card :is(button, a, [role="button"], [tabindex]):focus-visible {
        outline: 2px solid rgb(var(--agy-secondary-rgb, 248, 224, 192)) !important;
        outline-offset: 2px !important;
      }
      .agy-milk-overview-badge {
        background-color: rgba(var(--agy-accent-rgb, 198, 52, 60), 0.26) !important;
        border: 1px solid rgba(var(--agy-accent-bright-rgb, 255, 68, 82), 0.44) !important;
        border-radius: 4px !important;
        font-family: var(--agy-font-mono, "Cascadia Mono", Consolas, monospace) !important;
        font-variant-numeric: tabular-nums !important;
        color: rgb(var(--agy-secondary-rgb, 248, 224, 192)) !important;
      }
  `;

  function ensureMilkThemeStyles() {
    if (!document.documentElement || !document.documentElement.style || !document.documentElement.style.getPropertyValue || !document.documentElement.style.getPropertyValue('--agy-accent-rgb')) {
      applyDynamicPalette(currentDynamicPalette);
    } else {
      syncSurfaceThemeClass();
    }
    let style = document.getElementById('antigravity-milk-style');
    if (!style) {
      style = document.createElement('style');
      style.id = 'antigravity-milk-style';
      (document.head || document.documentElement || document.body).appendChild(style);
    }
    const nextCss = `
      :root {
        --agy-font-mono: "Cascadia Mono", "JetBrains Mono", Consolas, ui-monospace, SFMono-Regular, Menlo, monospace;
        --agy-surface-panel: rgba(11, 12, 19, 0.97);
        --agy-surface-card: rgba(16, 17, 26, 0.94);
        --agy-surface-subtle: rgba(248, 224, 192, 0.05);
        --agy-border-structural: rgba(var(--agy-accent-rgb, 198, 52, 60), 0.44);
        --agy-border-subtle: rgba(248, 224, 192, 0.14);
        --agy-border-hairline: rgba(248, 224, 192, 0.10);
        --agy-text-primary: #f8f0e8;
        --agy-text-secondary: rgba(248, 240, 232, 0.88);
        --agy-text-muted: rgba(248, 224, 192, 0.78);
      }
      :root.agy-light-surface {
        --agy-surface-panel: rgba(252, 250, 248, 0.98);
        --agy-surface-card: rgba(244, 240, 237, 0.96);
        --agy-surface-subtle: rgba(0, 0, 0, 0.05);
        --agy-border-structural: rgba(24, 24, 27, 0.18);
        --agy-border-subtle: rgba(0, 0, 0, 0.14);
        --agy-border-hairline: rgba(0, 0, 0, 0.09);
        --agy-text-primary: #18181b;
        --agy-text-secondary: #27272a;
        --agy-text-muted: #52525b;
      }
      :root.agy-light-surface .agy-wp-menu-chip.is-active,
      :root.agy-light-surface .agy-wp-menu-pill.is-on {
        background: rgba(var(--agy-accent-rgb, 198, 52, 60), 0.90);
        border-color: rgba(var(--agy-accent-rgb, 198, 52, 60), 1);
        color: #ffffff;
      }
      .agy-mono {
        font-family: var(--agy-font-mono, "Cascadia Mono", Consolas, monospace);
        font-variant-numeric: tabular-nums;
      }
      @keyframes agy-milk-input-pulse {
        0%, 100% {
          border-color: rgba(var(--agy-accent-bright-rgb, 255, 68, 82), 0.52);
          box-shadow: 0 6px 18px rgba(0, 0, 0, 0.45);
        }
        50% {
          border-color: rgba(var(--agy-accent-bright-rgb, 255, 68, 82), 0.92);
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.62);
        }
      }
      ::selection {
        background: rgba(var(--agy-accent-rgb, 198, 52, 60), 0.38) !important;
        color: #fbf2ea !important;
      }
      * {
        scrollbar-width: thin;
        scrollbar-color: rgba(var(--agy-accent-rgb, 198, 52, 60), 0.36) transparent;
      }
      ::-webkit-scrollbar {
        width: 6px;
        height: 6px;
      }
      ::-webkit-scrollbar-track {
        background: transparent;
      }
      ::-webkit-scrollbar-thumb {
        background: rgba(var(--agy-accent-rgb, 198, 52, 60), 0.36);
        border-radius: 9999px;
      }
      ::-webkit-scrollbar-thumb:hover {
        background: rgba(var(--agy-accent-bright-rgb, 255, 68, 82), 0.65);
      }
      .agy-milk-dialog-box {
        background-color: rgba(10, 11, 18, 0.92) !important;
        border: 1px solid rgba(var(--agy-accent-rgb, 198, 52, 60), 0.38) !important;
        border-radius: 6px !important;
        padding: 14px 20px !important;
        box-sizing: border-box !important;
        min-width: 0 !important;
        overflow-x: clip !important;
        box-shadow: 0 8px 26px rgba(0, 0, 0, 0.54) !important;
        transition: border-color 0.35s ease, box-shadow 0.35s ease;
      }
      .agy-milk-dialog-box.agy-milk-dialog-framed {
        background-color: transparent !important;
        border-color: transparent !important;
        box-shadow: none !important;
      }
      .agy-milk-scroll-feed {
        clip-path: inset(1px 0 1px 0) !important;
      }
      :root:not(.agy-theme-liquid-glass) .agy-milk-scroll-feed {
        -webkit-mask-image: linear-gradient(180deg, transparent 0px, #000 14px, #000 calc(100% - 10px), transparent 100%);
        mask-image: linear-gradient(180deg, transparent 0px, #000 14px, #000 calc(100% - 10px), transparent 100%);
      }
      #agy-milk-chat-frame {
        position: absolute;
        z-index: 1;
        pointer-events: none;
        box-sizing: border-box;
        background-color: rgba(10, 11, 18, 0.92);
        border: 1px solid rgba(var(--agy-accent-rgb, 198, 52, 60), 0.38);
        border-radius: 6px;
        box-shadow: 0 8px 26px rgba(0, 0, 0, 0.54);
        transition: border-color 0.35s ease, box-shadow 0.35s ease;
        display: none;
      }
      .agy-milk-table-wrap {
        width: 100% !important;
        max-width: 100% !important;
        min-width: 0 !important;
        margin-left: 0 !important;
        margin-right: 0 !important;
        margin-inline: 0 !important;
        left: auto !important;
        right: auto !important;
        transform: none !important;
        box-sizing: border-box !important;
      }
      .agy-milk-table-scroll {
        width: 100% !important;
        max-width: 100% !important;
        min-width: 0 !important;
        overflow-x: auto !important;
        box-sizing: border-box !important;
      }
      .agy-milk-dialog-box table,
      .agy-milk-dialog-box [role="table"],
      .agy-milk-table {
        width: 100% !important;
        max-width: 100% !important;
        min-width: 0 !important;
        margin-left: 0 !important;
        margin-right: 0 !important;
        margin-inline: 0 !important;
        left: auto !important;
        right: auto !important;
        transform: none !important;
        box-sizing: border-box !important;
      }
      .agy-milk-dialog-box th,
      .agy-milk-dialog-box td {
        overflow-wrap: anywhere !important;
        word-break: break-word !important;
        white-space: normal !important;
      }
      .agy-milk-dialog-box th code,
      .agy-milk-dialog-box td code {
        white-space: pre-wrap !important;
        overflow-wrap: anywhere !important;
        word-break: break-word !important;
      }
      :root:not(.agy-theme-liquid-glass) .agy-milk-dialog-box,
      :root:not(.agy-theme-liquid-glass) .agy-milk-side-panel {
        color: #d8d5de;
      }
      :root:not(.agy-theme-liquid-glass) .agy-milk-dialog-box :is(p, li, blockquote, td, dd),
      :root:not(.agy-theme-liquid-glass) .agy-milk-side-panel :is(p, li, blockquote, td, dd) {
        color: #d8d5de !important;
      }
      :root:not(.agy-theme-liquid-glass) .agy-milk-dialog-box :is(h1, h2, h3, h4, strong, b, th),
      :root:not(.agy-theme-liquid-glass) .agy-milk-side-panel :is(h1, h2, h3, h4, strong, b, th) {
        color: #ebe8f0 !important;
      }
      :root:not(.agy-theme-liquid-glass) .agy-milk-side-panel {
        background-color: rgba(10, 10, 16, 0.96) !important;
        border-left: 1px solid rgba(var(--agy-accent-rgb, 198, 52, 60), 0.28) !important;
      }
      .agy-milk-dialog-box pre,
      :root:not(.agy-theme-liquid-glass) .agy-milk-side-panel pre {
        background-color: rgba(13, 13, 19, 0.94) !important;
        background-image: none !important;
        border: 1px solid rgba(255, 255, 255, 0.10) !important;
        border-radius: 6px !important;
        color: #e2dfd8 !important;
      }
      :root:not(.agy-theme-liquid-glass) .agy-milk-dialog-box pre > div,
      :root:not(.agy-theme-liquid-glass) .agy-milk-dialog-box pre code,
      :root:not(.agy-theme-liquid-glass) .agy-milk-dialog-box pre .shiki,
      :root:not(.agy-theme-liquid-glass) .agy-milk-dialog-box pre .hljs,
      :root:not(.agy-theme-liquid-glass) .agy-milk-side-panel pre > div,
      :root:not(.agy-theme-liquid-glass) .agy-milk-side-panel pre code,
      :root:not(.agy-theme-liquid-glass) .agy-milk-side-panel pre .shiki,
      :root:not(.agy-theme-liquid-glass) .agy-milk-side-panel pre .hljs {
        background-color: transparent !important;
        background-image: none !important;
      }
      :root:not(.agy-theme-liquid-glass) .agy-milk-code-wrap {
        background-color: rgba(13, 13, 19, 0.94) !important;
        background-image: none !important;
        border: 1px solid rgba(255, 255, 255, 0.10) !important;
        border-radius: 6px !important;
        overflow: hidden;
      }
      :root:not(.agy-theme-liquid-glass) .agy-milk-code-wrap > div:first-child:not(:has(pre)) {
        background-color: rgba(20, 20, 28, 0.94) !important;
        border-bottom: 1px solid rgba(255, 255, 255, 0.08) !important;
        color: rgba(220, 217, 226, 0.82) !important;
      }
      :root:not(.agy-theme-liquid-glass) .agy-milk-code-wrap pre {
        border: none !important;
        border-radius: 0 !important;
        background-color: transparent !important;
      }
      :root:not(.agy-theme-liquid-glass) .agy-milk-code-bg-fix {
        background-color: rgba(230, 179, 190, 0.09) !important;
      }
      :root:not(.agy-theme-liquid-glass) .agy-milk-code-tok-soft {
        color: #e6b3be !important;
      }
      .agy-milk-dialog-box :not(pre) > code,
      :root:not(.agy-theme-liquid-glass) .agy-milk-side-panel :not(pre) > code {
        background-color: rgba(255, 255, 255, 0.065) !important;
        color: #e6b3be !important;
        border: 1px solid rgba(230, 179, 190, 0.15) !important;
        border-radius: 4px !important;
        padding: 1px 5px !important;
        font-weight: 500 !important;
      }
      :root:not(.agy-theme-liquid-glass) .agy-milk-dialog-box :not(pre) > code *,
      :root:not(.agy-theme-liquid-glass) .agy-milk-side-panel :not(pre) > code * {
        color: inherit !important;
        background-color: transparent !important;
      }
      :root:not(.agy-theme-liquid-glass) .agy-milk-dialog-box a,
      :root:not(.agy-theme-liquid-glass) .agy-milk-side-panel a,
      :root:not(.agy-theme-liquid-glass) .agy-milk-link-soft {
        color: #d49ba3 !important;
        text-decoration-color: rgba(212, 155, 163, 0.38) !important;
      }
      :root:not(.agy-theme-liquid-glass) .agy-milk-dialog-box a *,
      :root:not(.agy-theme-liquid-glass) .agy-milk-side-panel a * {
        color: inherit !important;
      }
      :root:not(.agy-theme-liquid-glass) .agy-milk-dialog-box a:hover,
      :root:not(.agy-theme-liquid-glass) .agy-milk-side-panel a:hover,
      :root:not(.agy-theme-liquid-glass) .agy-milk-link-soft:hover {
        color: #ecc0c7 !important;
        text-decoration-color: rgba(236, 192, 199, 0.72) !important;
      }
      .agy-win-ctrl-group {
        display: inline-flex !important;
        align-items: stretch !important;
        gap: 0 !important;
        padding-right: 0 !important;
        margin-right: 0 !important;
        flex-shrink: 0 !important;
      }
      .agy-win-ctrl-btn {
        min-width: 46px !important;
        width: 46px !important;
        height: 34px !important;
        padding: 0 !important;
        display: inline-flex !important;
        align-items: center !important;
        justify-content: center !important;
        border-radius: 0 !important;
        -webkit-app-region: no-drag !important;
        transition: background-color 0.14s ease, color 0.14s ease !important;
      }
      .agy-win-ctrl-btn svg {
        width: 14px !important;
        height: 14px !important;
      }
      .agy-win-ctrl-btn:hover {
        background-color: rgba(255, 255, 255, 0.10) !important;
        color: #ffffff !important;
      }
      .agy-win-ctrl-btn.agy-win-ctrl-close:hover {
        background-color: #c42b1c !important;
        color: #ffffff !important;
      }
      :root:not(.agy-theme-liquid-glass) .agy-milk-send-btn,
      :root:not(.agy-theme-liquid-glass) .agy-milk-input-box button[aria-label*="Send" i]:not([disabled]),
      :root:not(.agy-theme-liquid-glass) .agy-milk-input-box button[title*="Send" i]:not([disabled]),
      :root:not(.agy-theme-liquid-glass) .agy-milk-input-box button[type="submit"]:not([disabled]),
      :root:not(.agy-theme-liquid-glass) .agy-milk-input-box [data-testid*="send" i]:not([disabled]),
      :root:not(.agy-theme-liquid-glass) .agy-milk-input-box button[class*="bg-blue" i]:not([disabled]),
      :root:not(.agy-theme-liquid-glass) .agy-milk-input-box button[class*="bg-sky" i]:not([disabled]) {
        background: linear-gradient(145deg, rgb(var(--agy-accent-bright-rgb, 255, 68, 82)) 0%, rgb(var(--agy-accent-rgb, 198, 52, 60)) 100%) !important;
        background-color: rgb(var(--agy-accent-rgb, 198, 52, 60)) !important;
        color: #fff8f4 !important;
        border: 1px solid rgba(248, 224, 192, 0.24) !important;
        box-shadow: 0 3px 12px rgba(var(--agy-accent-rgb, 198, 52, 60), 0.45) !important;
        transition: filter 0.15s ease, transform 0.12s ease, box-shadow 0.18s ease !important;
      }
      :root:not(.agy-theme-liquid-glass) .agy-milk-send-btn:hover,
      :root:not(.agy-theme-liquid-glass) .agy-milk-input-box button[aria-label*="Send" i]:not([disabled]):hover,
      :root:not(.agy-theme-liquid-glass) .agy-milk-input-box button[title*="Send" i]:not([disabled]):hover,
      :root:not(.agy-theme-liquid-glass) .agy-milk-input-box button[type="submit"]:not([disabled]):hover,
      :root:not(.agy-theme-liquid-glass) .agy-milk-input-box [data-testid*="send" i]:not([disabled]):hover,
      :root:not(.agy-theme-liquid-glass) .agy-milk-input-box button[class*="bg-blue" i]:not([disabled]):hover,
      :root:not(.agy-theme-liquid-glass) .agy-milk-input-box button[class*="bg-sky" i]:not([disabled]):hover {
        filter: brightness(1.12);
        box-shadow: 0 4px 16px rgba(var(--agy-accent-bright-rgb, 255, 68, 82), 0.58) !important;
      }
      :root:not(.agy-theme-liquid-glass) .agy-milk-send-btn svg {
        color: #fff8f4 !important;
      }
      :root:not(.agy-theme-liquid-glass) .agy-milk-input-meta-bar {
        background-color: rgba(10, 11, 18, 0.74) !important;
        backdrop-filter: blur(8px);
        -webkit-backdrop-filter: blur(8px);
        border: 1px solid rgba(var(--agy-accent-rgb, 198, 52, 60), 0.24) !important;
        border-radius: 6px !important;
        padding: 2px 8px !important;
        width: fit-content !important;
        margin-bottom: 5px !important;
      }
      .agy-milk-input-box:not(.agy-milk-input-shell),
      .agy-milk-input-surface {
        background-color: rgba(10, 11, 18, 0.93) !important;
        background-image: none !important;
        backdrop-filter: blur(8px);
        -webkit-backdrop-filter: blur(8px);
        border: 1px solid rgba(var(--agy-accent-rgb, 198, 52, 60), 0.48) !important;
        border-color: rgba(var(--agy-accent-rgb, 198, 52, 60), 0.48) !important;
        transition: border-color 0.35s ease, box-shadow 0.35s ease;
      }
      .agy-milk-input-box.agy-milk-input-shell {
        background-color: transparent !important;
        background-image: none !important;
        border-color: transparent !important;
        box-shadow: none !important;
        backdrop-filter: none !important;
        -webkit-backdrop-filter: none !important;
      }
      .agy-milk-input-inner-clear {
        background-color: transparent !important;
        background-image: none !important;
        border-color: transparent !important;
        box-shadow: none !important;
      }
      .agy-milk-input-box:not(.agy-milk-input-shell):focus-within,
      .agy-milk-input-surface:focus-within {
        border-color: rgba(var(--agy-accent-bright-rgb, 255, 68, 82), 0.78) !important;
      }
      .agy-milk-input-box.agy-milk-thinking:not(.agy-milk-input-shell),
      .agy-milk-input-box.agy-milk-thinking .agy-milk-input-surface {
        animation: agy-milk-input-pulse 1.8s ease-in-out infinite !important;
      }
      [role="menu"],
      [role="listbox"],
      [role="tooltip"],
      [data-radix-popper-content-wrapper] > [role="dialog"],
      [data-radix-popper-content-wrapper] > div,
      .monaco-menu-container,
      .monaco-hover,
      .quick-input-widget,
      .monaco-dialog-box {
        background-color: var(--agy-surface-panel, rgba(11, 12, 19, 0.97)) !important;
        color: var(--agy-text-primary, #f8f0e8) !important;
        border: 1px solid var(--agy-border-structural, rgba(248, 224, 192, 0.20)) !important;
        box-shadow: 0 12px 32px rgba(0, 0, 0, 0.68) !important;
      }
      .agy-milk-sidebar {
        background-color: rgba(10, 10, 15, 0.90) !important;
        background-image: linear-gradient(180deg, rgba(var(--agy-accent-rgb, 198, 52, 60), 0.12) 0%, rgba(12, 10, 16, 0.86) 30%, rgba(8, 8, 13, 0.95) 100%) !important;
        backdrop-filter: blur(12px);
        -webkit-backdrop-filter: blur(12px);
        border-right: 1px solid rgba(var(--agy-accent-rgb, 198, 52, 60), 0.36) !important;
        box-shadow: inset -1px 0 0 rgba(var(--agy-accent-bright-rgb, 255, 68, 82), 0.10), 6px 0 24px rgba(0, 0, 0, 0.44);
        transition: border-color 0.45s ease, background-color 0.35s ease;
      }
      .agy-milk-sidebar > div,
      .agy-milk-sidebar > nav {
        background-color: transparent !important;
      }
      .agy-milk-sidebar button[aria-label*="New Conversation"],
      .agy-milk-sidebar a[href="/"] {
        border: 1px solid rgba(var(--agy-accent-rgb, 198, 52, 60), 0.44) !important;
        border-radius: 4px !important;
        background: rgba(var(--agy-accent-rgb, 198, 52, 60), 0.15) !important;
        box-shadow: inset 0 1px 0 rgba(248, 224, 192, 0.06);
      }
      .agy-milk-sidebar button[aria-label*="New Conversation"]:hover,
      .agy-milk-sidebar a[href="/"]:hover {
        border-color: rgba(var(--agy-accent-bright-rgb, 255, 68, 82), 0.78) !important;
        background: rgba(var(--agy-accent-rgb, 198, 52, 60), 0.26) !important;
      }
      .agy-milk-sidebar a,
      .agy-milk-sidebar button {
        transition: background-color 0.18s ease, border-color 0.25s ease, box-shadow 0.2s ease;
      }
      .agy-milk-sidebar a:hover,
      .agy-milk-sidebar button:hover {
        background-color: rgba(var(--agy-accent-rgb, 198, 52, 60), 0.13) !important;
      }
      .agy-milk-sidebar-active {
        border: 1px solid rgba(var(--agy-accent-bright-rgb, 255, 68, 82), 0.56) !important;
        border-radius: 4px !important;
        background-color: rgba(var(--agy-accent-rgb, 198, 52, 60), 0.22) !important;
        box-shadow: 0 2px 10px rgba(0, 0, 0, 0.34) !important;
      }
      .agy-milk-sidebar div:has(> button + button):not(:has(a)),
      .agy-milk-sidebar div:has(> [role="button"] + [role="button"]):not(:has(a)),
      .agy-milk-sidebar div:has(> span > button):not(:has(a)),
      .agy-milk-sidebar [class*="absolute"]:has(svg):not(:has(a)),
      .agy-milk-sidebar a > div:has(svg):not(:first-child),
      .agy-milk-sidebar button > div:has(svg):not(:first-child),
      .agy-milk-sidebar-actions-clear,
      .agy-milk-sidebar-actions-clear > * {
        background-color: transparent !important;
        background-image: none !important;
      }
      .agy-milk-header {
        background-color: rgba(11, 10, 16, 0.90) !important;
        background-image: linear-gradient(90deg, rgba(var(--agy-accent-rgb, 198, 52, 60), 0.12) 0%, rgba(12, 10, 16, 0.88) 42%, rgba(9, 9, 14, 0.94) 100%) !important;
        backdrop-filter: blur(10px);
        -webkit-backdrop-filter: blur(10px);
        border-bottom: 1px solid rgba(var(--agy-accent-rgb, 198, 52, 60), 0.34) !important;
        box-shadow: 0 4px 18px rgba(0, 0, 0, 0.36);
        transition: border-color 0.45s ease, background-color 0.35s ease;
      }
      @keyframes agy-milk-greeting-reveal {
        0% {
          opacity: 0;
          clip-path: inset(0 100% 0 0);
        }
        12% {
          opacity: 1;
        }
        100% {
          opacity: 1;
          clip-path: inset(0 0 0 0);
        }
      }
      .agy-milk-greeting {
        position: relative;
        width: max-content !important;
        max-width: min(88vw, 760px) !important;
        margin-left: auto !important;
        margin-right: auto !important;
        padding: 9px 20px !important;
        border-radius: 6px !important;
        background: rgba(10, 10, 17, 0.72) !important;
        backdrop-filter: blur(10px);
        -webkit-backdrop-filter: blur(10px);
        border: 1px solid rgba(var(--agy-accent-rgb, 198, 52, 60), 0.38) !important;
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.50) !important;
        color: rgb(var(--agy-secondary-rgb, 248, 224, 192)) !important;
        font-size: clamp(20px, 2.0vw, 27px) !important;
        line-height: 1.3 !important;
        font-weight: 500 !important;
        text-align: center !important;
        text-shadow: 0 1px 4px rgba(0, 0, 0, 0.88) !important;
        letter-spacing: 0.015em;
        transition: transform 0.26s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.2s ease, border-color 0.3s ease;
      }
      .agy-milk-greeting > * {
        font-size: inherit !important;
        line-height: inherit !important;
      }
      .agy-milk-greeting-anim {
        animation: agy-milk-greeting-reveal 0.85s cubic-bezier(0.22, 1, 0.36, 1) 1 both;
      }
      .agy-milk-greeting.agy-milk-greeting-top {
        transform: translateY(clamp(-155px, -17vh, -72px)) !important;
      }
      .agy-milk-greeting.agy-milk-greeting-center {
        transform: translateY(0) !important;
      }
      .agy-milk-greeting.agy-milk-greeting-bottom {
        transform: translateY(clamp(48px, 11vh, 105px)) !important;
      }
      .agy-milk-greeting.agy-milk-greeting-hidden {
        display: none !important;
      }
      ${OVERVIEW_PANEL_CSS}
      #antigravity-corner-dock {
        display: flex;
        align-items: center;
        gap: 8px;
        font-variant-numeric: tabular-nums;
      }
      #antigravity-token-stats-bar,
      #antigravity-swarm-modal {
        font-variant-numeric: tabular-nums;
      }
      #antigravity-wallpaper-ctrl,
      #antigravity-swarm-corner-btn {
        border-color: rgba(var(--agy-accent-rgb, 198, 52, 60), 0.48) !important;
        box-shadow: 0 4px 14px rgba(0, 0, 0, 0.52);
      }
      #antigravity-wallpaper-ctrl:hover,
      #antigravity-swarm-corner-btn:hover,
      #antigravity-token-pill:hover {
        border-color: rgba(var(--agy-accent-bright-rgb, 255, 68, 82), 0.84) !important;
      }
      #antigravity-swarm-corner-btn.has-subagents {
        background: rgba(var(--agy-accent-rgb, 198, 52, 60), 0.24) !important;
        border-color: rgba(var(--agy-accent-bright-rgb, 255, 68, 82), 0.72) !important;
        color: #f8f0e8 !important;
      }
      #antigravity-token-popover {
        position: fixed;
        bottom: 64px;
        right: 16px;
        z-index: 100020;
        width: min(312px, calc(100vw - 24px));
        max-height: calc(100vh - 96px);
        overflow-y: auto;
        padding: 11px 13px;
        border-radius: 6px;
        background: var(--agy-surface-panel, rgba(11, 12, 19, 0.97));
        border: 1px solid rgba(var(--agy-accent-rgb, 198, 52, 60), 0.50);
        box-shadow: 0 12px 32px rgba(0, 0, 0, 0.74);
        color: var(--agy-text-primary, #f8f0e8);
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        font-size: 12px;
        font-variant-numeric: tabular-nums;
        user-select: none;
        box-sizing: border-box;
      }
      .agy-pop-metric-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 6px 12px;
        padding: 6px 0 8px;
        margin-bottom: 8px;
        border-top: 1px solid var(--agy-border-hairline, rgba(248, 224, 192, 0.10));
        border-bottom: 1px solid var(--agy-border-hairline, rgba(248, 224, 192, 0.10));
      }
      .agy-pop-metric-grid.cols-3 {
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 6px 8px;
      }
      .agy-pop-metric-cell {
        display: flex;
        flex-direction: column;
        gap: 1px;
        min-width: 0;
      }
      .agy-pop-stat-lbl {
        font-size: 12px;
        color: var(--agy-text-muted, rgba(248, 224, 192, 0.78));
      }
      .agy-pop-stat-val {
        font-family: var(--agy-font-mono, "Cascadia Mono", Consolas, monospace);
        font-variant-numeric: tabular-nums;
        font-size: 12.5px;
        font-weight: 600;
        color: var(--agy-text-primary, #f8f0e8);
      }
      .agy-pop-sub-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        width: 100%;
        padding: 5px 8px;
        border-radius: 4px;
        border: 1px solid var(--agy-border-hairline, rgba(248, 224, 192, 0.10));
        background: var(--agy-surface-subtle, rgba(248, 224, 192, 0.04));
        color: var(--agy-text-primary, #f8f0e8);
        font-size: 12px;
        cursor: pointer;
        text-align: left;
        transition: background 0.15s ease, border-color 0.15s ease;
      }
      .agy-pop-sub-row:hover {
        background: rgba(var(--agy-accent-rgb, 198, 52, 60), 0.18);
        border-color: rgba(var(--agy-accent-bright-rgb, 255, 68, 82), 0.55);
      }
      .agy-pop-sub-row.is-warn {
        border-color: rgba(245, 158, 11, 0.45);
        background: rgba(245, 158, 11, 0.10);
      }
      .agy-pop-tool-chip {
        padding: 2px 7px;
        border-radius: 4px;
        font-size: 12px;
        background: var(--agy-surface-subtle, rgba(248, 224, 192, 0.06));
        border: 1px solid var(--agy-border-hairline, rgba(248, 224, 192, 0.10));
        color: var(--agy-text-secondary, rgba(248, 240, 232, 0.88));
      }
      @keyframes agy-swarm-flow {
        to { stroke-dashoffset: -16; }
      }
      @keyframes agy-swarm-pulse {
        0%, 100% { opacity: 0.35; transform: scale(1); }
        50% { opacity: 0.95; transform: scale(1.06); }
      }
      .agy-swarm-edge-active {
        stroke-dasharray: 4 4;
        animation: agy-swarm-flow 0.7s linear infinite;
      }
      .agy-swarm-node-pulse {
        transform-box: fill-box;
        transform-origin: center;
        animation: agy-swarm-pulse 1.5s ease-in-out infinite;
      }
      .agy-wp-slider {
        -webkit-appearance: none;
        appearance: none;
        width: 100%;
        height: 4px;
        border-radius: 2px;
        background: linear-gradient(
          to right,
          rgb(var(--agy-accent-bright-rgb, 255, 68, 82)) 0%,
          rgb(var(--agy-accent-bright-rgb, 255, 68, 82)) var(--agy-slider-pct, 100%),
          var(--agy-border-subtle, rgba(248, 224, 192, 0.18)) var(--agy-slider-pct, 100%)
        );
        cursor: pointer;
      }
      .agy-wp-slider::-webkit-slider-thumb {
        -webkit-appearance: none;
        appearance: none;
        width: 12px;
        height: 12px;
        border-radius: 2px;
        background: rgb(var(--agy-accent-bright-rgb, 255, 68, 82));
        border: 1.5px solid #f8f0e8;
        cursor: pointer;
      }
      #antigravity-wallpaper-menu {
        position: absolute;
        bottom: 52px;
        right: 16px;
        z-index: 10000;
        width: min(416px, calc(100vw - 24px));
        max-height: calc(100vh - 80px);
        overflow-y: auto;
        padding: 14px 16px;
        border-radius: 6px;
        background: var(--agy-surface-panel, rgba(11, 12, 19, 0.97));
        border: 1px solid rgba(var(--agy-accent-rgb, 198, 52, 60), 0.50);
        box-shadow: 0 14px 36px rgba(0, 0, 0, 0.76);
        color: var(--agy-text-primary, #f8f0e8);
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        font-size: 12px;
        font-variant-numeric: tabular-nums;
        user-select: none;
        box-sizing: border-box;
      }
      .agy-wp-tabs {
        display: flex;
        gap: 6px;
        margin-bottom: 10px;
        padding-bottom: 8px;
        border-bottom: 1px solid var(--agy-border-hairline, rgba(248, 224, 192, 0.10));
      }
      .agy-wp-thumb-grid {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 8px;
        margin-bottom: 10px;
        padding-bottom: 10px;
        border-bottom: 1px solid var(--agy-border-hairline, rgba(248, 224, 192, 0.10));
      }
      .agy-wp-thumb-btn {
        position: relative;
        appearance: none;
        -webkit-appearance: none;
        width: 100%;
        aspect-ratio: 16 / 9;
        padding: 0;
        margin: 0;
        border-radius: 4px;
        overflow: hidden;
        border: 1px solid rgba(var(--agy-accent-rgb, 198, 52, 60), 0.28);
        background: rgba(16, 17, 26, 0.92);
        color: rgba(248, 240, 232, 0.85);
        cursor: pointer;
        display: block;
        transition: border-color 0.15s ease, transform 0.12s ease, box-shadow 0.15s ease, opacity 0.15s ease;
      }
      .agy-wp-thumb-btn:hover {
        border-color: rgba(var(--agy-accent-bright-rgb, 255, 68, 82), 0.76);
        transform: translateY(-1px);
      }
      .agy-wp-thumb-btn.is-active {
        border-color: rgba(var(--agy-accent-bright-rgb, 255, 68, 82), 0.96);
        box-shadow: 0 0 0 1px rgba(var(--agy-accent-bright-rgb, 255, 68, 82), 0.65), 0 4px 10px rgba(0, 0, 0, 0.45);
      }
      .agy-wp-thumb-btn.is-locked:not(.is-active) {
        cursor: not-allowed;
        transform: none;
      }
      .agy-wp-thumb-btn.is-locked:not(.is-active) .agy-wp-thumb-img,
      .agy-wp-thumb-btn.is-locked:not(.is-active) .agy-wp-thumb-fallback {
        opacity: 0.42;
        filter: grayscale(0.28);
      }
      .agy-wp-thumb-btn.is-locked:not(.is-active):hover {
        border-color: rgba(248, 224, 192, 0.22);
        transform: none;
      }
      .agy-wp-thumb-img {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        max-width: none;
        max-height: none;
        object-fit: cover;
        display: block;
        z-index: 1;
        opacity: 1;
        pointer-events: none;
      }
      .agy-wp-thumb-fallback {
        position: absolute;
        inset: 0;
        z-index: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        font-family: var(--agy-font-mono, "Cascadia Mono", Consolas, monospace);
        font-size: 12px;
        font-weight: 700;
        color: rgba(248, 240, 232, 0.68);
        background: rgba(14, 15, 24, 0.94);
        pointer-events: none;
      }
      .agy-wp-thumb-idx {
        position: absolute;
        left: 4px;
        bottom: 4px;
        z-index: 2;
        display: inline-flex;
        align-items: center;
        gap: 3px;
        padding: 1px 5px;
        border-radius: 3px;
        background: rgba(8, 8, 12, 0.88);
        color: #f8f0e8;
        font-family: var(--agy-font-mono, "Cascadia Mono", Consolas, monospace);
        font-size: 12px;
        font-weight: 700;
        line-height: 14px;
        pointer-events: none;
      }
      .agy-wp-thumb-pins {
        position: absolute;
        top: 4px;
        right: 4px;
        z-index: 2;
        padding: 1px 5px;
        border-radius: 3px;
        background: rgba(var(--agy-accent-rgb, 198, 52, 60), 0.95);
        border: 1px solid rgba(255, 204, 204, 0.50);
        color: #ffffff;
        font-family: var(--agy-font-mono, "Cascadia Mono", Consolas, monospace);
        font-size: 12px;
        font-weight: 800;
        line-height: 14px;
        letter-spacing: 0.02em;
        pointer-events: none;
      }
      .agy-wp-lock-note {
        margin: 0 0 8px;
        padding: 5px 8px;
        border-radius: 4px;
        background: rgba(var(--agy-accent-rgb, 198, 52, 60), 0.20);
        border: 1px solid rgba(var(--agy-accent-bright-rgb, 255, 68, 82), 0.48);
        color: #ffe2e2;
        font-size: 12px;
        line-height: 1.35;
      }
      @keyframes agyWpLockPulse {
        0%, 100% { box-shadow: 0 0 0 0 rgba(255, 68, 82, 0.75); }
        50% { box-shadow: 0 0 0 4px rgba(255, 68, 82, 0.25); }
      }
      .agy-wp-menu-chip.is-lock-pulse {
        animation: agyWpLockPulse 0.45s ease 2;
        border-color: rgba(255, 130, 138, 0.95) !important;
      }
      .agy-wp-menu-chip {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 4px;
        padding: 4px 9px;
        border-radius: 4px;
        border: 1px solid var(--agy-border-subtle, rgba(248, 224, 192, 0.14));
        background: var(--agy-surface-subtle, rgba(248, 224, 192, 0.05));
        color: var(--agy-text-secondary, rgba(248, 240, 232, 0.88));
        font-size: 12px;
        font-weight: 600;
        cursor: pointer;
        transition: background 0.15s ease, border-color 0.15s ease, color 0.15s ease;
      }
      .agy-wp-menu-chip:hover {
        background: rgba(var(--agy-accent-rgb, 198, 52, 60), 0.22);
        border-color: rgba(var(--agy-accent-bright-rgb, 255, 68, 82), 0.65);
        color: var(--agy-text-primary, #ffffff);
      }
      .agy-wp-menu-chip.is-active {
        background: rgba(var(--agy-accent-rgb, 198, 52, 60), 0.36);
        border-color: rgba(var(--agy-accent-bright-rgb, 255, 68, 82), 0.92);
        color: #ffffff;
      }
      .agy-wp-menu-toggle {
        display: flex;
        align-items: center;
        justify-content: space-between;
        width: 100%;
        padding: 5px 7px;
        border: none;
        border-radius: 4px;
        background: transparent;
        color: var(--agy-text-secondary, rgba(248, 240, 232, 0.90));
        font-size: 12px;
        cursor: pointer;
        text-align: left;
        transition: background 0.15s ease;
      }
      .agy-wp-menu-toggle:hover {
        background: var(--agy-surface-subtle, rgba(248, 224, 192, 0.06));
      }
      .agy-wp-menu-pill {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        padding: 2px 7px;
        border-radius: 4px;
        font-family: var(--agy-font-mono, "Cascadia Mono", Consolas, monospace);
        font-variant-numeric: tabular-nums;
        font-size: 12px;
        font-weight: 700;
        letter-spacing: 0.02em;
      }
      .agy-wp-menu-pill.is-on {
        background: rgba(var(--agy-accent-rgb, 198, 52, 60), 0.34);
        border: 1px solid rgba(var(--agy-accent-bright-rgb, 255, 68, 82), 0.72);
        color: rgb(var(--agy-secondary-rgb, 248, 224, 192));
      }
      .agy-wp-menu-pill.is-off {
        background: var(--agy-surface-subtle, rgba(248, 224, 192, 0.06));
        border: 1px solid var(--agy-border-subtle, rgba(248, 224, 192, 0.16));
        color: var(--agy-text-muted, rgba(248, 224, 192, 0.78));
      }
      #antigravity-wallpaper-layer {
        transition: opacity 0.65s ease, filter 0.65s ease;
      }
      #antigravity-wallpaper-layer.agy-wp-sleeping {
        opacity: 0.52 !important;
        filter: brightness(0.72) saturate(0.75);
      }
      #antigravity-wp-camera {
        position: absolute;
        inset: 0;
        transform-origin: center center;
        will-change: transform;
      }
      #antigravity-wp-spotlight {
        position: absolute;
        inset: 0;
        z-index: 1;
        pointer-events: none;
        opacity: 0;
        transition: opacity 0.35s ease;
      }
      #antigravity-wp-crt {
        position: absolute;
        inset: 0;
        z-index: 3;
        pointer-events: none;
        background-image:
          repeating-linear-gradient(
            to bottom,
            rgba(255, 255, 255, 0) 0px,
            rgba(255, 255, 255, 0) 2px,
            rgba(6, 4, 10, 0.20) 3px,
            rgba(201, 59, 61, 0.03) 4px
          ),
          radial-gradient(circle at center, transparent 58%, rgba(12, 4, 10, 0.34) 100%);
        opacity: 0.55;
      }
      #antigravity-wp-fx-canvas {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        z-index: 2;
        pointer-events: none;
        display: block;
      }
      #antigravity-token-pill:focus-visible,
      #antigravity-swarm-corner-btn:focus-visible,
      #antigravity-wallpaper-ctrl:focus-visible,
      #antigravity-wallpaper-menu button:focus-visible,
      #antigravity-token-popover button:focus-visible,
      #antigravity-swarm-modal button:focus-visible,
      #antigravity-music-island:focus-visible,
      #antigravity-music-popover button:focus-visible,
      #antigravity-music-lyrics-modal button:focus-visible,
      #antigravity-music-hub-modal button:focus-visible,
      #antigravity-music-sidebar-btn:focus-visible,
      #antigravity-styles-sidebar-btn:focus-visible,
      #antigravity-styles-modal button:focus-visible,
      .agy-wp-menu-chip:focus-visible,
      .agy-wp-menu-toggle:focus-visible,
      .agy-wp-thumb-btn:focus-visible,
      .agy-pop-sub-row:focus-visible,
      .agy-wp-slider:focus-visible {
        outline: 2px solid rgb(var(--agy-secondary-rgb, 248, 224, 192)) !important;
        outline-offset: 2px !important;
      }
      /* === Antigravity Milk UI — YouTube Music Dynamic Island, Lyrics & Hub === */
      @keyframes agy-eq-bar {
        0%, 100% { transform: scaleY(0.28); }
        45% { transform: scaleY(1); }
        75% { transform: scaleY(0.55); }
      }
      @keyframes agy-music-line-in {
        0% { opacity: 0; transform: translateY(5px); filter: blur(1.5px); }
        100% { opacity: 1; transform: translateY(0); filter: blur(0); }
      }
      @keyframes agy-music-spin {
        0% { transform: rotate(0deg); }
        100% { transform: rotate(360deg); }
      }
      #antigravity-music-island {
        position: fixed;
        top: 3px;
        left: 50%;
        transform: translateX(-50%);
        z-index: 10025;
        display: inline-flex;
        align-items: center;
        gap: 9px;
        height: 34px;
        max-width: min(560px, calc(100vw - 380px));
        min-width: 248px;
        padding: 0 13px 0 5px;
        border-radius: 999px;
        background: linear-gradient(180deg, rgba(16, 14, 24, 0.94) 0%, rgba(10, 10, 17, 0.97) 100%);
        border: 1px solid rgba(var(--agy-accent-rgb, 198, 52, 60), 0.52);
        box-shadow: 0 6px 20px rgba(0, 0, 0, 0.62), inset 0 1px 0 rgba(248, 224, 192, 0.08);
        backdrop-filter: blur(12px);
        -webkit-backdrop-filter: blur(12px);
        color: var(--agy-text-primary, #f8f0e8);
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        font-size: 13px;
        cursor: pointer;
        user-select: none;
        -webkit-app-region: no-drag;
        transition: border-color 0.22s ease, box-shadow 0.25s ease, transform 0.18s ease, max-width 0.28s ease;
        box-sizing: border-box;
      }
      #antigravity-music-island:hover,
      #antigravity-music-island.is-open {
        border-color: rgba(var(--agy-accent-bright-rgb, 255, 68, 82), 0.86);
        box-shadow: 0 8px 26px rgba(0, 0, 0, 0.72), 0 0 18px rgba(var(--agy-accent-rgb, 198, 52, 60), 0.26), inset 0 1px 0 rgba(248, 224, 192, 0.12);
      }
      #antigravity-music-island.is-playing {
        border-color: rgba(var(--agy-accent-bright-rgb, 255, 68, 82), 0.68);
      }
      .agy-mi-cover-btn {
        position: relative;
        width: 24px;
        height: 24px;
        min-width: 24px;
        padding: 0;
        border: 1px solid rgba(var(--agy-accent-rgb, 198, 52, 60), 0.52);
        border-radius: 999px;
        background: rgba(var(--agy-accent-rgb, 198, 52, 60), 0.22);
        color: rgb(var(--agy-secondary-rgb, 248, 224, 192));
        display: inline-flex;
        align-items: center;
        justify-content: center;
        overflow: hidden;
        cursor: pointer;
        flex-shrink: 0;
      }
      .agy-mi-cover-btn img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
      }
      .agy-mi-cover-overlay {
        position: absolute;
        inset: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        background: rgba(8, 8, 14, 0.62);
        color: #f8f0e8;
        opacity: 0;
        transition: opacity 0.14s ease;
      }
      .agy-mi-cover-btn:hover .agy-mi-cover-overlay {
        opacity: 1;
      }
      .agy-mi-text-wrap {
        flex: 1 1 auto;
        min-width: 0;
        overflow: hidden;
        white-space: nowrap;
        text-overflow: ellipsis;
        line-height: 1.2;
        letter-spacing: 0.01em;
        color: var(--agy-text-primary, #f8f0e8);
      }
      .agy-mi-text-wrap.is-lyric {
        color: rgb(var(--agy-secondary-rgb, 248, 224, 192));
        font-weight: 500;
      }
      .agy-mi-text-wrap.is-idle {
        color: var(--agy-text-muted, rgba(248, 224, 192, 0.78));
        font-weight: 500;
      }
      .agy-mi-text-inner {
        display: inline-block;
        max-width: 100%;
        overflow: hidden;
        text-overflow: ellipsis;
        vertical-align: middle;
        animation: agy-music-line-in 0.26s ease both;
      }
      .agy-mi-eq {
        display: inline-flex;
        align-items: flex-end;
        gap: 2.5px;
        height: 14px;
        flex-shrink: 0;
        padding-left: 2px;
      }
      .agy-mi-eq span {
        width: 2.5px;
        height: 100%;
        border-radius: 2px;
        background: linear-gradient(180deg, rgb(var(--agy-secondary-rgb, 248, 224, 192)) 0%, rgb(var(--agy-accent-bright-rgb, 255, 68, 82)) 100%);
        transform-origin: bottom center;
        transform: scaleY(0.28);
        opacity: 0.55;
        transition: opacity 0.2s ease, transform 0.2s ease;
      }
      .agy-mi-eq.is-playing span {
        opacity: 0.96;
        animation: agy-eq-bar 0.85s ease-in-out infinite;
      }
      .agy-mi-eq.is-playing span:nth-child(1) { animation-duration: 0.72s; animation-delay: 0s; }
      .agy-mi-eq.is-playing span:nth-child(2) { animation-duration: 0.58s; animation-delay: 0.14s; }
      .agy-mi-eq.is-playing span:nth-child(3) { animation-duration: 0.84s; animation-delay: 0.06s; }
      .agy-mi-eq.is-playing span:nth-child(4) { animation-duration: 0.64s; animation-delay: 0.22s; }
      .agy-mi-eq.is-playing span:nth-child(5) { animation-duration: 0.78s; animation-delay: 0.10s; }
      .agy-mi-eq.is-playing span:nth-child(6) { animation-duration: 0.62s; animation-delay: 0.18s; }

      /* Minimalist Floating Mini-Player Popover under Dynamic Island */
      #antigravity-music-popover {
        position: fixed;
        top: 44px;
        left: 50%;
        transform: translateX(-50%);
        z-index: 10028;
        width: min(274px, calc(100vw - 24px));
        padding: 12px;
        border-radius: 14px;
        background: linear-gradient(175deg, rgba(18, 13, 24, 0.96) 0%, rgba(11, 11, 18, 0.98) 54%, rgba(8, 8, 14, 0.99) 100%);
        border: 1px solid rgba(var(--agy-accent-rgb, 198, 52, 60), 0.48);
        box-shadow: 0 20px 48px rgba(0, 0, 0, 0.78), inset 0 1px 0 rgba(248, 224, 192, 0.08);
        backdrop-filter: blur(22px) saturate(180%);
        -webkit-backdrop-filter: blur(22px) saturate(180%);
        color: var(--agy-text-primary, #f8f0e8);
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        font-size: 12px;
        font-variant-numeric: tabular-nums;
        user-select: none;
        -webkit-app-region: no-drag;
        box-sizing: border-box;
        display: none;
      }
      .agy-mp-cover-stage {
        position: relative;
        width: 100%;
        aspect-ratio: 1 / 1;
        border-radius: 12px;
        overflow: hidden;
        background: radial-gradient(circle at 50% 45%, rgba(var(--agy-accent-rgb, 198, 52, 60), 0.22), rgba(10, 10, 16, 0.94) 76%);
        display: flex;
        align-items: center;
        justify-content: center;
        margin-bottom: 10px;
        cursor: pointer;
      }
      .agy-mp-cover-img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
        transition: transform 0.28s ease, filter 0.22s ease;
      }
      .agy-mp-cover-stage:hover .agy-mp-cover-img {
        transform: scale(1.03);
        filter: brightness(0.76);
      }
      .agy-mp-cover-placeholder {
        width: 72px;
        height: 72px;
        border-radius: 50%;
        background: rgba(255, 255, 255, 0.08);
        border: 1px solid rgba(255, 255, 255, 0.16);
        display: flex;
        align-items: center;
        justify-content: center;
        color: rgba(255, 255, 255, 0.85);
      }
      .agy-mp-cover-hover {
        position: absolute;
        inset: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        opacity: 0;
        transition: opacity 0.18s ease;
        pointer-events: none;
      }
      .agy-mp-cover-stage:hover .agy-mp-cover-hover {
        opacity: 1;
      }
      .agy-mp-expand-orb {
        width: 44px;
        height: 44px;
        border-radius: 50%;
        background: rgba(14, 18, 28, 0.62);
        border: 1px solid rgba(255, 255, 255, 0.34);
        backdrop-filter: blur(12px);
        color: #ffffff;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 6px 20px rgba(0, 0, 0, 0.45);
      }
      .agy-mp-cover-like {
        position: absolute;
        left: 10px;
        bottom: 10px;
        width: 30px;
        height: 30px;
        border-radius: 50%;
        border: 1px solid rgba(255, 255, 255, 0.30);
        background: rgba(10, 10, 16, 0.80);
        backdrop-filter: blur(10px);
        box-shadow: 0 3px 12px rgba(0, 0, 0, 0.62);
        color: rgba(255, 255, 255, 0.92);
        display: inline-flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        opacity: 0;
        pointer-events: auto;
        transition: opacity 0.18s ease, transform 0.14s ease, color 0.15s ease;
      }
      .agy-mp-cover-stage:hover .agy-mp-cover-like,
      .agy-mp-cover-like.is-active {
        opacity: 1;
      }
      .agy-mp-cover-like:hover {
        transform: scale(1.08);
      }
      .agy-mp-cover-like.is-active {
        color: rgb(var(--agy-accent-bright-rgb, 255, 68, 82));
      }
      .agy-mp-viz-strip {
        height: 14px;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 4px;
        margin-bottom: 6px;
        pointer-events: none;
      }
      .agy-mp-viz-strip span {
        width: 5px;
        height: 100%;
        border-radius: 999px;
        background: linear-gradient(180deg, rgba(248, 240, 232, 0.92) 0%, rgba(var(--agy-accent-bright-rgb, 255, 68, 82), 0.86) 100%);
        transform-origin: center center;
        transform: scaleY(0.28);
        opacity: 0.32;
      }
      .agy-mp-viz-strip.is-playing span {
        opacity: 0.92;
        animation: agy-eq-bar 0.78s ease-in-out infinite;
      }
      .agy-mp-lyric-preview {
        margin-bottom: 10px;
        padding: 2px 4px;
        color: rgba(255, 255, 255, 0.92);
        font-size: 12px;
        font-weight: 500;
        line-height: 1.35;
        text-align: center;
        cursor: pointer;
        min-height: 18px;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
        transition: opacity 0.15s ease;
      }
      .agy-mp-lyric-preview:hover {
        opacity: 0.78;
      }
      .agy-mp-meta-row {
        display: flex;
        flex-direction: column;
        align-items: stretch;
        gap: 3px;
        margin-bottom: 8px;
      }
      .agy-mp-sub-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        min-width: 0;
      }
      .agy-mp-inst-dots {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 5px;
        height: 16px;
        vertical-align: middle;
      }
      .agy-mp-inst-dots span {
        width: 5px;
        height: 5px;
        border-radius: 50%;
        background: rgba(255, 255, 255, 0.62);
        animation: agy-inst-dot 1.5s ease-in-out infinite;
      }
      .agy-mp-inst-dots span:nth-child(2) { animation-delay: 0.22s; }
      .agy-mp-inst-dots span:nth-child(3) { animation-delay: 0.44s; }
      @keyframes agy-inst-dot {
        0%, 100% { opacity: 0.30; transform: scale(0.84); }
        50% { opacity: 0.96; transform: scale(1.12); }
      }
      .agy-mp-source-link {
        background: rgba(var(--agy-accent-rgb, 198, 52, 60), 0.16);
        border: 1px solid rgba(var(--agy-accent-rgb, 198, 52, 60), 0.38);
        border-radius: 999px;
        padding: 2px 8px;
        color: rgb(var(--agy-secondary-rgb, 248, 224, 192));
        font-size: 10.5px;
        font-weight: 600;
        cursor: pointer;
        white-space: nowrap;
        flex-shrink: 0;
        transition: background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease;
      }
      .agy-mp-source-link:hover {
        background: rgba(var(--agy-accent-rgb, 198, 52, 60), 0.30);
        border-color: rgba(var(--agy-accent-bright-rgb, 255, 68, 82), 0.78);
        color: #ffffff;
        text-decoration: none;
      }
      .agy-mp-meta-text {
        min-width: 0;
        flex: 1;
      }
      .agy-mp-title {
        font-size: 14px;
        font-weight: 700;
        color: var(--agy-text-primary, #f8f0e8);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .agy-mp-artist {
        font-size: 12px;
        color: var(--agy-text-muted, rgba(248, 224, 192, 0.72));
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        margin-top: 1px;
      }
      .agy-mp-progress-wrap {
        margin: 8px 0 10px;
      }
      .agy-mp-range {
        -webkit-appearance: none;
        appearance: none;
        width: 100%;
        height: 4px;
        border-radius: 999px;
        background: rgba(248, 224, 192, 0.16);
        outline: none;
        cursor: pointer;
        accent-color: rgb(var(--agy-accent-bright-rgb, 255, 68, 82));
      }
      .agy-mp-range::-webkit-slider-thumb {
        -webkit-appearance: none;
        appearance: none;
        width: 12px;
        height: 12px;
        border-radius: 50%;
        background: rgb(var(--agy-secondary-rgb, 248, 224, 192));
        border: 2px solid rgb(var(--agy-accent-bright-rgb, 255, 68, 82));
        box-shadow: 0 0 8px rgba(var(--agy-accent-bright-rgb, 255, 68, 82), 0.65);
        cursor: pointer;
      }
      .agy-mp-times {
        display: flex;
        justify-content: space-between;
        font-family: var(--agy-font-mono, "Cascadia Mono", Consolas, monospace);
        font-size: 10.5px;
        color: var(--agy-text-muted, rgba(248, 224, 192, 0.70));
        margin-top: 4px;
      }
      .agy-mp-controls {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 10px;
        margin-bottom: 10px;
      }
      .agy-mp-ctrl-btn {
        width: 32px;
        height: 32px;
        border-radius: 6px;
        border: 1px solid rgba(248, 224, 192, 0.12);
        background: rgba(248, 224, 192, 0.04);
        color: var(--agy-text-secondary, rgba(248, 240, 232, 0.88));
        display: inline-flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        transition: background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease, transform 0.1s ease;
      }
      .agy-mp-ctrl-btn:hover {
        background: rgba(var(--agy-accent-rgb, 198, 52, 60), 0.22);
        border-color: rgba(var(--agy-accent-bright-rgb, 255, 68, 82), 0.65);
        color: #fff;
      }
      .agy-mp-ctrl-btn:active {
        transform: scale(0.95);
      }
      .agy-mp-ctrl-btn.is-active {
        color: rgb(var(--agy-accent-bright-rgb, 255, 68, 82));
        border-color: rgba(var(--agy-accent-bright-rgb, 255, 68, 82), 0.58);
        background: rgba(var(--agy-accent-rgb, 198, 52, 60), 0.18);
      }
      .agy-mp-ctrl-btn.is-primary {
        width: 40px;
        height: 40px;
        border-radius: 50%;
        background: linear-gradient(145deg, rgb(var(--agy-accent-bright-rgb, 255, 68, 82)) 0%, rgb(var(--agy-accent-rgb, 198, 52, 60)) 100%);
        border: 1px solid rgba(248, 224, 192, 0.26);
        color: #fff;
        box-shadow: 0 4px 16px rgba(var(--agy-accent-rgb, 198, 52, 60), 0.45);
      }
      .agy-mp-ctrl-btn.is-primary:hover {
        filter: brightness(1.1);
      }
      .agy-mp-vol-row {
        display: flex;
        align-items: center;
        gap: 8px;
        padding-top: 8px;
        border-top: 1px solid var(--agy-border-hairline, rgba(248, 224, 192, 0.10));
      }
      .agy-mp-footer-row {
        display: flex;
        align-items: center;
        gap: 6px;
        margin-top: 10px;
      }
      .agy-mp-footer-btn {
        flex: 1;
        height: 29px;
        padding: 0 10px;
        border-radius: 5px;
        border: 1px solid rgba(var(--agy-accent-rgb, 198, 52, 60), 0.44);
        background: rgba(var(--agy-accent-rgb, 198, 52, 60), 0.14);
        color: rgb(var(--agy-secondary-rgb, 248, 224, 192));
        font-size: 11.5px;
        font-weight: 600;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 5px;
        cursor: pointer;
        transition: background-color 0.15s ease, border-color 0.15s ease;
      }
      .agy-mp-footer-btn:hover {
        background: rgba(var(--agy-accent-rgb, 198, 52, 60), 0.28);
        border-color: rgba(var(--agy-accent-bright-rgb, 255, 68, 82), 0.80);
      }

      /* Fullscreen Lyrics Theater (Milk UI Obsidian-Crimson) */
      #antigravity-music-lyrics-modal {
        position: fixed;
        inset: 0;
        z-index: 10036;
        background: rgba(8, 8, 14, 0.96);
        backdrop-filter: blur(22px);
        -webkit-backdrop-filter: blur(22px);
        color: var(--agy-text-primary, #f8f0e8);
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        display: none;
        flex-direction: column;
        overflow: hidden;
        user-select: none;
        -webkit-app-region: no-drag;
      }
      #antigravity-music-lyrics-modal.is-open {
        display: flex;
      }
      .agy-ml-bg-blur {
        position: absolute;
        inset: -40px;
        background-size: cover;
        background-position: center;
        filter: blur(68px) brightness(0.32) saturate(1.25);
        opacity: 0.55;
        pointer-events: none;
        transition: background-image 0.6s ease;
      }
      .agy-ml-bg-vignette {
        position: absolute;
        inset: 0;
        background:
          radial-gradient(circle at 26% 48%, rgba(var(--agy-accent-rgb, 198, 52, 60), 0.20) 0%, transparent 56%),
          radial-gradient(circle at 74% 52%, rgba(8, 8, 14, 0.35) 0%, rgba(7, 7, 12, 0.88) 78%);
        pointer-events: none;
      }
      .agy-ml-topbar {
        position: relative;
        z-index: 2;
        height: 48px;
        padding: 0 20px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        flex-shrink: 0;
      }
      .agy-ml-collapse-btn {
        position: absolute;
        left: 50%;
        transform: translateX(-50%);
        width: 44px;
        height: 28px;
        border-radius: 999px;
        border: 1px solid rgba(248, 224, 192, 0.14);
        background: rgba(14, 14, 22, 0.68);
        color: rgba(248, 224, 192, 0.82);
        display: inline-flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        transition: border-color 0.15s ease, background-color 0.15s ease, color 0.15s ease;
      }
      .agy-ml-collapse-btn:hover {
        border-color: rgba(var(--agy-accent-bright-rgb, 255, 68, 82), 0.72);
        background: rgba(var(--agy-accent-rgb, 198, 52, 60), 0.22);
        color: #fff;
      }
      .agy-ml-body {
        position: relative;
        z-index: 2;
        flex: 1;
        min-height: 0;
        display: grid;
        grid-template-columns: minmax(270px, 360px) minmax(0, 1fr);
        gap: clamp(24px, 5vw, 72px);
        max-width: 1180px;
        width: 100%;
        margin: 0 auto;
        padding: 16px 32px 32px;
        box-sizing: border-box;
        align-items: center;
      }
      @media (max-width: 820px) {
        .agy-ml-body {
          grid-template-columns: 1fr;
          grid-template-rows: auto 1fr;
          gap: 16px;
          padding: 8px 18px 20px;
        }
      }
      .agy-ml-left {
        display: flex;
        flex-direction: column;
        align-items: center;
        width: 100%;
      }
      .agy-ml-art {
        width: min(296px, 36vh);
        height: min(296px, 36vh);
        border-radius: 10px;
        object-fit: cover;
        border: 1px solid rgba(var(--agy-accent-rgb, 198, 52, 60), 0.48);
        box-shadow: 0 22px 54px rgba(0, 0, 0, 0.74), 0 0 36px rgba(var(--agy-accent-rgb, 198, 52, 60), 0.20);
        background: rgba(16, 17, 26, 0.92);
        margin-bottom: 18px;
      }
      .agy-ml-art-placeholder {
        width: min(296px, 36vh);
        height: min(296px, 36vh);
        border-radius: 10px;
        border: 1px solid rgba(var(--agy-accent-rgb, 198, 52, 60), 0.44);
        background: radial-gradient(circle at 50% 45%, rgba(var(--agy-accent-rgb, 198, 52, 60), 0.24), rgba(12, 12, 20, 0.95));
        display: flex;
        align-items: center;
        justify-content: center;
        color: rgb(var(--agy-secondary-rgb, 248, 224, 192));
        margin-bottom: 18px;
      }
      .agy-ml-track-title {
        font-size: 20px;
        font-weight: 700;
        color: #f8f0e8;
        text-align: center;
        line-height: 1.25;
        max-width: 100%;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .agy-ml-track-artist {
        font-size: 13.5px;
        color: rgba(248, 224, 192, 0.72);
        text-align: center;
        margin-top: 4px;
        max-width: 100%;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .agy-ml-right {
        position: relative;
        height: 100%;
        max-height: calc(100vh - 96px);
        min-height: 220px;
        display: flex;
        flex-direction: column;
      }
      .agy-ml-lyrics-scroll {
        flex: 1;
        overflow-y: auto;
        padding: 22vh 12px 26vh 8px;
        scroll-behavior: smooth;
        -webkit-mask-image: linear-gradient(180deg, transparent 0%, #000 13%, #000 87%, transparent 100%);
        mask-image: linear-gradient(180deg, transparent 0%, #000 13%, #000 87%, transparent 100%);
      }
      .agy-ml-line {
        display: block;
        width: 100%;
        text-align: left;
        background: transparent;
        border: none;
        padding: 9px 12px;
        margin: 2px 0;
        border-radius: 6px;
        font-size: clamp(18px, 2.0vw, 25px);
        font-weight: 600;
        line-height: 1.38;
        color: rgba(248, 224, 192, 0.44);
        cursor: pointer;
        transform-origin: left center;
        transition: color 0.24s ease, transform 0.24s cubic-bezier(0.22, 1, 0.36, 1), background-color 0.16s ease, text-shadow 0.24s ease;
      }
      .agy-ml-line:hover {
        color: rgba(248, 240, 232, 0.86);
        background: rgba(var(--agy-accent-rgb, 198, 52, 60), 0.12);
      }
      .agy-ml-line.is-past {
        color: rgba(248, 224, 192, 0.34);
      }
      .agy-ml-line.is-future {
        color: rgba(248, 224, 192, 0.56);
      }
      .agy-ml-line.is-active {
        color: #fbf4ec;
        font-weight: 700;
        transform: scale(1.025);
        text-shadow: 0 0 24px rgba(var(--agy-accent-bright-rgb, 255, 68, 82), 0.42), 0 2px 10px rgba(0, 0, 0, 0.72);
        background: rgba(var(--agy-accent-rgb, 198, 52, 60), 0.12);
      }
      .agy-ml-line.is-plain {
        cursor: default;
        font-size: clamp(16px, 1.6vw, 20px);
        color: rgba(248, 240, 232, 0.86);
      }
      .agy-ml-sync-pill {
        position: absolute;
        left: 50%;
        bottom: 18px;
        transform: translateX(-50%);
        z-index: 4;
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 7px 16px;
        border-radius: 999px;
        background: rgba(14, 12, 22, 0.94);
        border: 1px solid rgba(var(--agy-accent-bright-rgb, 255, 68, 82), 0.72);
        color: #f8f0e8;
        font-size: 12.5px;
        font-weight: 600;
        box-shadow: 0 8px 26px rgba(0, 0, 0, 0.72);
        cursor: pointer;
        transition: background-color 0.15s ease, transform 0.15s ease;
      }
      .agy-ml-sync-pill:hover {
        background: rgba(var(--agy-accent-rgb, 198, 52, 60), 0.42);
      }
      .agy-ml-empty {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        text-align: center;
        gap: 10px;
        padding: 40px 20px;
        color: rgba(248, 224, 192, 0.72);
        font-size: 14px;
        height: 100%;
      }
      .agy-ml-spinner {
        width: 24px;
        height: 24px;
        border-radius: 50%;
        border: 2px solid rgba(var(--agy-accent-rgb, 198, 52, 60), 0.25);
        border-top-color: rgb(var(--agy-accent-bright-rgb, 255, 68, 82));
        animation: agy-music-spin 0.8s linear infinite;
      }

      /* YouTube Music Library & Playlists Overlay (keeps webview mounted when closed!) */
      #antigravity-music-hub-modal {
        position: fixed;
        inset: 40px 18px 18px 18px;
        z-index: 10032;
        display: flex;
        flex-direction: column;
        border-radius: 8px;
        overflow: hidden;
        background: rgba(10, 10, 16, 0.98);
        border: 1px solid rgba(var(--agy-accent-rgb, 198, 52, 60), 0.56);
        box-shadow: 0 24px 64px rgba(0, 0, 0, 0.86), 0 0 32px rgba(var(--agy-accent-rgb, 198, 52, 60), 0.18);
        opacity: 0;
        visibility: hidden;
        pointer-events: none;
        transform: scale(0.985);
        transition: opacity 0.2s ease, transform 0.2s cubic-bezier(0.22, 1, 0.36, 1), visibility 0.2s ease;
        -webkit-app-region: no-drag;
      }
      #antigravity-music-hub-modal.is-open {
        opacity: 1;
        visibility: visible;
        pointer-events: auto;
        transform: scale(1);
      }
      .agy-mh-header {
        height: 44px;
        padding: 0 12px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        background: linear-gradient(90deg, rgba(var(--agy-accent-rgb, 198, 52, 60), 0.18) 0%, rgba(13, 12, 20, 0.96) 45%, rgba(10, 10, 16, 0.98) 100%);
        border-bottom: 1px solid rgba(var(--agy-accent-rgb, 198, 52, 60), 0.38);
        flex-shrink: 0;
        user-select: none;
      }
      .agy-mh-group {
        display: flex;
        align-items: center;
        gap: 6px;
        min-width: 0;
      }
      .agy-mh-brand {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        font-size: 12.5px;
        font-weight: 700;
        color: rgb(var(--agy-secondary-rgb, 248, 224, 192));
        padding-right: 6px;
        border-right: 1px solid rgba(248, 224, 192, 0.14);
        white-space: nowrap;
      }
      .agy-mh-tab {
        height: 28px;
        padding: 0 10px;
        border-radius: 5px;
        border: 1px solid rgba(248, 224, 192, 0.12);
        background: rgba(248, 224, 192, 0.04);
        color: rgba(248, 240, 232, 0.86);
        font-size: 11.5px;
        font-weight: 600;
        display: inline-flex;
        align-items: center;
        gap: 5px;
        cursor: pointer;
        white-space: nowrap;
        transition: background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease;
      }
      .agy-mh-tab:hover {
        background: rgba(var(--agy-accent-rgb, 198, 52, 60), 0.22);
        border-color: rgba(var(--agy-accent-bright-rgb, 255, 68, 82), 0.65);
        color: #fff;
      }
      .agy-mh-tab.is-active,
      .agy-mh-tab.is-accent {
        background: rgba(var(--agy-accent-rgb, 198, 52, 60), 0.28);
        border-color: rgba(var(--agy-accent-bright-rgb, 255, 68, 82), 0.72);
        color: #f8f0e8;
      }
      .agy-mh-tab.is-icon {
        width: 28px;
        padding: 0;
        justify-content: center;
      }
      .agy-mh-banner {
        display: none;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 7px 14px;
        background: rgba(var(--agy-accent-rgb, 198, 52, 60), 0.16);
        border-bottom: 1px solid rgba(var(--agy-accent-rgb, 198, 52, 60), 0.34);
        color: rgb(var(--agy-secondary-rgb, 248, 224, 192));
        font-size: 12px;
        flex-shrink: 0;
      }
      .agy-mh-banner.is-visible {
        display: flex;
      }
      .agy-mh-webview-wrap {
        position: relative;
        flex: 1;
        min-height: 0;
        background: #0a0a10;
      }
      #antigravity-ytm-webview {
        width: 100%;
        height: 100%;
        border: none;
        display: flex;
        background: #0a0a10;
      }

      /* Left Sidebar "Музыка" Entry (Obsidian-Crimson Milk UI) */
      #antigravity-music-sidebar-btn {
        width: calc(100% - 16px);
        margin: 6px 8px 8px;
        padding: 8px 10px;
        border-radius: 5px;
        border: 1px solid rgba(var(--agy-accent-rgb, 198, 52, 60), 0.40) !important;
        background: rgba(var(--agy-accent-rgb, 198, 52, 60), 0.12) !important;
        color: var(--agy-text-primary, #f8f0e8) !important;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        font-size: 12.5px;
        font-weight: 600;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        cursor: pointer;
        box-sizing: border-box;
        box-shadow: inset 0 1px 0 rgba(248, 224, 192, 0.06);
        transition: background-color 0.16s ease, border-color 0.2s ease;
      }
      #antigravity-music-sidebar-btn:hover {
        background: rgba(var(--agy-accent-rgb, 198, 52, 60), 0.24) !important;
        border-color: rgba(var(--agy-accent-bright-rgb, 255, 68, 82), 0.78) !important;
      }
      #antigravity-music-sidebar-btn.is-playing {
        border-color: rgba(var(--agy-accent-bright-rgb, 255, 68, 82), 0.62) !important;
        background: rgba(var(--agy-accent-rgb, 198, 52, 60), 0.20) !important;
      }
      .agy-msb-left {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        min-width: 0;
        flex: 1;
      }
      .agy-msb-sub {
        font-size: 11px;
        line-height: 1.3;
        font-weight: 400;
        color: rgba(248, 224, 192, 0.76);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        max-width: 148px;
      }

      /* YouTube Music Account Session Link Modal (Obsidian-Crimson Milk UI) */
      #antigravity-music-auth-modal {
        position: fixed;
        inset: 0;
        z-index: 10040;
        background: rgba(6, 6, 11, 0.78);
        backdrop-filter: blur(10px);
        -webkit-backdrop-filter: blur(10px);
        display: none;
        align-items: center;
        justify-content: center;
        padding: 20px;
        box-sizing: border-box;
        -webkit-app-region: no-drag;
      }
      #antigravity-music-auth-modal.is-open {
        display: flex;
      }
      .agy-ma-card {
        width: min(540px, 100%);
        border-radius: 8px;
        background: linear-gradient(172deg, rgba(19, 13, 25, 0.98) 0%, rgba(11, 11, 18, 0.99) 52%, rgba(8, 8, 14, 0.99) 100%);
        border: 1px solid rgba(var(--agy-accent-rgb, 198, 52, 60), 0.58);
        box-shadow: 0 24px 64px rgba(0, 0, 0, 0.86), 0 0 32px rgba(var(--agy-accent-rgb, 198, 52, 60), 0.20);
        color: var(--agy-text-primary, #f8f0e8);
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        padding: 18px 20px;
        box-sizing: border-box;
      }
      .agy-ma-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        margin-bottom: 10px;
      }
      .agy-ma-title {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        font-size: 15px;
        font-weight: 700;
        color: #f8f0e8;
      }
      .agy-ma-note {
        font-size: 12px;
        line-height: 1.48;
        color: rgba(248, 224, 192, 0.78);
        margin: 0 0 12px;
      }
      .agy-ma-steps {
        margin: 0 0 12px;
        padding: 10px 12px 10px 26px;
        border-radius: 6px;
        background: rgba(var(--agy-accent-rgb, 198, 52, 60), 0.10);
        border: 1px solid rgba(var(--agy-accent-rgb, 198, 52, 60), 0.28);
        font-size: 12px;
        line-height: 1.55;
        color: #f8f0e8;
      }
      .agy-ma-steps li {
        margin-bottom: 4px;
      }
      .agy-ma-steps li:last-child {
        margin-bottom: 0;
      }
      .agy-ma-steps code {
        font-family: var(--agy-font-mono, "Cascadia Mono", Consolas, monospace);
        font-size: 11px;
        padding: 1px 5px;
        border-radius: 4px;
        background: rgba(var(--agy-accent-rgb, 198, 52, 60), 0.22);
        color: rgb(var(--agy-secondary-rgb, 248, 224, 192));
      }
      .agy-ma-textarea {
        width: 100%;
        height: 112px;
        padding: 10px 12px;
        border-radius: 6px;
        border: 1px solid rgba(var(--agy-accent-rgb, 198, 52, 60), 0.44);
        background: rgba(8, 8, 14, 0.92);
        color: #f8f0e8;
        font-family: var(--agy-font-mono, "Cascadia Mono", Consolas, monospace);
        font-size: 11.5px;
        resize: vertical;
        box-sizing: border-box;
        outline: none;
      }
      .agy-ma-textarea:focus {
        border-color: rgba(var(--agy-accent-bright-rgb, 255, 68, 82), 0.84);
      }
      .agy-ma-status {
        min-height: 18px;
        margin-top: 8px;
        font-size: 12px;
        color: rgba(248, 224, 192, 0.85);
      }
      .agy-ma-status.is-err {
        color: #ff6b78;
      }
      .agy-ma-status.is-ok {
        color: #7ee787;
      }
      .agy-ma-actions {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        margin-top: 12px;
      }

      /* Sidebar Bottom Footer Row (Settings + Styles) & Styles Modal */
      .agy-milk-sidebar-footer-row {
        display: flex !important;
        flex-direction: row !important;
        align-items: center !important;
        justify-content: space-between !important;
        gap: 6px !important;
        width: 100% !important;
        box-sizing: border-box !important;
      }
      .agy-milk-sidebar-settings-btn {
        flex: 1 1 auto !important;
        min-width: 0 !important;
        width: auto !important;
      }
      #antigravity-styles-sidebar-btn {
        flex-shrink: 0;
        height: 30px;
        padding: 0 10px;
        border-radius: 5px;
        border: 1px solid rgba(var(--agy-accent-rgb, 198, 52, 60), 0.42) !important;
        background: rgba(var(--agy-accent-rgb, 198, 52, 60), 0.14) !important;
        color: rgb(var(--agy-secondary-rgb, 248, 224, 192)) !important;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        font-size: 12px;
        font-weight: 600;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 5px;
        cursor: pointer;
        white-space: nowrap;
        box-shadow: inset 0 1px 0 rgba(248, 224, 192, 0.06);
        transition: background-color 0.16s ease, border-color 0.2s ease, color 0.16s ease;
      }
      #antigravity-styles-sidebar-btn:hover,
      #antigravity-styles-sidebar-btn.is-open {
        background: rgba(var(--agy-accent-rgb, 198, 52, 60), 0.28) !important;
        border-color: rgba(var(--agy-accent-bright-rgb, 255, 68, 82), 0.82) !important;
        color: #fff !important;
      }

      #antigravity-styles-modal {
        position: fixed;
        inset: 0;
        z-index: 10038;
        background: rgba(6, 6, 11, 0.76);
        backdrop-filter: blur(12px);
        -webkit-backdrop-filter: blur(12px);
        display: none;
        align-items: center;
        justify-content: center;
        padding: 20px;
        box-sizing: border-box;
        -webkit-app-region: no-drag;
      }
      #antigravity-styles-modal.is-open {
        display: flex;
      }
      .agy-st-card {
        width: min(560px, 100%);
        max-height: calc(100vh - 64px);
        overflow-y: auto;
        border-radius: 8px;
        background: linear-gradient(172deg, rgba(19, 13, 25, 0.98) 0%, rgba(11, 11, 18, 0.99) 52%, rgba(8, 8, 14, 0.99) 100%);
        border: 1px solid rgba(var(--agy-accent-rgb, 198, 52, 60), 0.56);
        box-shadow: 0 24px 64px rgba(0, 0, 0, 0.86), 0 0 34px rgba(var(--agy-accent-rgb, 198, 52, 60), 0.18);
        color: var(--agy-text-primary, #f8f0e8);
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        padding: 18px 20px;
        box-sizing: border-box;
        user-select: none;
      }
      .agy-st-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding-bottom: 12px;
        border-bottom: 1px solid var(--agy-border-hairline, rgba(248, 224, 192, 0.10));
        margin-bottom: 14px;
      }
      .agy-st-title {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        font-size: 15.5px;
        font-weight: 700;
        color: #f8f0e8;
      }
      .agy-st-section-lbl {
        font-size: 11px;
        font-weight: 700;
        letter-spacing: 0.06em;
        text-transform: uppercase;
        color: rgba(248, 224, 192, 0.64);
        margin: 0 0 8px;
      }
      .agy-st-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 10px;
        margin-bottom: 16px;
      }
      @media (max-width: 520px) {
        .agy-st-grid { grid-template-columns: 1fr; }
      }
      .agy-st-theme-btn {
        text-align: left;
        padding: 11px 12px;
        border-radius: 7px;
        border: 1px solid rgba(248, 224, 192, 0.14);
        background: rgba(14, 14, 22, 0.88);
        color: #f8f0e8;
        cursor: pointer;
        display: flex;
        flex-direction: column;
        gap: 8px;
        transition: border-color 0.18s ease, background-color 0.18s ease, box-shadow 0.2s ease, transform 0.12s ease;
      }
      .agy-st-theme-btn:hover {
        border-color: rgba(var(--agy-accent-bright-rgb, 255, 68, 82), 0.72);
        background: rgba(var(--agy-accent-rgb, 198, 52, 60), 0.14);
      }
      .agy-st-theme-btn.is-active {
        border-color: rgba(var(--agy-accent-bright-rgb, 255, 68, 82), 0.88);
        background: linear-gradient(160deg, rgba(var(--agy-accent-rgb, 198, 52, 60), 0.22) 0%, rgba(12, 11, 19, 0.94) 100%);
        box-shadow: 0 6px 20px rgba(0, 0, 0, 0.50), inset 0 1px 0 rgba(248, 224, 192, 0.10);
      }
      .agy-st-theme-preview {
        height: 44px;
        border-radius: 5px;
        border: 1px solid rgba(248, 224, 192, 0.14);
        position: relative;
        overflow: hidden;
        display: flex;
        align-items: flex-end;
        justify-content: space-between;
        padding: 6px 8px;
        box-sizing: border-box;
      }
      .agy-st-swatches {
        display: inline-flex;
        align-items: center;
        gap: 4px;
      }
      .agy-st-swatch {
        width: 11px;
        height: 11px;
        border-radius: 50%;
        border: 1px solid rgba(255, 255, 255, 0.24);
      }
      .agy-st-active-pill {
        font-family: var(--agy-font-mono, "Cascadia Mono", Consolas, monospace);
        font-size: 10px;
        font-weight: 700;
        padding: 2px 6px;
        border-radius: 4px;
        background: rgba(var(--agy-accent-rgb, 198, 52, 60), 0.88);
        color: #fff;
      }
      .agy-st-theme-placeholder {
        padding: 12px;
        border-radius: 7px;
        border: 1px dashed rgba(248, 224, 192, 0.20);
        background: rgba(14, 14, 22, 0.44);
        color: rgba(248, 224, 192, 0.58);
        display: flex;
        flex-direction: column;
        justify-content: center;
        gap: 4px;
        font-size: 11.5px;
        line-height: 1.4;
      }
      .agy-st-panel-box {
        padding: 12px 14px;
        border-radius: 7px;
        background: rgba(14, 14, 22, 0.80);
        border: 1px solid rgba(var(--agy-accent-rgb, 198, 52, 60), 0.28);
        display: flex;
        flex-direction: column;
        gap: 11px;
      }
      .agy-st-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        font-size: 12px;
      }
      .agy-st-chips {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        flex-wrap: wrap;
      }
      .agy-st-fx-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 6px;
      }
      .agy-st-fx-btn:last-child:nth-child(odd) {
        grid-column: 1 / -1;
      }
      .agy-st-fx-btn {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        padding: 6px 9px;
        border-radius: 5px;
        border: 1px solid rgba(248, 224, 192, 0.12);
        background: rgba(248, 224, 192, 0.04);
        color: rgba(248, 240, 232, 0.86);
        font-size: 11.5px;
        cursor: pointer;
        transition: border-color 0.15s ease, background-color 0.15s ease;
      }
      .agy-st-fx-btn:hover {
        border-color: rgba(var(--agy-accent-bright-rgb, 255, 68, 82), 0.55);
      }
      .agy-st-fx-btn.is-on {
        border-color: rgba(var(--agy-accent-rgb, 198, 52, 60), 0.56);
        background: rgba(var(--agy-accent-rgb, 198, 52, 60), 0.16);
      }
      .agy-st-fx-tag {
        font-family: var(--agy-font-mono, "Cascadia Mono", Consolas, monospace);
        font-size: 10px;
        font-weight: 700;
        padding: 1px 5px;
        border-radius: 3px;
        background: rgba(248, 224, 192, 0.10);
        color: rgba(248, 224, 192, 0.65);
      }
      .agy-st-fx-btn.is-on .agy-st-fx-tag {
        background: rgba(var(--agy-accent-rgb, 198, 52, 60), 0.85);
        color: #fff;
      }
      .agy-st-foot {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        margin-top: 14px;
        padding-top: 12px;
        border-top: 1px solid var(--agy-border-hairline, rgba(248, 224, 192, 0.10));
      }

      /* Generic karaoke word highlight — clean whole-word highlight with smooth glow (no letter-by-letter sweep) */
      .agy-kw {
        display: inline-block;
        font-weight: inherit;
        color: rgba(255, 255, 255, 0.38);
        text-shadow: none;
        transition: color 0.14s ease-out, text-shadow 0.18s ease-out;
      }
      .agy-kw.is-sung {
        color: #ffffff;
        text-shadow: 0 0 6px rgba(255, 255, 255, 0.20);
      }
      .agy-kw.is-now {
        color: #ffffff;
        text-shadow: 0 0 14px rgba(255, 255, 255, 0.44);
      }
      .agy-kw.is-next {
        color: rgba(255, 255, 255, 0.38);
        text-shadow: none;
      }
      .agy-mi-text-wrap.is-lyric {
        -webkit-mask-image: linear-gradient(90deg, transparent 0px, #000 10px, #000 calc(100% - 14px), transparent 100%);
        mask-image: linear-gradient(90deg, transparent 0px, #000 10px, #000 calc(100% - 14px), transparent 100%);
        padding: 0 10px;
      }
      .agy-mi-text-wrap.is-lyric .agy-mi-text-inner {
        max-width: none;
        overflow: visible;
        text-overflow: clip;
        white-space: nowrap;
        transition: transform 0.32s cubic-bezier(0.22, 1, 0.36, 1);
        will-change: transform;
      }
      .agy-ml-topbar-right {
        opacity: 0.36;
        transition: opacity 0.2s ease;
      }
      .agy-ml-topbar-right:hover {
        opacity: 1;
      }
      /* =========================================================================
         Liquid Glass Theme (iOS 26 / macOS Tahoe / Qusa Crystal Glass) — 1-to-1
         ========================================================================= */
      :root.agy-theme-liquid-glass {
        --agy-surface-panel: rgba(13, 19, 30, 0.82);
        --agy-surface-card: rgba(16, 24, 38, 0.72);
        --agy-surface-subtle: rgba(255, 255, 255, 0.06);
        --agy-border-structural: rgba(255, 255, 255, 0.16);
        --agy-border-subtle: rgba(255, 255, 255, 0.14);
        --agy-border-hairline: rgba(255, 255, 255, 0.10);
        --agy-text-primary: #f4f8fc;
        --agy-text-secondary: rgba(240, 247, 255, 0.90);
        --agy-text-muted: rgba(214, 230, 246, 0.74);
      }
      :root.agy-theme-liquid-glass ::selection {
        background: rgba(56, 189, 248, 0.34) !important;
        color: #ffffff !important;
      }
      :root.agy-theme-liquid-glass * {
        scrollbar-color: rgba(255, 255, 255, 0.24) transparent;
      }
      :root.agy-theme-liquid-glass ::-webkit-scrollbar-thumb {
        background: rgba(255, 255, 255, 0.22);
        border-radius: 9999px;
      }
      :root.agy-theme-liquid-glass ::-webkit-scrollbar-thumb:hover {
        background: rgba(125, 211, 252, 0.56);
      }

      /* Keep Antigravity's built-in WebContentsView browser cutout 100% transparent & unblurred */
      [data-browser-hole]:not([data-browser-hole="false"]) {
        background-color: transparent !important;
        background-image: none !important;
        backdrop-filter: none !important;
        -webkit-backdrop-filter: none !important;
      }
      /* Full-bleed wallpaper bleed-through beneath sidebar, titlebar, and stage */
      :root.agy-theme-liquid-glass,
      :root.agy-theme-liquid-glass body,
      :root.agy-theme-liquid-glass .agy-lg-transparent-shell {
        background-color: transparent !important;
        background-image: none !important;
        border-color: transparent !important;
        box-shadow: none !important;
      }
      :root.agy-theme-liquid-glass .agy-milk-scroll-feed {
        background-color: transparent !important;
        background-image: none !important;
        -webkit-mask-image: linear-gradient(180deg, transparent 0px, rgba(0, 0, 0, 0.48) 22px, #000 54px, #000 calc(100% - 18px), transparent 100%);
        mask-image: linear-gradient(180deg, transparent 0px, rgba(0, 0, 0, 0.48) 22px, #000 54px, #000 calc(100% - 18px), transparent 100%);
      }

      /* Top Window Menu Bar & Chat Title Strip — pure floating transparent over wallpaper */
      :root.agy-theme-liquid-glass .agy-milk-header {
        background-color: transparent !important;
        background-image: none !important;
        backdrop-filter: none !important;
        -webkit-backdrop-filter: none !important;
        border-bottom: none !important;
        border-color: transparent !important;
        box-shadow: none !important;
      }
      :root.agy-theme-liquid-glass .agy-milk-header :not([role="menu"]):not([role="listbox"]):not([role="dialog"]):not([role="alertdialog"]):not([role="tooltip"]):not([data-radix-popper-content-wrapper]):not([data-radix-portal]):not([role="menu"] *):not([role="listbox"] *):not([role="dialog"] *):not([role="alertdialog"] *):not([data-radix-portal] *):not([class*="absolute"]):not([class*="fixed"]):not(.agy-win-ctrl-btn) {
        background-color: transparent !important;
        background-image: none !important;
        border-color: transparent !important;
        box-shadow: none !important;
      }
      :root.agy-theme-liquid-glass .agy-milk-header button,
      :root.agy-theme-liquid-glass .agy-milk-header a,
      :root.agy-theme-liquid-glass .agy-milk-header span {
        text-shadow: 0 1px 4px rgba(0, 0, 0, 0.72);
      }
      .agy-win-ctrl-group,
      .agy-win-ctrl-btn {
        display: none !important;
        visibility: hidden !important;
        pointer-events: none !important;
      }
      :root.agy-theme-liquid-glass .agy-lg-header-action-btn {
        background-color: transparent !important;
        background-image: none !important;
        border-radius: 8px !important;
        border: 1px solid transparent !important;
        color: rgba(240, 248, 255, 0.86) !important;
        box-shadow: none !important;
        transition: background-color 0.16s ease, border-color 0.16s ease, color 0.16s ease !important;
      }
      :root.agy-theme-liquid-glass .agy-lg-header-action-btn:hover,
      :root.agy-theme-liquid-glass .agy-lg-header-action-btn[aria-pressed="true"],
      :root.agy-theme-liquid-glass .agy-lg-header-action-btn[aria-expanded="true"],
      :root.agy-theme-liquid-glass .agy-lg-header-action-btn[data-state="on"],
      :root.agy-theme-liquid-glass .agy-lg-header-action-btn[data-state="open"] {
        background-color: rgba(255, 255, 255, 0.12) !important;
        border-color: rgba(255, 255, 255, 0.16) !important;
        backdrop-filter: blur(10px) saturate(170%) !important;
        -webkit-backdrop-filter: blur(10px) saturate(170%) !important;
        color: #ffffff !important;
      }

      /* Left Sidebar — True Floating Inset Crystal Liquid Glass Panel (1-to-1 with v1/v2 videos) */
      :root.agy-theme-liquid-glass .agy-milk-sidebar {
        margin: 4px 0 8px 6px !important;
        height: calc(100% - 12px) !important;
        max-height: calc(100% - 12px) !important;
        align-self: flex-start !important;
        overflow: clip !important;
        background-color: rgba(14, 22, 32, var(--agy-lg-glass-alpha, 0.09)) !important;
        background-image: linear-gradient(180deg, rgba(255, 255, 255, 0.06) 0%, rgba(255, 255, 255, 0.01) 42%, rgba(10, 18, 28, 0.05) 100%) !important;
        backdrop-filter: blur(var(--agy-lg-glass-blur, 10px)) saturate(175%) brightness(0.94) !important;
        -webkit-backdrop-filter: blur(var(--agy-lg-glass-blur, 10px)) saturate(175%) brightness(0.94) !important;
        border: 1px solid rgba(255, 255, 255, 0.09) !important;
        border-radius: 14px !important;
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.12), 0 10px 28px rgba(0, 0, 0, 0.20) !important;
        color: rgba(244, 248, 252, 0.94) !important;
        text-shadow: 0 1px 3px rgba(0, 0, 0, 0.65);
        box-sizing: border-box !important;
      }
      :root.agy-theme-liquid-glass .agy-milk-sidebar-footer-row {
        padding-bottom: 4px !important;
      }
      /* Clear ALL opaque inner structural containers & black hover-fade gradient strips inside sidebar */
      :root.agy-theme-liquid-glass .agy-milk-sidebar :is(div, nav, aside, section, header, footer, main, ul, li):not(.agy-milk-sidebar-active):not([role="tablist"]):not([role="menu"]):not([role="listbox"]):not([role="dialog"]):not([role="alertdialog"]):not([data-radix-popper-content-wrapper]):not([role="menu"] *):not([role="listbox"] *):not([role="dialog"] *):not([role="alertdialog"] *),
      :root.agy-theme-liquid-glass .agy-milk-sidebar :is(a, button, li):not([id^="antigravity-"]) :is(div, span):not(.agy-milk-sidebar-active):not(.agy-mi-eq):not(.agy-mi-eq *):not([role="status"]),
      :root.agy-theme-liquid-glass .agy-milk-sidebar :is(a, button, div, span, li):not([id^="antigravity-"])::before,
      :root.agy-theme-liquid-glass .agy-milk-sidebar :is(a, button, div, span, li):not([id^="antigravity-"])::after,
      :root.agy-theme-liquid-glass .agy-milk-sidebar .agy-milk-sidebar-actions-clear,
      :root.agy-theme-liquid-glass .agy-milk-sidebar .agy-milk-sidebar-actions-clear > * {
        background-color: transparent !important;
        background-image: none !important;
        --tw-gradient-from: transparent !important;
        --tw-gradient-to: transparent !important;
        --tw-gradient-via: transparent !important;
      }
      :root.agy-theme-liquid-glass .agy-milk-sidebar [class*="bg-gradient" i],
      :root.agy-theme-liquid-glass .agy-milk-sidebar [class*="from-" i] {
        background-color: transparent !important;
        background-image: none !important;
        --tw-gradient-from: transparent !important;
        --tw-gradient-to: transparent !important;
        --tw-gradient-via: transparent !important;
      }
      :root.agy-theme-liquid-glass .agy-milk-sidebar [role="tablist"] {
        background-color: rgba(255, 255, 255, 0.06) !important;
        border: 1px solid rgba(255, 255, 255, 0.12) !important;
        border-radius: 999px !important;
      }
      :root.agy-theme-liquid-glass .agy-milk-sidebar a,
      :root.agy-theme-liquid-glass .agy-milk-sidebar button,
      :root.agy-theme-liquid-glass .agy-milk-sidebar span {
        color: rgba(244, 248, 252, 0.90);
      }
      :root.agy-theme-liquid-glass .agy-milk-sidebar button[aria-label*="New Conversation"],
      :root.agy-theme-liquid-glass .agy-milk-sidebar a[href="/"] {
        border: 1px solid transparent !important;
        border-radius: 9px !important;
        background: transparent !important;
        box-shadow: none !important;
      }
      :root.agy-theme-liquid-glass .agy-milk-sidebar button[aria-label*="New Conversation"]:hover,
      :root.agy-theme-liquid-glass .agy-milk-sidebar a[href="/"]:hover {
        border-color: rgba(255, 255, 255, 0.14) !important;
        background: rgba(255, 255, 255, 0.10) !important;
      }
      :root.agy-theme-liquid-glass .agy-milk-sidebar a:hover,
      :root.agy-theme-liquid-glass .agy-milk-sidebar button:hover {
        background-color: rgba(255, 255, 255, 0.09) !important;
        border-radius: 8px;
      }
      :root.agy-theme-liquid-glass .agy-milk-sidebar .agy-milk-sidebar-active,
      :root.agy-theme-liquid-glass .agy-milk-sidebar-active {
        border: 1px solid rgba(255, 255, 255, 0.13) !important;
        border-radius: 8px !important;
        background-color: rgba(255, 255, 255, 0.11) !important;
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.14) !important;
      }
      :root.agy-theme-liquid-glass #antigravity-music-sidebar-btn {
        border-radius: 10px !important;
        border: 1px solid transparent !important;
        background: rgba(255, 255, 255, 0.04) !important;
        box-shadow: none !important;
        color: #f4f8fc !important;
        padding: 7px 10px 8px !important;
      }
      :root.agy-theme-liquid-glass #antigravity-music-sidebar-btn:hover,
      :root.agy-theme-liquid-glass #antigravity-music-sidebar-btn.is-playing {
        background: rgba(255, 255, 255, 0.09) !important;
        border-color: rgba(125, 211, 252, 0.34) !important;
      }
      :root.agy-theme-liquid-glass .agy-msb-sub {
        color: rgba(214, 232, 248, 0.68) !important;
        font-size: 10.5px !important;
        line-height: 1.25 !important;
        margin-top: 1px !important;
      }
      :root.agy-theme-liquid-glass #antigravity-styles-sidebar-btn {
        border-radius: 9px !important;
        border: 1px solid rgba(255, 255, 255, 0.11) !important;
        background: rgba(255, 255, 255, 0.05) !important;
        color: rgba(240, 248, 255, 0.92) !important;
        box-shadow: none !important;
      }
      :root.agy-theme-liquid-glass #antigravity-styles-sidebar-btn:hover,
      :root.agy-theme-liquid-glass #antigravity-styles-sidebar-btn.is-open {
        background: rgba(125, 211, 252, 0.16) !important;
        border-color: rgba(125, 211, 252, 0.55) !important;
        color: #ffffff !important;
      }

      /* Home Greeting — Pure Floating White Typography (No Card Box) */
      :root.agy-theme-liquid-glass .agy-milk-greeting {
        background: transparent !important;
        background-image: none !important;
        backdrop-filter: none !important;
        -webkit-backdrop-filter: none !important;
        border: none !important;
        box-shadow: none !important;
        padding: 4px 12px !important;
        color: #ffffff !important;
        font-weight: 500 !important;
        text-shadow: 0 2px 16px rgba(0, 0, 0, 0.65), 0 1px 4px rgba(0, 0, 0, 0.85) !important;
      }

      /* Floating Liquid Glass Composer + Meta Bar + Full-Edge Winter Snowdrift Ridge */
      :root.agy-theme-liquid-glass .agy-milk-input-box:not(.agy-milk-input-shell),
      :root.agy-theme-liquid-glass .agy-milk-input-surface {
        position: relative !important;
        overflow: visible !important;
        background-color: rgba(12, 20, 30, var(--agy-lg-input-alpha, 0.19)) !important;
        background-image: linear-gradient(180deg, rgba(255, 255, 255, 0.06) 0%, rgba(255, 255, 255, 0.01) 100%) !important;
        backdrop-filter: blur(var(--agy-lg-glass-blur, 10px)) saturate(185%) !important;
        -webkit-backdrop-filter: blur(var(--agy-lg-glass-blur, 10px)) saturate(185%) !important;
        border: 1px solid rgba(255, 255, 255, 0.11) !important;
        border-radius: 16px !important;
        box-shadow: 0 10px 28px rgba(0, 0, 0, 0.24), inset 0 1px 0 rgba(255, 255, 255, 0.14) !important;
        transition: border-color 0.25s ease, box-shadow 0.25s ease, background-color 0.25s ease !important;
      }
      :root.agy-theme-liquid-glass .agy-milk-input-box:not(.agy-milk-input-shell):focus-within,
      :root.agy-theme-liquid-glass .agy-milk-input-surface:focus-within {
        border-color: rgba(125, 211, 252, 0.42) !important;
        box-shadow: 0 12px 32px rgba(0, 0, 0, 0.30), 0 0 0 1px rgba(125, 211, 252, 0.16), inset 0 1px 0 rgba(255, 255, 255, 0.20) !important;
      }
      :root.agy-theme-liquid-glass .agy-milk-input-box.agy-milk-thinking:not(.agy-milk-input-shell),
      :root.agy-theme-liquid-glass .agy-milk-input-box.agy-milk-thinking .agy-milk-input-surface {
        animation: none !important;
        border-color: rgba(125, 211, 252, 0.68) !important;
        box-shadow: 0 12px 34px rgba(0, 0, 0, 0.36), 0 0 18px rgba(56, 189, 248, 0.24), inset 0 1px 0 rgba(255, 255, 255, 0.28) !important;
      }
      :root.agy-theme-liquid-glass .agy-milk-input-meta-bar {
        background-color: rgba(12, 20, 30, 0.12) !important;
        backdrop-filter: blur(8px) saturate(150%) !important;
        -webkit-backdrop-filter: blur(8px) saturate(150%) !important;
        border: 1px solid rgba(255, 255, 255, 0.08) !important;
        border-radius: 10px !important;
        padding: 2px 8px !important;
        width: fit-content !important;
        margin-bottom: 5px !important;
        box-shadow: none !important;
      }
      #agy-lg-composer-snowdrift {
        position: absolute;
        left: 6px;
        right: 6px;
        top: -7px;
        height: 11px;
        pointer-events: none;
        z-index: 4;
        overflow: visible;
        display: none;
        filter: drop-shadow(0 1px 3px rgba(200, 234, 255, 0.35));
      }
      :root.agy-theme-liquid-glass #agy-lg-composer-snowdrift.is-visible {
        display: block;
      }

      /* Chat Feed — Borderless Glass Typography Directly Over Wallpaper */
      :root.agy-theme-liquid-glass #agy-milk-chat-frame {
        display: none !important;
      }
      :root.agy-theme-liquid-glass .agy-milk-dialog-box {
        background-color: transparent !important;
        background-image: none !important;
        border: none !important;
        box-shadow: none !important;
        color: rgba(244, 248, 252, var(--agy-lg-msg-alpha, 0.92)) !important;
      }
      :root.agy-theme-liquid-glass .agy-milk-dialog-box :is(p, li, blockquote, td, dd) {
        color: rgba(242, 247, 252, var(--agy-lg-msg-alpha, 0.92)) !important;
        text-shadow: 0 1px 3px rgba(0, 0, 0, 0.56);
      }
      :root.agy-theme-liquid-glass .agy-milk-dialog-box :is(h1, h2, h3, h4, strong, b, th) {
        color: #ffffff !important;
        text-shadow: 0 1px 4px rgba(0, 0, 0, 0.65);
      }
      :root.agy-theme-liquid-glass .agy-milk-dialog-box :not(pre) > code,
      :root.agy-theme-liquid-glass .agy-milk-side-panel :not(pre) > code {
        background-color: rgba(56, 189, 248, 0.11) !important;
        color: #9dd4ff !important;
        border: 1px solid rgba(125, 211, 252, 0.22) !important;
        border-radius: 6px !important;
        padding: 1px 6px !important;
        font-weight: 500 !important;
        text-shadow: none !important;
      }
      :root.agy-theme-liquid-glass .agy-milk-dialog-box pre,
      :root.agy-theme-liquid-glass .agy-milk-side-panel pre {
        background-color: rgba(10, 18, 30, 0.56) !important;
        backdrop-filter: blur(14px) saturate(165%) !important;
        -webkit-backdrop-filter: blur(14px) saturate(165%) !important;
        border: 1px solid rgba(125, 211, 252, 0.18) !important;
        border-radius: 12px !important;
        color: #cfe7ff !important;
        box-shadow: 0 10px 28px rgba(0, 0, 0, 0.34), inset 0 1px 0 rgba(186, 230, 253, 0.12) !important;
      }
      :root.agy-theme-liquid-glass .agy-milk-dialog-box a,
      :root.agy-theme-liquid-glass .agy-milk-side-panel a {
        color: #7dd3fc !important;
        text-decoration-color: rgba(125, 211, 252, 0.44) !important;
      }
      :root.agy-theme-liquid-glass .agy-milk-dialog-box a:hover,
      :root.agy-theme-liquid-glass .agy-milk-side-panel a:hover {
        color: #bae6fd !important;
      }
      /* User prompt bubbles in Liquid Glass — soft frosted ice-sapphire glass instead of harsh solid black */
      :root.agy-theme-liquid-glass .agy-lg-user-bubble {
        background-color: rgba(18, 34, 56, 0.42) !important;
        background-image: linear-gradient(180deg, rgba(186, 230, 253, 0.14) 0%, rgba(16, 30, 50, 0.30) 100%) !important;
        backdrop-filter: blur(14px) saturate(175%) !important;
        -webkit-backdrop-filter: blur(14px) saturate(175%) !important;
        border: 1px solid rgba(147, 197, 253, 0.24) !important;
        box-shadow: 0 6px 20px rgba(0, 0, 0, 0.18), inset 0 1px 0 rgba(255, 255, 255, 0.18) !important;
        color: #f4f9ff !important;
      }
      :root.agy-theme-liquid-glass .agy-lg-user-bubble :is(p, span, div) {
        color: #f4f9ff !important;
      }

      /* Right Side Panel & Overview Card — Frosted Crystal Liquid Glass (strictly excluding built-in WebContentsView browser!) */
      :root.agy-theme-liquid-glass .agy-milk-side-panel:not(:has([data-side-panel-body])):not(:has([data-browser-hole]:not([data-browser-hole="false"]))),
      :root.agy-theme-liquid-glass .agy-inset-shell [data-side-panel-body]:not([data-has-browser-hole="true"]):not(:has([data-browser-hole]:not([data-browser-hole="false"]))),
      :root.agy-theme-liquid-glass [data-side-panel-body]:has([data-browser-hole]:not([data-browser-hole="false"])) [data-tiling-pane]:not([data-has-browser-hole="true"]):not(:has([data-browser-hole]:not([data-browser-hole="false"]))) {
        background-color: rgba(12, 20, 32, var(--agy-lg-panel-alpha, 0.22)) !important;
        background-image: linear-gradient(180deg, rgba(255, 255, 255, 0.06) 0%, rgba(10, 16, 26, 0.14) 100%) !important;
        backdrop-filter: blur(var(--agy-lg-glass-blur, 12px)) saturate(180%) !important;
        -webkit-backdrop-filter: blur(var(--agy-lg-glass-blur, 12px)) saturate(180%) !important;
        border: 1px solid rgba(255, 255, 255, 0.12) !important;
        box-shadow: 0 12px 32px rgba(0, 0, 0, 0.26), inset 0 1px 0 rgba(255, 255, 255, 0.14) !important;
        color: #f0f7ff !important;
      }
      :root.agy-theme-liquid-glass .agy-milk-side-panel:has([data-side-panel-body]) {
        background-color: transparent !important;
        background-image: none !important;
        backdrop-filter: none !important;
        -webkit-backdrop-filter: none !important;
        border: none !important;
        box-shadow: none !important;
      }
      /* Clear opaque dark inner shells inside non-browser file/image/code preview panes */
      :root.agy-theme-liquid-glass [data-side-panel-body]:not([data-has-browser-hole="true"]):not(:has([data-browser-hole]:not([data-browser-hole="false"]))) :is(.bg-background, .bg-shell, .bg-sidebar, .bg-card, .monaco-editor, .monaco-editor-background, .monaco-editor .margin, .xterm-viewport):not(button):not([role="button"]):not([role="menu"]):not([role="listbox"]):not([role="dialog"]):not([role="tooltip"]):not(.agy-overlay),
      :root.agy-theme-liquid-glass [data-side-panel-body]:has([data-browser-hole]:not([data-browser-hole="false"])) [data-tiling-pane]:not([data-has-browser-hole="true"]):not(:has([data-browser-hole]:not([data-browser-hole="false"]))) :is(.bg-background, .bg-shell, .bg-sidebar, .bg-card, .monaco-editor, .monaco-editor-background, .monaco-editor .margin, .xterm-viewport):not(button):not([role="button"]):not([role="menu"]):not([role="listbox"]):not([role="dialog"]):not([role="tooltip"]):not(.agy-overlay) {
        background-color: transparent !important;
        background-image: none !important;
      }
      /* Hard guarantee: NEVER tint, blur, or cover built-in Electron WebContentsView browser cutout */
      :root.agy-theme-liquid-glass [data-browser-hole]:not([data-browser-hole="false"]),
      :root.agy-theme-liquid-glass [data-has-browser-hole="true"],
      :root.agy-theme-liquid-glass [data-side-panel-body]:has([data-browser-hole]:not([data-browser-hole="false"])) {
        background-color: transparent !important;
        background-image: none !important;
        backdrop-filter: none !important;
        -webkit-backdrop-filter: none !important;
        box-shadow: none !important;
      }
      :root.agy-theme-liquid-glass .agy-milk-overview-card {
        background-color: rgba(14, 22, 34, var(--agy-lg-panel-alpha, 0.22)) !important;
        background-image: linear-gradient(170deg, rgba(255, 255, 255, 0.06) 0%, rgba(12, 18, 30, 0.14) 100%) !important;
        backdrop-filter: blur(var(--agy-lg-glass-blur, 14px)) saturate(185%) !important;
        -webkit-backdrop-filter: blur(var(--agy-lg-glass-blur, 14px)) saturate(185%) !important;
        border: 1px solid rgba(255, 255, 255, 0.12) !important;
        border-radius: 14px !important;
        box-shadow: 0 14px 36px rgba(0, 0, 0, 0.32), inset 0 1px 0 rgba(255, 255, 255, 0.14) !important;
      }
      :root.agy-theme-liquid-glass .agy-milk-overview-sep,
      :root.agy-theme-liquid-glass .agy-milk-overview-card hr,
      :root.agy-theme-liquid-glass .agy-milk-overview-card [class*="border-t"],
      :root.agy-theme-liquid-glass .agy-milk-overview-card [class*="border-b"] {
        border-color: rgba(255, 255, 255, 0.12) !important;
      }
      :root.agy-theme-liquid-glass .agy-milk-overview-line {
        background-color: rgba(255, 255, 255, 0.14) !important;
      }
      :root.agy-theme-liquid-glass .agy-milk-overview-card :is(button, [role="button"], [role="menuitem"], [class*="cursor-pointer"], a):hover {
        background-color: rgba(255, 255, 255, 0.10) !important;
      }
      :root.agy-theme-liquid-glass .agy-milk-overview-badge {
        background-color: rgba(125, 211, 252, 0.18) !important;
        border: 1px solid rgba(125, 211, 252, 0.42) !important;
        border-radius: 999px !important;
        color: #e0f2fe !important;
      }

      /* Dropdown Menus, Model Picker, Base UI Hover Cards, Dialogs & Popovers — Refractive Frosted Glass */
      :root.agy-theme-liquid-glass [role="menu"],
      :root.agy-theme-liquid-glass [role="listbox"],
      :root.agy-theme-liquid-glass [role="tooltip"],
      :root.agy-theme-liquid-glass [role="dialog"]:not([id^="antigravity-"]):not([id^="agy-"]):not(.agy-milk-overview-card),
      :root.agy-theme-liquid-glass [role="alertdialog"],
      :root.agy-theme-liquid-glass [data-radix-popper-content-wrapper] > [role="dialog"],
      :root.agy-theme-liquid-glass [data-radix-popper-content-wrapper] > div:not(:empty),
      :root.agy-theme-liquid-glass [data-radix-popper-content-wrapper] [data-side][data-align],
      :root.agy-theme-liquid-glass [data-floating-ui-portal] > div:not(:empty),
      :root.agy-theme-liquid-glass [data-radix-portal] > div:not(:empty),
      :root.agy-theme-liquid-glass [data-hover-card-popup],
      :root.agy-theme-liquid-glass body[data-agy-theme] [data-hover-card-popup],
      :root.agy-theme-liquid-glass [data-select-popup],
      :root.agy-theme-liquid-glass body[data-agy-theme] [data-select-popup],
      :root.agy-theme-liquid-glass [data-testid="context-menu-popup"],
      :root.agy-theme-liquid-glass [data-testid="context-menu-submenu-popup"],
      :root.agy-theme-liquid-glass .agy-overlay:not([id^="antigravity-"]):not([id^="agy-"]),
      :root.agy-theme-liquid-glass body[data-agy-theme] .agy-overlay:not([id^="antigravity-"]):not([id^="agy-"]),
      :root.agy-theme-liquid-glass body[data-agy-theme] .agy-fastpick.surface-glass,
      :root.agy-theme-liquid-glass body[data-agy-theme] .compact-tooltip.surface-glass,
      :root.agy-theme-liquid-glass body[data-agy-theme] .agy-toast.surface-glass,
      :root.agy-theme-liquid-glass body[data-agy-theme] .agy-selection-pill.surface-glass,
      :root.agy-theme-liquid-glass .agy-lg-glass-popover,
      :root.agy-theme-liquid-glass .monaco-menu-container,
      :root.agy-theme-liquid-glass .monaco-hover,
      :root.agy-theme-liquid-glass .quick-input-widget,
      :root.agy-theme-liquid-glass .monaco-dialog-box {
        background-color: rgba(16, 26, 40, var(--agy-lg-popover-alpha, 0.56)) !important;
        background-image: linear-gradient(170deg, rgba(255, 255, 255, 0.11) 0%, rgba(12, 20, 34, 0.26) 100%) !important;
        backdrop-filter: blur(26px) saturate(195%) !important;
        -webkit-backdrop-filter: blur(26px) saturate(195%) !important;
        color: #f4f8fc !important;
        border: 1px solid rgba(255, 255, 255, 0.18) !important;
        border-radius: 16px !important;
        box-shadow: 0 20px 54px rgba(0, 0, 0, 0.44), inset 0 1px 0 rgba(255, 255, 255, 0.20) !important;
      }
      :root.agy-theme-liquid-glass [data-hover-card-popup] [class*="border-"],
      :root.agy-theme-liquid-glass .agy-overlay [class*="border-"] {
        border-color: rgba(255, 255, 255, 0.12) !important;
      }
      :root.agy-theme-liquid-glass .agy-overlay .agy-overlay-item:hover,
      :root.agy-theme-liquid-glass .agy-overlay .agy-overlay-item[data-highlighted] {
        background-color: rgba(255, 255, 255, 0.11) !important;
      }
      :root.agy-theme-liquid-glass .agy-lg-glass-popover > div:not([role="menuitem"]):not([role="option"]):not([role="button"]):not(button) {
        background-color: transparent !important;
        background-image: none !important;
        border-color: transparent !important;
      }
      /* Sidebar row hover actions: keep transparent background & reserve exact title width so text never overlaps [Archive][Pin][⋮] */
      :root.agy-theme-liquid-glass body[data-agy-theme] .agy-sidebar-row .agy-row-actions,
      :root.agy-theme-liquid-glass body[data-agy-theme] .agy-sidebar-row .agy-row-actions::before,
      :root.agy-theme-liquid-glass body[data-agy-theme] .agy-sidebar-row .agy-row-shortcut-badge,
      :root.agy-theme-liquid-glass body[data-agy-theme] .agy-sidebar-row .agy-row-shortcut-badge::before {
        background: none !important;
        background-color: transparent !important;
        background-image: none !important;
      }
      :root.agy-theme-liquid-glass .agy-sidebar-row:is(:hover, :focus-within, :has(.agy-row-actions.opacity-100)):has(.agy-row-actions) .agy-row-status {
        width: 0 !important;
        overflow: hidden !important;
      }
      :root.agy-theme-liquid-glass .agy-sidebar-row:is(:hover, :focus-within, :has(.agy-row-actions.opacity-100)):has(.agy-row-actions) > div.grow {
        padding-right: 72px !important;
      }

      /* Dynamic Island — Sleek Crystal Capsule (1-to-1 with v1/v2 videos) */
      :root.agy-theme-liquid-glass #antigravity-music-island {
        top: 5px;
        height: 27px;
        min-width: 196px;
        max-width: min(440px, calc(100vw - 410px));
        padding: 0 11px 0 4px;
        font-size: 12px;
        background: rgba(14, 22, 34, 0.38);
        background-image: linear-gradient(180deg, rgba(255, 255, 255, 0.08) 0%, rgba(12, 20, 32, 0.20) 100%);
        backdrop-filter: blur(22px) saturate(190%);
        -webkit-backdrop-filter: blur(22px) saturate(190%);
        border: 1px solid rgba(255, 255, 255, 0.14);
        box-shadow: 0 6px 18px rgba(0, 0, 0, 0.24), inset 0 1px 0 rgba(255, 255, 255, 0.14);
        color: #ffffff;
        outline: none;
      }
      :root.agy-theme-liquid-glass #antigravity-music-island:hover,
      :root.agy-theme-liquid-glass #antigravity-music-island.is-open,
      :root.agy-theme-liquid-glass #antigravity-music-island.is-playing {
        border-color: rgba(255, 255, 255, 0.26);
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.34), inset 0 1px 0 rgba(255, 255, 255, 0.22);
      }
      :root.agy-theme-liquid-glass .agy-mi-cover-btn {
        width: 20px;
        height: 20px;
        min-width: 20px;
        border-color: rgba(255, 255, 255, 0.22);
        background: rgba(255, 255, 255, 0.14);
        color: #ffffff;
      }
      :root.agy-theme-liquid-glass .agy-mi-text-wrap,
      :root.agy-theme-liquid-glass .agy-mi-text-wrap.is-lyric {
        color: #ffffff;
        font-weight: 600;
      }
      :root.agy-theme-liquid-glass .agy-mi-eq {
        height: 11px;
        gap: 2px;
      }
      :root.agy-theme-liquid-glass .agy-mi-eq span {
        width: 1.8px;
        border-radius: 999px;
        background: #ffffff;
      }

      /* Mini-Player Popover — Ultra-Clean Apple Liquid Glass Card */
      :root.agy-theme-liquid-glass #antigravity-music-popover {
        top: 40px;
        width: min(276px, calc(100vw - 24px));
        padding: 13px 14px 11px;
        border-radius: 22px;
        background: rgba(11, 18, 28, 0.82);
        background-image: linear-gradient(175deg, rgba(255, 255, 255, 0.10) 0%, rgba(10, 16, 26, 0.46) 100%);
        backdrop-filter: blur(38px) saturate(195%);
        -webkit-backdrop-filter: blur(38px) saturate(195%);
        border: 1px solid rgba(255, 255, 255, 0.16);
        box-shadow: 0 24px 60px rgba(0, 0, 0, 0.58), inset 0 1px 0 rgba(255, 255, 255, 0.20);
        color: #ffffff;
      }
      :root.agy-theme-liquid-glass #antigravity-music-popover .agy-mp-controls {
        margin-bottom: 0 !important;
      }
      :root.agy-theme-liquid-glass .agy-mp-cover-stage {
        border-radius: 14px;
        background: rgba(255, 255, 255, 0.06);
        box-shadow: 0 12px 28px rgba(0, 0, 0, 0.50), 0 0 0 1px rgba(255, 255, 255, 0.10);
      }
      :root.agy-theme-liquid-glass .agy-mp-viz-strip,
      :root.agy-theme-liquid-glass .agy-mp-cover-like {
        display: none !important;
      }
      :root.agy-theme-liquid-glass .agy-mp-lyric-preview {
        color: #ffffff;
        font-weight: 600;
        min-height: 20px;
        margin: 10px 0 8px;
      }
      :root.agy-theme-liquid-glass .agy-mp-title {
        width: 100%;
        color: #ffffff;
        font-size: 15px;
        line-height: 1.25;
        letter-spacing: -0.01em;
      }
      :root.agy-theme-liquid-glass .agy-mp-artist {
        flex: 1;
        min-width: 0;
        color: rgba(226, 238, 250, 0.70);
        font-size: 12px;
      }
      :root.agy-theme-liquid-glass .agy-mp-source-link {
        background: rgba(125, 211, 252, 0.08);
        border: 1px solid rgba(125, 211, 252, 0.18);
        border-radius: 999px;
        padding: 2px 8px;
        color: #7dd3fc;
        font-size: 10.5px;
        font-weight: 600;
      }
      :root.agy-theme-liquid-glass .agy-mp-source-link:hover {
        background: rgba(125, 211, 252, 0.18);
        border-color: rgba(125, 211, 252, 0.42);
        color: #e0f2fe;
      }
      :root.agy-theme-liquid-glass .agy-mp-range {
        height: 3.5px;
        background: linear-gradient(
          to right,
          rgba(255, 255, 255, 0.94) 0%,
          rgba(255, 255, 255, 0.94) var(--agy-seek-pct, 0%),
          rgba(255, 255, 255, 0.20) var(--agy-seek-pct, 0%)
        );
        accent-color: #ffffff;
      }
      :root.agy-theme-liquid-glass .agy-mp-range::-webkit-slider-thumb {
        width: 10px;
        height: 10px;
        background: #ffffff;
        border: none;
        box-shadow: 0 0 8px rgba(255, 255, 255, 0.72);
        opacity: 0;
        transform: scale(0.75);
        transition: opacity 0.16s ease, transform 0.16s ease;
      }
      :root.agy-theme-liquid-glass .agy-mp-range:hover::-webkit-slider-thumb,
      :root.agy-theme-liquid-glass .agy-mp-range:active::-webkit-slider-thumb {
        opacity: 1;
        transform: scale(1);
      }
      :root.agy-theme-liquid-glass .agy-mp-times {
        color: rgba(226, 238, 250, 0.64);
      }
      :root.agy-theme-liquid-glass .agy-mp-ctrl-btn,
      :root.agy-theme-liquid-glass .agy-mp-ctrl-btn.is-primary {
        background: transparent !important;
        border: none !important;
        box-shadow: none !important;
        color: rgba(255, 255, 255, 0.92) !important;
        border-radius: 50%;
      }
      :root.agy-theme-liquid-glass .agy-mp-ctrl-btn:hover,
      :root.agy-theme-liquid-glass .agy-mp-ctrl-btn.is-primary:hover {
        background: rgba(255, 255, 255, 0.12) !important;
        color: #ffffff !important;
        filter: none;
      }
      :root.agy-theme-liquid-glass .agy-mp-ctrl-btn.is-active {
        color: #7dd3fc !important;
        background: rgba(125, 211, 252, 0.14) !important;
      }

      /* Fullscreen Lyrics Theater — Ambient Blurred Cover + Pure White Karaoke (1-to-1 with v2/frame_006) */
      :root.agy-theme-liquid-glass #antigravity-music-lyrics-modal {
        background: rgba(12, 12, 16, 0.96);
        color: #ffffff;
      }
      :root.agy-theme-liquid-glass .agy-ml-bg-blur {
        inset: -80px;
        filter: blur(92px) brightness(0.76) saturate(1.75);
        opacity: 0.96;
        transform: scale(1.18);
      }
      :root.agy-theme-liquid-glass .agy-ml-bg-vignette {
        background:
          radial-gradient(circle at 28% 48%, rgba(255, 255, 255, 0.06) 0%, transparent 56%),
          radial-gradient(circle at 68% 52%, rgba(8, 10, 14, 0.12) 0%, rgba(6, 6, 12, 0.56) 86%);
      }
      :root.agy-theme-liquid-glass .agy-ml-topbar #agy-ml-source-badge,
      :root.agy-theme-liquid-glass .agy-ml-topbar .agy-ml-topbar-right {
        opacity: 0;
        pointer-events: none;
        transition: opacity 0.22s ease;
      }
      :root.agy-theme-liquid-glass .agy-ml-topbar:hover #agy-ml-source-badge,
      :root.agy-theme-liquid-glass .agy-ml-topbar:hover .agy-ml-topbar-right,
      :root.agy-theme-liquid-glass .agy-ml-topbar:focus-within #agy-ml-source-badge,
      :root.agy-theme-liquid-glass .agy-ml-topbar:focus-within .agy-ml-topbar-right {
        opacity: 0.94;
        pointer-events: auto;
      }
      :root.agy-theme-liquid-glass .agy-ml-collapse-btn {
        background: transparent;
        border-color: transparent;
        color: rgba(255, 255, 255, 0.72);
      }
      :root.agy-theme-liquid-glass .agy-ml-collapse-btn:hover {
        background: rgba(255, 255, 255, 0.12);
        border-color: rgba(255, 255, 255, 0.18);
        color: #ffffff;
      }
      :root.agy-theme-liquid-glass .agy-ml-art,
      :root.agy-theme-liquid-glass .agy-ml-art-placeholder {
        width: min(276px, 36vh);
        height: min(276px, 36vh);
        border-radius: 16px;
        border: 1px solid rgba(255, 255, 255, 0.12);
        box-shadow: 0 28px 68px rgba(0, 0, 0, 0.52);
        margin-bottom: 16px;
      }
      :root.agy-theme-liquid-glass .agy-ml-left {
        max-width: 296px;
        margin: 0 auto;
      }
      :root.agy-theme-liquid-glass #agy-ml-like,
      :root.agy-theme-liquid-glass #agy-ml-shuffle,
      :root.agy-theme-liquid-glass #agy-ml-repeat {
        display: none !important;
      }
      :root.agy-theme-liquid-glass .agy-ml-left .agy-mp-controls {
        gap: 24px !important;
        margin-top: 8px !important;
        margin-bottom: 4px !important;
      }
      :root.agy-theme-liquid-glass .agy-ml-left .agy-mp-vol-row {
        border-top: none !important;
        padding-top: 4px !important;
        opacity: 0;
        transition: opacity 0.22s ease;
      }
      :root.agy-theme-liquid-glass .agy-ml-left:hover .agy-mp-vol-row,
      :root.agy-theme-liquid-glass .agy-ml-left:focus-within .agy-mp-vol-row {
        opacity: 0.92;
      }
      :root.agy-theme-liquid-glass .agy-ml-track-title {
        color: #ffffff;
        font-size: 18px;
        text-align: center;
      }
      :root.agy-theme-liquid-glass .agy-ml-track-artist {
        color: rgba(255, 255, 255, 0.64);
        font-size: 13px;
        text-align: center;
      }
      :root.agy-theme-liquid-glass .agy-ml-lyrics-scroll {
        overflow-x: hidden !important;
        scrollbar-width: none !important;
        padding: 20vh 14px 24vh 4px;
        border: none !important;
        box-shadow: none !important;
        -webkit-mask-image: linear-gradient(180deg, transparent 0%, #000 16%, #000 84%, transparent 100%);
        mask-image: linear-gradient(180deg, transparent 0%, #000 16%, #000 84%, transparent 100%);
      }
      :root.agy-theme-liquid-glass .agy-ml-lyrics-scroll::-webkit-scrollbar {
        display: none !important;
        width: 0 !important;
        height: 0 !important;
      }
      :root.agy-theme-liquid-glass .agy-ml-line {
        font-size: clamp(22px, 2.35vw, 31px);
        font-weight: 700;
        line-height: 1.32;
        padding: 8px 4px;
        margin: 2px 0;
        color: rgba(255, 255, 255, 0.34);
        background: transparent !important;
        border-radius: 0;
        filter: blur(0.35px);
        transition: color 0.28s ease, transform 0.30s cubic-bezier(0.22, 1, 0.36, 1), filter 0.28s ease, text-shadow 0.28s ease;
      }
      :root.agy-theme-liquid-glass .agy-ml-line.is-past {
        color: rgba(255, 255, 255, 0.28);
        filter: blur(0.45px);
      }
      :root.agy-theme-liquid-glass .agy-ml-line.is-future {
        color: rgba(255, 255, 255, 0.42);
        filter: blur(0.3px);
      }
      :root.agy-theme-liquid-glass .agy-ml-line:hover {
        color: rgba(255, 255, 255, 0.84);
        filter: blur(0px);
        background: transparent !important;
      }
      :root.agy-theme-liquid-glass .agy-ml-line.is-active {
        color: #ffffff;
        font-weight: 700;
        filter: blur(0px);
        background: transparent !important;
        transform: scale(1.02);
        text-shadow: 0 0 28px rgba(255, 255, 255, 0.50), 0 2px 12px rgba(0, 0, 0, 0.45);
      }
      :root.agy-theme-liquid-glass .agy-ml-sync-pill {
        background: rgba(18, 22, 32, 0.76);
        backdrop-filter: blur(18px);
        -webkit-backdrop-filter: blur(18px);
        border: 1px solid rgba(255, 255, 255, 0.18);
        color: #ffffff;
      }
      :root.agy-theme-liquid-glass .agy-ml-sync-pill:hover {
        background: rgba(255, 255, 255, 0.18);
      }
      :root.agy-theme-liquid-glass .agy-ml-spinner {
        border-color: rgba(255, 255, 255, 0.18);
        border-top-color: #7dd3fc;
      }

      /* Music Hub Modal & Auth Modal — Frosted Crystal Shell */
      :root.agy-theme-liquid-glass #antigravity-music-hub-modal {
        border-radius: 18px;
        background: rgba(11, 17, 28, 0.62);
        backdrop-filter: blur(28px) saturate(185%);
        -webkit-backdrop-filter: blur(28px) saturate(185%);
        border: 1px solid rgba(255, 255, 255, 0.18);
        box-shadow: 0 28px 72px rgba(0, 0, 0, 0.62), inset 0 1px 0 rgba(255, 255, 255, 0.20);
      }
      :root.agy-theme-liquid-glass .agy-mh-header {
        background: linear-gradient(90deg, rgba(255, 255, 255, 0.08) 0%, rgba(12, 18, 30, 0.52) 100%);
        border-bottom: 1px solid rgba(255, 255, 255, 0.12);
      }
      :root.agy-theme-liquid-glass .agy-mh-brand {
        color: #f0f8ff;
        border-right-color: rgba(255, 255, 255, 0.14);
      }
      :root.agy-theme-liquid-glass .agy-mh-tab {
        border-radius: 999px;
        border: 1px solid rgba(255, 255, 255, 0.14);
        background: rgba(255, 255, 255, 0.06);
        color: rgba(240, 248, 255, 0.88);
      }
      :root.agy-theme-liquid-glass .agy-mh-tab:hover {
        background: rgba(255, 255, 255, 0.15);
        border-color: rgba(125, 211, 252, 0.56);
        color: #ffffff;
      }
      :root.agy-theme-liquid-glass .agy-mh-tab.is-active,
      :root.agy-theme-liquid-glass .agy-mh-tab.is-accent {
        background: rgba(125, 211, 252, 0.22);
        border-color: rgba(125, 211, 252, 0.72);
        color: #ffffff;
      }
      :root.agy-theme-liquid-glass .agy-mh-banner {
        background: rgba(56, 189, 248, 0.14);
        border-bottom-color: rgba(125, 211, 252, 0.26);
        color: #e0f2fe;
      }
      :root.agy-theme-liquid-glass .agy-mh-webview-wrap,
      :root.agy-theme-liquid-glass #antigravity-ytm-webview {
        background: #0b111c;
      }
      :root.agy-theme-liquid-glass .agy-ma-card {
        border-radius: 20px;
        background: rgba(13, 18, 28, 0.88);
        backdrop-filter: blur(32px) saturate(185%);
        -webkit-backdrop-filter: blur(32px) saturate(185%);
        border: 1px solid rgba(255, 255, 255, 0.16);
        box-shadow: 0 28px 72px rgba(0, 0, 0, 0.70), inset 0 1px 0 rgba(255, 255, 255, 0.16);
      }
      :root.agy-theme-liquid-glass .agy-ma-steps {
        background: rgba(125, 211, 252, 0.08);
        border-color: rgba(125, 211, 252, 0.24);
        border-radius: 12px;
      }
      :root.agy-theme-liquid-glass .agy-ma-steps code {
        background: rgba(125, 211, 252, 0.18);
        color: #e0f2fe;
      }
      :root.agy-theme-liquid-glass .agy-ma-textarea {
        border-radius: 12px;
        border-color: rgba(255, 255, 255, 0.16);
        background: rgba(8, 12, 20, 0.78);
      }
      :root.agy-theme-liquid-glass .agy-ma-textarea:focus {
        border-color: rgba(125, 211, 252, 0.76);
      }

      /* Corner Dock, Wallpaper Menu, Token Popover & Sliders — Crystal Glass */
      :root.agy-theme-liquid-glass #antigravity-wallpaper-ctrl,
      :root.agy-theme-liquid-glass #antigravity-swarm-corner-btn {
        border-radius: 999px !important;
        background: rgba(12, 18, 28, 0.44) !important;
        border: 1px solid rgba(255, 255, 255, 0.18) !important;
        backdrop-filter: blur(18px) saturate(185%) !important;
        -webkit-backdrop-filter: blur(18px) saturate(185%) !important;
        box-shadow: 0 6px 20px rgba(0, 0, 0, 0.30), inset 0 1px 0 rgba(255, 255, 255, 0.22) !important;
        color: rgba(244, 248, 252, 0.94) !important;
      }
      :root.agy-theme-liquid-glass #antigravity-wallpaper-ctrl:hover,
      :root.agy-theme-liquid-glass #antigravity-swarm-corner-btn:hover,
      :root.agy-theme-liquid-glass #antigravity-token-pill:hover {
        border-color: rgba(125, 211, 252, 0.68) !important;
        background: rgba(255, 255, 255, 0.14) !important;
      }
      :root.agy-theme-liquid-glass #antigravity-swarm-corner-btn.has-subagents {
        background: rgba(56, 189, 248, 0.22) !important;
        border-color: rgba(125, 211, 252, 0.66) !important;
        color: #f0f9ff !important;
      }
      :root.agy-theme-liquid-glass #antigravity-wallpaper-menu,
      :root.agy-theme-liquid-glass #antigravity-token-popover {
        border-radius: 18px;
        background: rgba(12, 18, 28, 0.72);
        backdrop-filter: blur(28px) saturate(195%);
        -webkit-backdrop-filter: blur(28px) saturate(195%);
        border: 1px solid rgba(255, 255, 255, 0.18);
        box-shadow: 0 22px 58px rgba(0, 0, 0, 0.54), inset 0 1px 0 rgba(255, 255, 255, 0.20);
      }
      /* Swarm Modal — Airy Luminous Liquid Glass */
      :root.agy-theme-liquid-glass #antigravity-swarm-modal {
        background: rgba(8, 16, 28, 0.26) !important;
        backdrop-filter: blur(8px) !important;
        -webkit-backdrop-filter: blur(8px) !important;
      }
      :root.agy-theme-liquid-glass #antigravity-swarm-card {
        border-radius: 22px !important;
        background-color: rgba(18, 30, 48, 0.44) !important;
        background-image: linear-gradient(168deg, rgba(255, 255, 255, 0.14) 0%, rgba(186, 230, 253, 0.05) 28%, rgba(12, 22, 36, 0.34) 100%) !important;
        backdrop-filter: blur(28px) saturate(195%) brightness(1.04) !important;
        -webkit-backdrop-filter: blur(28px) saturate(195%) brightness(1.04) !important;
        border: 1px solid rgba(255, 255, 255, 0.22) !important;
        box-shadow: 0 28px 72px rgba(0, 0, 0, 0.42), inset 0 1px 0 rgba(255, 255, 255, 0.28) !important;
      }
      :root.agy-theme-liquid-glass #agy-swarm-viewport {
        border-radius: 16px !important;
        background-color: rgba(255, 255, 255, 0.035) !important;
        background-image:
          radial-gradient(circle at 20% 20%, rgba(125, 211, 252, 0.08) 0%, transparent 48%),
          radial-gradient(rgba(255, 255, 255, 0.08) 1px, transparent 1px) !important;
        background-size: 100% 100%, 24px 24px !important;
        border: 1px solid rgba(255, 255, 255, 0.14) !important;
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.10) !important;
      }
      :root.agy-theme-liquid-glass #agy-swarm-hint-pill {
        border-radius: 999px !important;
        padding: 4px 11px !important;
        background: rgba(18, 32, 50, 0.44) !important;
        backdrop-filter: blur(12px) saturate(175%) !important;
        -webkit-backdrop-filter: blur(12px) saturate(175%) !important;
        border: 1px solid rgba(255, 255, 255, 0.16) !important;
        color: rgba(226, 240, 255, 0.86) !important;
      }
      :root.agy-theme-liquid-glass #agy-swarm-detail-card,
      :root.agy-theme-liquid-glass #antigravity-swarm-card > div:last-child:not(#agy-swarm-viewport) {
        border-radius: 16px !important;
        background: rgba(255, 255, 255, 0.07) !important;
        background-image: linear-gradient(175deg, rgba(255, 255, 255, 0.08) 0%, rgba(16, 28, 44, 0.22) 100%) !important;
        border: 1px solid rgba(255, 255, 255, 0.16) !important;
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.14) !important;
      }
      :root.agy-theme-liquid-glass #agy-swarm-task-box {
        border-radius: 10px !important;
        background: rgba(255, 255, 255, 0.06) !important;
        border: 1px solid rgba(255, 255, 255, 0.11) !important;
      }
      :root.agy-theme-liquid-glass .agy-wp-thumb-btn {
        border-radius: 9px;
        border-color: rgba(255, 255, 255, 0.14);
      }
      :root.agy-theme-liquid-glass .agy-wp-thumb-btn:hover {
        border-color: rgba(125, 211, 252, 0.72);
      }
      :root.agy-theme-liquid-glass .agy-wp-thumb-btn.is-active {
        border-color: #7dd3fc;
        box-shadow: 0 0 0 1px rgba(125, 211, 252, 0.65), 0 6px 16px rgba(0, 0, 0, 0.42);
      }
      :root.agy-theme-liquid-glass .agy-wp-thumb-pins {
        background: rgba(56, 189, 248, 0.92);
        border-color: rgba(224, 242, 254, 0.55);
        border-radius: 5px;
      }
      :root.agy-theme-liquid-glass .agy-wp-menu-chip {
        border-radius: 999px;
        border-color: rgba(255, 255, 255, 0.14);
        background: rgba(255, 255, 255, 0.06);
      }
      :root.agy-theme-liquid-glass .agy-wp-menu-chip:hover {
        background: rgba(125, 211, 252, 0.18);
        border-color: rgba(125, 211, 252, 0.62);
      }
      :root.agy-theme-liquid-glass .agy-wp-menu-chip.is-active,
      :root.agy-theme-liquid-glass .agy-wp-menu-pill.is-on {
        background: rgba(56, 189, 248, 0.28);
        border-color: rgba(125, 211, 252, 0.78);
        color: #ffffff;
        border-radius: 999px;
      }
      :root.agy-theme-liquid-glass .agy-wp-menu-pill.is-off {
        border-radius: 999px;
      }
      :root.agy-theme-liquid-glass .agy-wp-slider {
        height: 4px;
        border-radius: 999px;
        background: linear-gradient(
          to right,
          #7dd3fc 0%,
          #7dd3fc var(--agy-slider-pct, 50%),
          rgba(255, 255, 255, 0.16) var(--agy-slider-pct, 50%)
        );
      }
      :root.agy-theme-liquid-glass .agy-wp-slider::-webkit-slider-thumb {
        width: 14px;
        height: 14px;
        border-radius: 50%;
        background: #ffffff;
        border: 2px solid #7dd3fc;
        box-shadow: 0 0 10px rgba(125, 211, 252, 0.75);
      }

      /* Styles Studio Modal — 1-to-1 Frosted Slate Liquid Glass (v1/frame_027..028, v2/frame_022..023) */
      :root.agy-theme-liquid-glass #antigravity-styles-modal {
        background: rgba(5, 9, 16, 0.56);
        backdrop-filter: blur(18px);
        -webkit-backdrop-filter: blur(18px);
      }
      :root.agy-theme-liquid-glass .agy-st-card {
        width: min(560px, 100%);
        border-radius: 22px;
        background: rgba(13, 18, 28, 0.86);
        background-image: linear-gradient(175deg, rgba(255, 255, 255, 0.07) 0%, rgba(10, 15, 24, 0.88) 38%, rgba(8, 12, 20, 0.94) 100%);
        backdrop-filter: blur(32px) saturate(190%);
        -webkit-backdrop-filter: blur(32px) saturate(190%);
        border: 1px solid rgba(255, 255, 255, 0.15);
        box-shadow: 0 28px 80px rgba(0, 0, 0, 0.68), inset 0 1px 0 rgba(255, 255, 255, 0.16);
        color: #f4f8fc;
      }
      :root.agy-theme-liquid-glass .agy-st-title {
        color: #ffffff;
      }
      :root.agy-theme-liquid-glass .agy-st-section-lbl {
        color: rgba(196, 216, 238, 0.64);
      }
      :root.agy-theme-liquid-glass .agy-st-theme-btn {
        border-radius: 14px;
        border-color: rgba(255, 255, 255, 0.12);
        background: rgba(255, 255, 255, 0.04);
      }
      :root.agy-theme-liquid-glass .agy-st-theme-btn:hover {
        border-color: rgba(125, 211, 252, 0.52);
        background: rgba(125, 211, 252, 0.09);
      }
      :root.agy-theme-liquid-glass .agy-st-theme-btn.is-active {
        border-color: rgba(125, 211, 252, 0.86);
        background: linear-gradient(160deg, rgba(56, 189, 248, 0.18) 0%, rgba(14, 22, 36, 0.82) 100%);
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.42), inset 0 1px 0 rgba(255, 255, 255, 0.18);
      }
      :root.agy-theme-liquid-glass .agy-st-theme-preview {
        border-radius: 10px;
        border-color: rgba(255, 255, 255, 0.16);
      }
      :root.agy-theme-liquid-glass .agy-st-active-pill {
        border-radius: 999px;
        background: rgba(56, 189, 248, 0.28);
        border: 1px solid rgba(125, 211, 252, 0.65);
        color: #e0f2fe;
      }
      :root.agy-theme-liquid-glass .agy-st-panel-box {
        border-radius: 16px;
        background: rgba(255, 255, 255, 0.035);
        border: 1px solid rgba(255, 255, 255, 0.10);
        gap: 12px;
      }
      /* Liquid Glass Curated Scene Preset Grid (2-column orb cards like v1/frame_028 & v2/frame_023) */
      .agy-lg-preset-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 8px;
        margin-bottom: 14px;
      }
      @media (max-width: 500px) {
        .agy-lg-preset-grid { grid-template-columns: 1fr; }
      }
      .agy-lg-preset-btn {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 9px 11px;
        border-radius: 13px;
        border: 1px solid rgba(255, 255, 255, 0.10);
        background: rgba(255, 255, 255, 0.035);
        color: #f0f8ff;
        text-align: left;
        cursor: pointer;
        transition: border-color 0.18s ease, background-color 0.18s ease, box-shadow 0.2s ease, transform 0.12s ease;
      }
      .agy-lg-preset-btn:hover {
        border-color: rgba(125, 211, 252, 0.48);
        background: rgba(255, 255, 255, 0.075);
      }
      .agy-lg-preset-btn.is-active {
        border-color: rgba(125, 211, 252, 0.88);
        background: linear-gradient(155deg, rgba(56, 189, 248, 0.18) 0%, rgba(16, 28, 44, 0.72) 100%);
        box-shadow: 0 0 0 1px rgba(125, 211, 252, 0.28), 0 6px 20px rgba(0, 0, 0, 0.34);
      }
      .agy-lg-preset-orb {
        width: 30px;
        height: 30px;
        border-radius: 9px;
        flex-shrink: 0;
        border: 1px solid rgba(255, 255, 255, 0.20);
        position: relative;
        overflow: hidden;
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.32), 0 3px 10px rgba(0, 0, 0, 0.35);
      }
      .agy-lg-preset-orb::after {
        content: "";
        position: absolute;
        width: 7px;
        height: 7px;
        border-radius: 50%;
        left: 6px;
        bottom: 5px;
        background: var(--agy-orb-dot, #7dd3fc);
        box-shadow: 0 0 8px var(--agy-orb-dot, #7dd3fc);
      }
      .agy-lg-preset-name {
        font-size: 12.5px;
        font-weight: 700;
        line-height: 1.2;
        color: #f4f9ff;
      }
      .agy-lg-preset-desc {
        font-size: 10.5px;
        line-height: 1.28;
        color: rgba(204, 222, 240, 0.68);
        margin-top: 2px;
      }
      /* Liquid Glass Slider Rows & iOS Pill Switches */
      .agy-lg-slider-block {
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .agy-lg-slider-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        font-size: 12px;
        color: rgba(226, 238, 250, 0.88);
      }
      .agy-lg-val-badge {
        font-family: var(--agy-font-mono, "Cascadia Mono", Consolas, monospace);
        font-size: 11px;
        font-weight: 700;
        padding: 2px 7px;
        border-radius: 6px;
        background: rgba(255, 255, 255, 0.08);
        border: 1px solid rgba(255, 255, 255, 0.12);
        color: #f0f8ff;
        min-width: 38px;
        text-align: center;
      }
      .agy-lg-switch-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        padding: 7px 2px;
        border-bottom: 1px solid rgba(255, 255, 255, 0.07);
        background: transparent;
        border-left: none;
        border-right: none;
        border-top: none;
        width: 100%;
        color: rgba(236, 244, 252, 0.92);
        font-size: 12.5px;
        cursor: pointer;
        text-align: left;
      }
      .agy-lg-switch-row:last-child {
        border-bottom: none;
        padding-bottom: 2px;
      }
      .agy-lg-switch {
        position: relative;
        width: 40px;
        height: 22px;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.16);
        border: 1px solid rgba(255, 255, 255, 0.16);
        flex-shrink: 0;
        transition: background-color 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease;
      }
      .agy-lg-switch::after {
        content: "";
        position: absolute;
        top: 2px;
        left: 2px;
        width: 16px;
        height: 16px;
        border-radius: 50%;
        background: #ffffff;
        box-shadow: 0 2px 6px rgba(0, 0, 0, 0.38);
        transition: transform 0.2s cubic-bezier(0.22, 1, 0.36, 1);
      }
      .agy-lg-switch-row.is-on .agy-lg-switch {
        background: linear-gradient(135deg, #93c5fd 0%, #38bdf8 100%);
        border-color: rgba(186, 230, 253, 0.85);
        box-shadow: 0 0 12px rgba(56, 189, 248, 0.45);
      }
      .agy-lg-switch-row.is-on .agy-lg-switch::after {
        transform: translateX(18px);
      }
      .agy-swarm-node-g:focus-visible {
        outline: none;
      }
      .agy-swarm-node-g:focus-visible rect:first-of-type {
        stroke: rgb(var(--agy-accent-bright-rgb, 255, 68, 82)) !important;
        stroke-width: 2.4px !important;
        stroke-dasharray: 4 2;
      }
      @media (prefers-reduced-motion: reduce) {
        .agy-milk-input-box.agy-milk-thinking,
        .agy-milk-greeting-anim,
        .agy-swarm-edge-active,
        .agy-swarm-node-pulse,
        .agy-wp-menu-chip.is-lock-pulse,
        .agy-mi-eq.is-playing span,
        .agy-mp-viz-strip.is-playing span,
        .agy-mi-text-inner {
          animation: none !important;
        }
        #antigravity-wallpaper-layer,
        #antigravity-wp-spotlight,
        #agy-milk-chat-frame,
        .agy-milk-dialog-box,
        .agy-milk-input-box,
        .agy-milk-sidebar,
        .agy-milk-header,
        .agy-milk-greeting,
        .agy-wp-thumb-btn,
        .agy-wp-menu-chip {
          transition: none !important;
        }
      }
    `;
    if (style.textContent !== nextCss) {
      style.textContent = nextCss;
    }
  }

  function hideChatFrameBackdrop() {
    if (milkFrameRaf && typeof cancelAnimationFrame === 'function') {
      try { cancelAnimationFrame(milkFrameRaf); } catch (_) {}
      milkFrameRaf = 0;
    }
    if (milkChatFrameEl && milkChatFrameEl.style) {
      milkChatFrameEl.style.display = 'none';
    }
    if (milkScrollFeedEl && milkScrollFeedEl.classList) {
      try { milkScrollFeedEl.classList.remove('agy-milk-scroll-feed'); } catch (_) {}
    }
    milkScrollFeedEl = null;
    milkFrameStageEl = null;
    milkFrameFeedEl = null;
    milkFrameColEl = null;
  }

  function syncChatFrameGeometry() {
    milkFrameRaf = 0;
    const frame = milkChatFrameEl;
    const stage = milkFrameStageEl;
    const feed = milkFrameFeedEl;
    const col = milkFrameColEl;
    if (!frame || !stage || !feed || !col || !stage.isConnected || !feed.isConnected || !col.isConnected) {
      if (frame && frame.style) frame.style.display = 'none';
      return;
    }
    try {
      const stageRect = stage.getBoundingClientRect();
      const feedRect = feed.getBoundingClientRect();
      const colRect = col.getBoundingClientRect();
      const visTop = Math.max(feedRect.top, colRect.top);
      const visBottom = Math.min(feedRect.bottom, colRect.bottom);
      const h = visBottom - visTop;
      if (colRect.width < 120 || h < 24) {
        frame.style.display = 'none';
        if (col.classList) col.classList.remove('agy-milk-dialog-framed');
        return;
      }
      if (col.classList && !col.classList.contains('agy-milk-dialog-framed')) {
        col.classList.add('agy-milk-dialog-framed');
      }
      const left = Math.round(colRect.left - stageRect.left - (stage.clientLeft || 0));
      const rawTop = Math.round(visTop - stageRect.top - (stage.clientTop || 0));
      const topPad = (rawTop >= 0 && rawTop <= 6) ? 4 : 0;
      const top = rawTop + topPad;
      const width = Math.round(colRect.width);
      const height = Math.max(24, Math.round(h) - topPad);
      frame.style.left = `${left}px`;
      frame.style.top = `${top}px`;
      frame.style.width = `${width}px`;
      frame.style.height = `${height}px`;
      frame.style.display = 'block';
    } catch (_) {
      frame.style.display = 'none';
    }
  }

  function scheduleChatFrameSync() {
    if (milkFrameRaf) return;
    if (typeof requestAnimationFrame === 'function') {
      milkFrameRaf = requestAnimationFrame(syncChatFrameGeometry);
    } else {
      syncChatFrameGeometry();
    }
  }

  function syncPromptBarSpacing(feed, box, inChat) {
    if (!box) return;
    try {
      const surfaceEl = (typeof box.querySelector === 'function' ? box.querySelector('.agy-milk-input-surface') : null) || box;
      const bar = typeof document.getElementById === 'function' ? document.getElementById('antigravity-token-stats-bar') : null;
      const TARGET_GAP = 6;

      let actualTopGap = TARGET_GAP;
      if (inChat && feed && typeof feed.getBoundingClientRect === 'function' && typeof surfaceEl.getBoundingClientRect === 'function') {
        const feedRect = feed.getBoundingClientRect();
        const surfaceRect = surfaceEl.getBoundingClientRect();
        const curBoxMt = parseFloat(box.style && box.style.marginTop) || 0;
        const rawTopGap = (surfaceRect.top - feedRect.bottom) - curBoxMt;
        if (rawTopGap >= -4 && rawTopGap <= 18) {
          const nextBoxMt = Math.max(0, Math.min(12, Math.round(TARGET_GAP - rawTopGap)));
          if (Math.abs(nextBoxMt - curBoxMt) >= 1) {
            box.style.marginTop = `${nextBoxMt}px`;
          }
          actualTopGap = rawTopGap + nextBoxMt;
        } else if (box.style && box.style.marginTop) {
          box.style.removeProperty('margin-top');
        }
      } else if (box.style && box.style.marginTop) {
        box.style.removeProperty('margin-top');
      }

      if (bar && bar.isConnected && typeof bar.getBoundingClientRect === 'function' && typeof surfaceEl.getBoundingClientRect === 'function') {
        const sRect = surfaceEl.getBoundingClientRect();
        const bRect = bar.getBoundingClientRect();
        const curBarMt = parseFloat(bar.style && bar.style.marginTop) || 0;
        const rawBotGap = (bRect.top - sRect.bottom) - curBarMt;
        if (rawBotGap >= -4 && rawBotGap <= 24) {
          const wantGap = (inChat && feed) ? Math.max(4, Math.min(10, Math.round(actualTopGap))) : 6;
          const nextBarMt = Math.max(-12, Math.min(12, Math.round(wantGap - rawBotGap)));
          if (Math.abs(nextBarMt - curBarMt) >= 1) {
            bar.style.marginTop = `${nextBarMt}px`;
          }
        }
      }
    } catch (_) {}
  }

  function clearChatMessageBackdrops() {
    for (const node of milkBackdropNodes) {
      try {
        if (node && node.classList) {
          node.classList.remove('agy-milk-dialog-box');
          node.classList.remove('agy-milk-dialog-framed');
        }
      } catch (_) {}
    }
    milkBackdropNodes = [];
    hideChatFrameBackdrop();
  }

  function ensureSidebarAndHeaderTheme(stage, box, convId) {
    try {
      // 1. Detect & theme left sidebar
      const anchor = typeof document.querySelector === 'function'
        ? document.querySelector('button[aria-label*="New Conversation"], a[href="/"]')
        : null;
      let nextSidebar = null;
      if (anchor) {
        let cur = anchor.parentElement;
        while (cur && cur !== document.body && cur !== document.documentElement) {
          if (cur.contains && stage && cur.contains(stage)) break;
          const r = typeof cur.getBoundingClientRect === 'function' ? cur.getBoundingClientRect() : null;
          if (stage && cur.parentElement === stage.parentElement) {
            nextSidebar = cur;
            break;
          }
          if (r && r.width >= 140 && r.width <= 460 && r.height >= (window.innerHeight || 600) * 0.5) {
            nextSidebar = cur;
          }
          cur = cur.parentElement;
        }
      }
      if (milkSidebarEl && milkSidebarEl !== nextSidebar && milkSidebarEl.classList) {
        milkSidebarEl.classList.remove('agy-milk-sidebar');
      }
      if (nextSidebar && nextSidebar.classList) {
        nextSidebar.classList.add('agy-milk-sidebar');
        milkSidebarEl = nextSidebar;
        if (milkSidebarEl.dataset && milkSidebarEl.dataset.agyHoverWired !== '1' && typeof milkSidebarEl.addEventListener === 'function') {
          milkSidebarEl.dataset.agyHoverWired = '1';
          const clearActionStripInRow = (target) => {
            let row = target;
            while (row && row !== milkSidebarEl) {
              const r = typeof row.getBoundingClientRect === 'function' ? row.getBoundingClientRect() : null;
              if (r && r.width >= 120 && r.height >= 22 && r.height <= 64) {
                const kids = typeof row.querySelectorAll === 'function' ? row.querySelectorAll('div, span') : [];
                let stripLeft = 0;
                for (const el of kids) {
                  if (!el || el === row || isModOwnedNode(el)) continue;
                  const er = typeof el.getBoundingClientRect === 'function' ? el.getBoundingClientRect() : null;
                  if (!er || er.width > 220 || er.height > 48 || er.width < 16) continue;
                  const btns = typeof el.querySelectorAll === 'function' ? el.querySelectorAll('button, [role="button"], svg') : [];
                  let hasGradOrDarkBg = false;
                  try {
                    const est = window.getComputedStyle(el);
                    if (est && est.backgroundImage && est.backgroundImage.includes('gradient')) hasGradOrDarkBg = true;
                  } catch (_) {}
                  if ((btns.length >= 2 || hasGradOrDarkBg) && el.classList) {
                    if (!el.classList.contains('agy-milk-sidebar-actions-clear')) {
                      el.classList.add('agy-milk-sidebar-actions-clear');
                    }
                    if (btns.length >= 2 && (!stripLeft || er.left < stripLeft)) {
                      stripLeft = er.left;
                    }
                  }
                }
                break;
              }
              row = row.parentElement;
            }
          };
          const hoverFn = (e) => {
            if (!e || !e.target) return;
            clearActionStripInRow(e.target);
            if (typeof requestAnimationFrame === 'function') {
              requestAnimationFrame(() => clearActionStripInRow(e.target));
            }
            if (isLiquidGlassTheme()) {
              setTimeout(syncLgFloatingPopovers, 90);
              setTimeout(syncLgFloatingPopovers, 320);
              setTimeout(syncLgFloatingPopovers, 650);
            }
          };
          milkSidebarEl.addEventListener('mouseover', hoverFn, { passive: true });
          window.__antigravity_sidebar_hover_el = milkSidebarEl;
          window.__antigravity_sidebar_hover_fn = hoverFn;
        }
      }

      // Highlight active conversation row in sidebar
      let nextActiveItem = null;
      if (convId && milkSidebarEl && typeof milkSidebarEl.querySelectorAll === 'function') {
        const links = milkSidebarEl.querySelectorAll('a[href*="/c/"], button[data-conversation-id]');
        for (const item of links) {
          const href = item.getAttribute ? (item.getAttribute('href') || '') : '';
          const dataId = item.dataset ? item.dataset.conversationId : '';
          if ((href && href.includes(`/c/${convId}`)) || dataId === convId) {
            nextActiveItem = item;
            break;
          }
        }
      }
      if (milkActiveSidebarItem && milkActiveSidebarItem !== nextActiveItem && milkActiveSidebarItem.classList) {
        milkActiveSidebarItem.classList.remove('agy-milk-sidebar-active');
      }
      if (nextActiveItem && nextActiveItem.classList) {
        nextActiveItem.classList.add('agy-milk-sidebar-active');
      }
      milkActiveSidebarItem = nextActiveItem;

      // 2. Detect & theme top header/titlebar strips
      const nextHeaders = [];
      const addHeaderCandidate = (el) => {
        if (!el || nextHeaders.includes(el)) return;
        if (el === stage || el === milkSidebarEl || el === box) return;
        if (isModOwnedNode(el) || isNativeOverlayNode(el)) return;
        if (stage && el.contains && el.contains(stage)) return;
        if (box && el.contains && el.contains(box)) return;
        nextHeaders.push(el);
      };
      if (typeof document.querySelectorAll === 'function') {
        for (const hEl of document.querySelectorAll('header, [role="banner"], [role="menubar"], [class*="titlebar" i]')) {
          const hr = typeof hEl.getBoundingClientRect === 'function' ? hEl.getBoundingClientRect() : null;
          if (!hr || hr.height === 0 || (hr.top <= 84 && hr.height <= 68 && hr.width >= 300)) {
            addHeaderCandidate(hEl);
          }
        }
      }
      if (stage) {
        const searchRoots = [];
        let anc = stage.parentElement;
        let hops = 0;
        while (anc && hops < 10) {
          searchRoots.push(anc);
          if (anc === document.body) break;
          anc = anc.parentElement;
          hops++;
        }
        if (document.body && !searchRoots.includes(document.body)) {
          searchRoots.push(document.body);
        }
        for (const root of searchRoots) {
          if (!root || !root.children) continue;
          for (const ch of Array.from(root.children)) {
            if (!ch || ch === stage || ch === milkSidebarEl || ch === box) continue;
            if (isModOwnedNode(ch)) continue;
            if (ch.contains && (ch.contains(stage) || (box && ch.contains(box)))) continue;
            const r = typeof ch.getBoundingClientRect === 'function' ? ch.getBoundingClientRect() : null;
            if (!r) continue;
            if (r.top <= 84 && r.height >= 20 && r.height <= 64 && r.width >= 360) {
              addHeaderCandidate(ch);
            } else if (r.top <= 24 && r.height > 64 && r.height <= 130 && r.width >= 360 && ch.children) {
              for (const sub of Array.from(ch.children)) {
                if (!sub || (sub.contains && sub.contains(stage))) continue;
                const sr = typeof sub.getBoundingClientRect === 'function' ? sub.getBoundingClientRect() : null;
                if (sr && sr.top <= 84 && sr.height >= 20 && sr.height <= 64 && sr.width >= 360) {
                  addHeaderCandidate(sub);
                }
              }
            }
          }
        }
        // Also catch the in-stage chat title header strip (top 24..64px bar inside stage above messages)
        const scanStageTopBar = (parentEl, depth) => {
          if (!parentEl || !parentEl.children || depth > 2) return;
          for (const ch of Array.from(parentEl.children)) {
            if (!ch || ch === box || isModOwnedNode(ch)) continue;
            if (box && ch.contains && ch.contains(box)) {
              scanStageTopBar(ch, depth + 1);
              continue;
            }
            const r = typeof ch.getBoundingClientRect === 'function' ? ch.getBoundingClientRect() : null;
            if (!r) continue;
            if (r.top <= 96 && r.height >= 24 && r.height <= 64 && r.width >= 260) {
              addHeaderCandidate(ch);
            } else if (r.top <= 96 && r.height > 64 && depth < 2) {
              scanStageTopBar(ch, depth + 1);
            }
          }
        };
        scanStageTopBar(stage, 0);
      }
      // Also catch root-level top window menu/titlebar strip (Antigravity Workspace View Window ... — □ ✕)
      if (document.body && typeof document.body.querySelectorAll === 'function') {
        const winW = window.innerWidth || 1000;
        const scanTopMenuBar = (rootEl, depth) => {
          if (!rootEl || !rootEl.children || depth > 7) return;
          for (const ch of Array.from(rootEl.children)) {
            if (!ch || ch === stage || ch === milkSidebarEl || ch === box || isModOwnedNode(ch)) continue;
            const r = typeof ch.getBoundingClientRect === 'function' ? ch.getBoundingClientRect() : null;
            if (!r || r.top > 16 || r.height < 16) continue;
            const containsMain = Boolean((stage && ch.contains && ch.contains(stage)) || (milkSidebarEl && ch.contains && ch.contains(milkSidebarEl)));
            if (!containsMain && r.height >= 20 && r.height <= 56 && r.width >= Math.min(240, winW * 0.35)) {
              addHeaderCandidate(ch);
            } else if (r.height > 48 && depth < 7) {
              scanTopMenuBar(ch, depth + 1);
            }
          }
        };
        scanTopMenuBar(document.body, 0);
      }
      // Tag right-side split panel (Toggle Side Panel / file preview)
      syncSidePanelTheme(stage);
      syncWindowControlButtons();
      for (const oldH of milkHeaderEls) {
        if (oldH && !nextHeaders.includes(oldH) && oldH.classList) {
          oldH.classList.remove('agy-milk-header');
        }
      }
      for (const h of nextHeaders) {
        if (h && h.classList) h.classList.add('agy-milk-header');
      }
      milkHeaderEls = nextHeaders;
      milkHeaderEl = nextHeaders[0] || null;
      if (typeof ensureMusicSidebarButton === 'function') {
        ensureMusicSidebarButton(milkSidebarEl);
      }
    } catch (_) {}
  }

  function normalizeGreetingMode(mode) {
    return (mode === 'top' || mode === 'center' || mode === 'bottom' || mode === 'hidden') ? mode : 'center';
  }

  function applyGreetingModeClass(el) {
    if (!el || !el.classList) return;
    const mode = normalizeGreetingMode(fxPrefs.greetingMode);
    el.classList.remove('agy-milk-greeting-top', 'agy-milk-greeting-center', 'agy-milk-greeting-bottom', 'agy-milk-greeting-hidden');
    el.classList.add(`agy-milk-greeting-${mode}`);
  }

  function clearHomeGreetingTheme() {
    if (milkGreetingEl && milkGreetingEl.classList) {
      milkGreetingEl.classList.remove(
        'agy-milk-greeting',
        'agy-milk-greeting-anim',
        'agy-milk-greeting-top',
        'agy-milk-greeting-center',
        'agy-milk-greeting-bottom',
        'agy-milk-greeting-hidden'
      );
    }
    milkGreetingEl = null;
  }

  function ensureHomeGreetingTheme(stage, box, inChat) {
    try {
      if (inChat || !stage || typeof stage.querySelectorAll !== 'function') {
        clearHomeGreetingTheme();
        return;
      }
      const greetingRe = /welcome back|good to see you|what'?s next|where should we pick up|ready when you are|how can i help|с возвращением|рад.*видеть|чем займ[её]мся/i;
      const boxRect = box && typeof box.getBoundingClientRect === 'function' ? box.getBoundingClientRect() : null;
      const hasBoxGeom = Boolean(boxRect && boxRect.height > 0 && boxRect.top > 0);
      const nodes = stage.querySelectorAll('h1, h2, h3, h4, p, div, span');
      let matchEl = null;
      let matchScore = -1;
      const limit = Math.min(nodes.length, 360);
      for (let i = 0; i < limit; i++) {
        const el = nodes[i];
        if (!el || el === stage || el === box || el === milkSidebarEl || milkHeaderEls.includes(el)) continue;
        if (el.id && el.id.startsWith('antigravity-')) continue;
        if (box && ((box.contains && box.contains(el)) || (el.contains && el.contains(box)))) continue;
        if (el.closest && el.closest('#antigravity-wallpaper-layer, #antigravity-wallpaper-menu, #antigravity-wallpaper-ctrl, #antigravity-corner-dock, #antigravity-token-stats-bar, button, a, [role="button"], [role="menu"]')) continue;
        if (el.querySelector && el.querySelector('textarea, input, button, a, select, [role="button"]')) continue;
        const txt = (el.textContent || '').trim();
        if (txt.length < 6 || txt.length > 160) continue;
        if (el.tagName === 'SPAN' && el.parentElement && !el.parentElement.querySelector('textarea, input, button')) {
          const pTxt = (el.parentElement.textContent || '').trim();
          if (pTxt.length >= 6 && pTxt.length <= 160) continue;
        }
        const r = typeof el.getBoundingClientRect === 'function' ? el.getBoundingClientRect() : null;
        if (r && r.height > 140) continue;
        if (hasBoxGeom && r && r.height > 0 && (r.bottom > boxRect.top + 16 || r.top < 24 || r.width < 80)) continue;

        let fontPx = 0;
        try {
          fontPx = parseFloat(window.getComputedStyle(el).fontSize || '0') || 0;
        } catch (_) {}
        const isPhrase = greetingRe.test(txt);
        const isHeadingTag = el.tagName === 'H1' || el.tagName === 'H2' || el.tagName === 'H3';
        const isLargeText = fontPx >= 17;
        const isAbovePromptWide = Boolean(hasBoxGeom && r && r.height >= 16 && r.width >= 160 && r.bottom <= boxRect.top);
        if (!isPhrase && !isHeadingTag && !isLargeText && !isAbovePromptWide) continue;

        let score = 0;
        if (isPhrase) score += 10;
        if (isHeadingTag) score += 5;
        if (isLargeText) score += 4;
        if (isAbovePromptWide) score += 2;
        if (score >= matchScore) {
          matchScore = score;
          matchEl = el;
        }
      }
      if (!matchEl) {
        clearHomeGreetingTheme();
        return;
      }
      if (milkGreetingEl && milkGreetingEl !== matchEl) {
        clearHomeGreetingTheme();
      }
      if (matchEl.classList) {
        matchEl.classList.add('agy-milk-greeting');
        applyGreetingModeClass(matchEl);
        if (!isReducedMotion() && (!matchEl.dataset || matchEl.dataset.agyGreetingTyped !== '1')) {
          matchEl.classList.add('agy-milk-greeting-anim');
          if (matchEl.dataset) matchEl.dataset.agyGreetingTyped = '1';
        }
      }
      milkGreetingEl = matchEl;
    } catch (_) {}
  }

  function hasOverviewCardLandmarks(text) {
    if (!text) return false;
    if (/confirm\s+undo|add\s+context/i.test(text)) return false;
    // Allow JSX-concatenated TitleCase boundaries like "OverviewReviewFilesTerminalExtensionsSubagents5Background Tasks14"
    const hasOverview = /Overview(?=$|[^a-z])/.test(text);
    const hasActions = /(?:Review|Files|Terminal|Extensions)(?=$|[^a-z])/.test(text);
    const hasSubs = /Subagents(?=$|[^a-z])/.test(text);
    const hasBgTasks = /Background Tasks(?=$|[^a-z])/.test(text);
    return (hasOverview && hasActions) || (hasSubs && hasBgTasks);
  }

  function clearOverviewPanelTheme() {
    if (milkOverviewCardEl) {
      if (milkOverviewCardEl.classList) {
        milkOverviewCardEl.classList.remove('agy-milk-overview-card');
      }
      if (typeof milkOverviewCardEl.querySelectorAll === 'function') {
        const clean = milkOverviewCardEl.querySelectorAll('.agy-milk-overview-sep, .agy-milk-overview-badge, .agy-milk-overview-inner-bg, .agy-milk-overview-line');
        for (let i = 0; i < clean.length; i++) {
          clean[i].classList.remove('agy-milk-overview-sep', 'agy-milk-overview-badge', 'agy-milk-overview-inner-bg', 'agy-milk-overview-line');
        }
      }
    }
    milkOverviewCardEl = null;
  }

  function ensureOverviewPanelStylesInScope(el) {
    try {
      if (!el || typeof el.getRootNode !== 'function') return;
      const root = el.getRootNode();
      if (!root || root === document) return;
      const hostTarget = root.head || root;
      if (!hostTarget || typeof hostTarget.querySelector !== 'function') return;
      if (!hostTarget.querySelector('style[data-agy-milk-overview="1"]')) {
        const ownerDoc = root.ownerDocument || document;
        const st = ownerDoc.createElement('style');
        st.setAttribute('data-agy-milk-overview', '1');
        st.textContent = OVERVIEW_PANEL_CSS;
        hostTarget.appendChild(st);
      }
    } catch (_) {}
  }

  function ensureOverviewPanelTheme(stage, box) {
    try {
      ensureMilkThemeStyles();
      const itemRe = /(Overview|Review|Files|Terminal|Extensions|Subagents|Background Tasks)(?=$|[^a-z])/;
      const scrollFeed = stage && box ? findScrollFeedInStage(stage, box) : null;
      const chatTargets = stage && box ? findChatMessageTargets(stage, box) : [];
      const isInsideChatStream = (el) => {
        if (!el) return false;
        if (el.closest && el.closest('.agy-milk-dialog-box, article, [data-message-id], table, pre, code')) return true;
        for (let i = 0; i < chatTargets.length; i++) {
          const ct = chatTargets[i];
          if (ct && (ct === el || (ct.contains && ct.contains(el)))) return true;
        }
        return false;
      };

      let cardCandidate = null;
      if (milkOverviewCardEl && milkOverviewCardEl.isConnected) {
        const isNativeClass = milkOverviewCardEl.classList && milkOverviewCardEl.classList.contains('animate-overview-panel');
        const prevTxt = (milkOverviewCardEl.textContent || '');
        if ((isNativeClass || (hasOverviewCardLandmarks(prevTxt) && prevTxt.length <= 360)) && !isInsideChatStream(milkOverviewCardEl)) {
          let visible = true;
          try {
            const cst = window.getComputedStyle(milkOverviewCardEl);
            if (cst && (cst.display === 'none' || cst.visibility === 'hidden')) visible = false;
          } catch (_) {}
          if (visible) cardCandidate = milkOverviewCardEl;
        }
      }

      const maxH = (window.innerHeight || 900) * 0.94;
      const scoreOverviewAncestors = (startEl) => {
        let cur = startEl;
        let bestCard = null;
        let bestScore = -999;
        for (let depth = 0; cur && depth < 16; depth++) {
          if (cur === stage || cur === document.body || cur === document.documentElement || cur === milkSidebarEl || milkHeaderEls.includes(cur)) break;
          if (stage && cur.contains && cur.contains(stage)) break;
          if (isModOwnedNode(cur)) break;
          if (box && (cur === box || (cur.contains && cur.contains(box)))) break;
          if (cur.classList && cur.classList.contains('agy-milk-dialog-box')) break;
          if (cur.nodeType && cur.nodeType !== 1) {
            cur = cur.parentNode || cur.parentElement;
            continue;
          }
          if (isInsideChatStream(cur)) break;

          const isNativePanel = Boolean(cur.classList && cur.classList.contains('animate-overview-panel'));
          const cText = (cur.textContent || '').trim();
          if (!isNativePanel && cText.length > 360) break;
          if (isNativePanel || hasOverviewCardLandmarks(cText)) {
            const win = (cur.ownerDocument && cur.ownerDocument.defaultView) || window;
            const r = typeof cur.getBoundingClientRect === 'function' ? cur.getBoundingClientRect() : null;
            if (r && r.width > 540) break;
            if (r && r.height > maxH) break;
            const fitsCard = !r || r.width === 0 || (r.width >= 150 && r.width <= 540 && r.height >= 90 && r.height <= maxH);
            if (fitsCard) {
              let score = 1;
              if (cur.classList && cur.classList.contains('animate-overview-panel')) score += 12;
              if (/Overview(?=$|[^a-z])/.test(cText) && (/Subagents(?=$|[^a-z])/.test(cText) || /Background Tasks(?=$|[^a-z])/.test(cText))) {
                score += 6;
              }
              if (cText.length <= 240) score += 6;
              if (r && r.width >= 180 && r.width <= 440) score += 5;
              const svgs = typeof cur.querySelectorAll === 'function' ? cur.querySelectorAll('svg').length : 0;
              if (svgs >= 4) score += 10;
              const roleAttr = cur.getAttribute ? (cur.getAttribute('role') || '') : '';
              if (roleAttr === 'dialog' || roleAttr === 'menu') score += 8;
              if (scrollFeed && scrollFeed.contains && scrollFeed.contains(cur)) score -= 20;

              let posFloating = false;
              try {
                const st = win.getComputedStyle(cur);
                if (st && (st.display === 'none' || st.visibility === 'hidden')) {
                  cur = cur.parentElement;
                  continue;
                }
                if (st && (st.position === 'fixed' || st.position === 'absolute')) {
                  posFloating = true;
                  score += 10;
                }
                const hasBorder = st && parseFloat(st.borderTopWidth) > 0;
                const hasRadius = st && parseFloat(st.borderRadius) > 0;
                const hasBg = st && st.backgroundColor && st.backgroundColor !== 'transparent' && st.backgroundColor !== 'rgba(0, 0, 0, 0)';
                if (hasBorder) score += 4;
                if (hasRadius) score += 4;
                if (hasBg) score += 3;
                if (!hasBorder && !hasRadius && !hasBg) score -= 2;
              } catch (_) {}

              // Do not pick plain scrollFeed prose unless it is clearly a floating/dialog UI
              if (scrollFeed && scrollFeed.contains && scrollFeed.contains(cur) && !posFloating && svgs < 3 && roleAttr !== 'dialog' && roleAttr !== 'menu') {
                cur = cur.parentElement;
                continue;
              }

              if (score > bestScore) {
                bestScore = score;
                bestCard = cur;
              }
            }
          }
          cur = cur.parentElement || (cur.parentNode && cur.parentNode.host ? cur.parentNode.host : null);
        }
        return bestCard ? { el: bestCard, score: bestScore } : null;
      };

      let bestOverall = null;
      const considerHit = (hit) => {
        if (!hit || !hit.el) return;
        if (!bestOverall || hit.score > bestOverall.score) {
          bestOverall = hit;
        }
      };

      // Pass 1: Fast floating-popover / dialog selector match across document & open iframes
      if (!cardCandidate) {
        const popSel = '.animate-overview-panel, [role="dialog"], [role="menu"], [data-radix-popper-content-wrapper] > *, [data-state="open"]';
        const fastRoots = [];
        if (document.body) fastRoots.push(document.body);
        try {
          const frames = document.querySelectorAll('iframe');
          for (let i = 0; i < Math.min(frames.length, 8); i++) {
            try {
              const fDoc = frames[i].contentDocument;
              if (fDoc && fDoc.body) fastRoots.push(fDoc.body);
            } catch (_) {}
          }
        } catch (_) {}
        for (const rootEl of fastRoots) {
          if (!rootEl || typeof rootEl.querySelectorAll !== 'function') continue;
          const pops = rootEl.querySelectorAll(popSel);
          for (let i = 0; i < pops.length; i++) {
            const p = pops[i];
            if (!p || isModOwnedNode(p) || p === box || (box && box.contains && box.contains(p))) continue;
            if ((p.classList && p.classList.contains('animate-overview-panel')) || hasOverviewCardLandmarks(p.textContent || '')) {
              considerHit(scoreOverviewAncestors(p));
            }
          }
        }
        if (bestOverall) cardCandidate = bestOverall.el;
      }

      // Pass 2: Throttled heavy shadowRoot + TreeWalker fallback (avoids 6000-node DOM walks on every chat token)
      const nowOverviewMs = Date.now();
      if (!cardCandidate && typeof NodeFilter !== 'undefined' && (lastOverviewTreeWalkMs === 0 || (nowOverviewMs - lastOverviewTreeWalkMs) >= 2000)) {
        lastOverviewTreeWalkMs = nowOverviewMs;
        const searchRoots = [];
        if (document.body) searchRoots.push({ doc: document, root: document.body });
        try {
          const frames = document.querySelectorAll('iframe');
          for (let i = 0; i < Math.min(frames.length, 8); i++) {
            try {
              const fDoc = frames[i].contentDocument;
              if (fDoc && fDoc.body) searchRoots.push({ doc: fDoc, root: fDoc.body });
            } catch (_) {}
          }
        } catch (_) {}

        const seenRoots = new Set();
        for (let idx = 0; idx < searchRoots.length && idx < 24; idx++) {
          const entry = searchRoots[idx];
          if (!entry || !entry.root || seenRoots.has(entry.root)) continue;
          seenRoots.add(entry.root);
          try {
            if (typeof entry.root.querySelectorAll === 'function') {
              const all = entry.root.querySelectorAll('*');
              const cap = Math.min(all.length, 600);
              for (let k = 0; k < cap; k++) {
                if (all[k] && all[k].shadowRoot && !seenRoots.has(all[k].shadowRoot)) {
                  searchRoots.push({ doc: entry.doc, root: all[k].shadowRoot });
                }
              }
            }
          } catch (_) {}
        }

        const popSel = '.animate-overview-panel, [role="dialog"], [role="menu"], [data-radix-popper-content-wrapper] > *, [data-state="open"]';
        for (const entry of searchRoots) {
          if (!entry || !entry.root || entry.root === document.body || typeof entry.root.querySelectorAll !== 'function') continue;
          const pops = entry.root.querySelectorAll(popSel);
          for (let i = 0; i < pops.length; i++) {
            const p = pops[i];
            if (!p || isModOwnedNode(p) || p === box || (box && box.contains && box.contains(p))) continue;
            if ((p.classList && p.classList.contains('animate-overview-panel')) || hasOverviewCardLandmarks(p.textContent || '')) {
              considerHit(scoreOverviewAncestors(p));
            }
          }
        }

        const labelRe = /^(?:Overview|Subagents|Background Tasks)\b/i;
        const skipTags = new Set(['SCRIPT', 'STYLE', 'SVG', 'CANVAS', 'PRE', 'CODE', 'TEXTAREA', 'INPUT', 'BLOCKQUOTE']);
        for (const entry of searchRoots) {
          if (!entry || !entry.doc || !entry.root || typeof entry.doc.createTreeWalker !== 'function') continue;
          const walker = entry.doc.createTreeWalker(
            entry.root,
            NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT,
            {
              acceptNode(node) {
                if (!node) return NodeFilter.FILTER_SKIP;
                if (node.nodeType === 1) {
                  const tag = (node.tagName || '').toUpperCase();
                  if (skipTags.has(tag)) return NodeFilter.FILTER_REJECT;
                  if (node === box || node === milkSidebarEl || isModOwnedNode(node)) return NodeFilter.FILTER_REJECT;
                  if (node.classList && node.classList.contains('agy-milk-dialog-box')) return NodeFilter.FILTER_REJECT;
                  return NodeFilter.FILTER_SKIP;
                }
                if (node.nodeType === 3) {
                  const txt = node.nodeValue ? node.nodeValue.trim() : '';
                  if (txt.length >= 6 && txt.length <= 32 && labelRe.test(txt)) {
                    return NodeFilter.FILTER_ACCEPT;
                  }
                }
                return NodeFilter.FILTER_SKIP;
              }
            }
          );

          let curText;
          let safety = 0;
          while ((curText = walker.nextNode()) && safety++ < 6000) {
            const anchor = curText.parentElement;
            if (!anchor || milkHeaderEls.includes(anchor)) continue;
            if (isInsideChatStream(anchor)) continue;
            if (anchor.closest && anchor.closest('#antigravity-wallpaper-layer, #antigravity-wallpaper-menu, #antigravity-corner-dock, #antigravity-token-stats-bar, #antigravity-swarm-modal, .agy-milk-dialog-box')) {
              continue;
            }
            considerHit(scoreOverviewAncestors(anchor));
          }
        }
        if (bestOverall) cardCandidate = bestOverall.el;
      } else if (!cardCandidate && bestOverall) {
        cardCandidate = bestOverall.el;
      }

      if (!cardCandidate) {
        clearOverviewPanelTheme();
        return;
      }
      if (milkOverviewCardEl && milkOverviewCardEl !== cardCandidate) {
        clearOverviewPanelTheme();
      }
      ensureOverviewPanelStylesInScope(cardCandidate);
      if (cardCandidate.classList) {
        cardCandidate.classList.add('agy-milk-overview-card');
      }
      milkOverviewCardEl = cardCandidate;

      // Subtle divider tinting, inner opaque wrapper cleanup, & crimson count pills
      if (typeof cardCandidate.querySelectorAll === 'function') {
        const inner = cardCandidate.querySelectorAll('div, span');
        const innerCap = Math.min(inner.length, 160);
        const cardWin = (cardCandidate.ownerDocument && cardCandidate.ownerDocument.defaultView) || window;
        for (let i = 0; i < innerCap; i++) {
          const sub = inner[i];
          if (!sub || !sub.classList) continue;
          try {
            const st = cardWin.getComputedStyle(sub);
            if (st && (parseFloat(st.borderTopWidth) > 0 || parseFloat(st.borderBottomWidth) > 0)) {
              sub.classList.add('agy-milk-overview-sep');
            }
            const t = (sub.textContent || '').trim();
            const sr = typeof sub.getBoundingClientRect === 'function' ? sub.getBoundingClientRect() : null;
            if (sr && sr.height > 0 && sr.height <= 2 && sr.width >= 100 && !t) {
              sub.classList.add('agy-milk-overview-line');
              continue;
            }
            if (/^\d{1,4}$/.test(t) && (!sub.children || sub.children.length === 0)) {
              const p1 = sub.parentElement ? (sub.parentElement.textContent || '') : '';
              const p2 = sub.parentElement && sub.parentElement.parentElement ? (sub.parentElement.parentElement.textContent || '') : '';
              if ((p1.length < 60 && itemRe.test(p1)) || (p2.length < 60 && itemRe.test(p2))) {
                sub.classList.add('agy-milk-overview-badge');
              }
            } else if (st && st.backgroundColor && st.backgroundColor !== 'transparent' && st.backgroundColor !== 'rgba(0, 0, 0, 0)') {
              const alphaMatch = st.backgroundColor.match(/rgba\([^,]+,[^,]+,[^,]+,\s*([0-9.]+)\)/i);
              const alpha = alphaMatch ? parseFloat(alphaMatch[1]) : 1;
              if (alpha >= 0.45 && sub.tagName === 'DIV' && (!sub.getAttribute || sub.getAttribute('role') !== 'button')) {
                sub.classList.add('agy-milk-overview-inner-bg');
              }
            }
          } catch (_) {}
        }
      }
    } catch (_) {}
  }

  function findScrollFeedInStage(stage, box) {
    if (!stage) return null;
    const stageH = typeof stage.getBoundingClientRect === 'function' ? stage.getBoundingClientRect().height : 600;
    const queue = stage.children ? Array.from(stage.children) : [];
    let best = null;
    let visited = 0;
    while (queue.length > 0 && visited < 80) {
      const node = queue.shift();
      visited++;
      if (!node || node === box || (box.contains && box.contains(node))) continue;
      if (node.id === 'antigravity-wallpaper-layer' || node.id === 'agy-milk-chat-frame' || node.id === 'antigravity-wallpaper-ctrl' || node.id === 'antigravity-wallpaper-menu' || node.id === 'antigravity-wp-fx-canvas' || node.id === 'antigravity-corner-dock') continue;
      try {
        const st = window.getComputedStyle(node);
        const isScroll = st && (st.overflowY === 'auto' || st.overflowY === 'scroll');
        const r = typeof node.getBoundingClientRect === 'function' ? node.getBoundingClientRect() : null;
        if (isScroll && (!r || r.height >= stageH * 0.35)) {
          if (!node.contains || !node.contains(box)) return node;
          best = node;
        }
      } catch (_) {}
      if (node.children) {
        for (const ch of Array.from(node.children)) queue.push(ch);
      }
    }
    return best;
  }

  function findChatMessageTargets(stage, box) {
    const feed = findScrollFeedInStage(stage, box);
    if (!feed) return [];
    const boxW = typeof box.getBoundingClientRect === 'function' ? box.getBoundingClientRect().width : 720;
    const maxColW = boxW + 140;

    let cur = feed;
    for (let depth = 0; depth < 6; depth++) {
      if (!cur || !cur.children) break;
      const kids = Array.from(cur.children).filter(
        (c) => c && c !== box && (!box.contains || !box.contains(c)) && (!c.contains || !c.contains(box))
      );
      if (kids.length === 1) {
        const only = kids[0];
        const r = typeof only.getBoundingClientRect === 'function' ? only.getBoundingClientRect() : null;
        if (!r || r.width > maxColW) {
          cur = only;
          continue;
        }
        if ((only.textContent || '').trim().length > 0) {
          return [only];
        }
        break;
      }
      break;
    }

    if (cur !== feed) {
      const r = typeof cur.getBoundingClientRect === 'function' ? cur.getBoundingClientRect() : null;
      if ((!r || (r.width >= 260 && r.width <= maxColW)) && (!cur.contains || !cur.contains(box)) && (cur.textContent || '').trim().length > 0) {
        return [cur];
      }
    }

    const targets = [];
    if (cur && cur.children) {
      for (const ch of Array.from(cur.children)) {
        if (!ch || ch === box || (box.contains && box.contains(ch)) || (ch.contains && ch.contains(box))) continue;
        try {
          const r = typeof ch.getBoundingClientRect === 'function' ? ch.getBoundingClientRect() : null;
          if (r && (r.width < 240 || r.width > maxColW || r.height < 28)) continue;
          if ((ch.textContent || '').trim().length === 0) continue;
          targets.push(ch);
        } catch (_) {}
      }
    }
    return targets;
  }

  function constrainTablesInDialogBox(dialogBox) {
    if (!dialogBox || typeof dialogBox.querySelectorAll !== 'function') return;
    const tables = dialogBox.querySelectorAll('table, [role="table"]');
    if (!tables || tables.length === 0) return;

    let boxRect = null;
    try {
      boxRect = typeof dialogBox.getBoundingClientRect === 'function' ? dialogBox.getBoundingClientRect() : null;
    } catch (_) {}

    const wrapEls = new Set();
    const scrollEls = new Set();

    for (const tbl of tables) {
      if (tbl.classList) tbl.classList.add('agy-milk-table');
      if (tbl.parentElement && tbl.parentElement !== dialogBox) {
        scrollEls.add(tbl.parentElement);
      }
      let cur = tbl.parentElement;
      let hops = 0;
      while (cur && cur !== dialogBox && cur !== document.body && hops < 12) {
        hops++;
        let isProtruding = false;
        if (boxRect && boxRect.width > 0 && typeof cur.getBoundingClientRect === 'function') {
          try {
            const r = cur.getBoundingClientRect();
            if (r.width > boxRect.width + 1 || r.left < boxRect.left - 1 || r.right > boxRect.right + 1) {
              isProtruding = true;
            }
          } catch (_) {}
        }
        const isPureTableWrapper = typeof cur.querySelector === 'function'
          ? !cur.querySelector('p, h1, h2, h3, h4, ul, ol, pre, blockquote')
          : false;
        if (isProtruding || isPureTableWrapper) {
          wrapEls.add(cur);
        }
        cur = cur.parentElement;
      }
    }

    for (const el of wrapEls) {
      try {
        if (el.classList && !el.classList.contains('agy-milk-table-wrap')) {
          el.classList.add('agy-milk-table-wrap');
        }
      } catch (_) {}
    }
    for (const el of scrollEls) {
      try {
        if (el.classList && !el.classList.contains('agy-milk-table-scroll')) {
          el.classList.add('agy-milk-table-scroll');
        }
      } catch (_) {}
    }
  }

  const ACTIVE_BROWSER_HOLE_SEL = '[data-browser-hole]:not([data-browser-hole="false"])';
  let lastBrowserHoleClipSig = '';
  let observedBrowserHoles = new Set();

  function syncBrowserHoleCutout() {
    try {
      const layer = document.getElementById('antigravity-wallpaper-layer');
      const holes = typeof document.querySelectorAll === 'function'
        ? Array.from(document.querySelectorAll(ACTIVE_BROWSER_HOLE_SEL))
        : [];
      const activeHoles = [];
      for (let i = 0; i < holes.length; i++) {
        const h = holes[i];
        if (!h || !h.isConnected || isModOwnedNode(h)) continue;
        const st = window.getComputedStyle(h);
        if (!st || st.display === 'none' || st.visibility === 'hidden' || parseFloat(st.opacity || '1') <= 0.01) continue;
        const r = typeof h.getBoundingClientRect === 'function' ? h.getBoundingClientRect() : null;
        if (!r || r.width < 60 || r.height < 60) continue;
        activeHoles.push({ el: h, rect: r });
      }

      // Keep ResizeObserver attached to live browser holes so split-pane dragging updates cutout smoothly
      if (typeof ResizeObserver === 'function') {
        if (!window.__antigravity_hole_resize_obs) {
          window.__antigravity_hole_resize_obs = new ResizeObserver(() => {
            syncBrowserHoleCutout();
          });
        }
        const activeSet = new Set(activeHoles.map((x) => x.el));
        for (const oldEl of Array.from(observedBrowserHoles)) {
          if (!activeSet.has(oldEl) || !oldEl.isConnected) {
            try { window.__antigravity_hole_resize_obs.unobserve(oldEl); } catch (_) {}
            observedBrowserHoles.delete(oldEl);
          }
        }
        for (const el of activeSet) {
          if (!observedBrowserHoles.has(el)) {
            try { window.__antigravity_hole_resize_obs.observe(el); } catch (_) {}
            observedBrowserHoles.add(el);
          }
        }
      }
      if (!window.__antigravity_hole_resize_fn) {
        window.__antigravity_hole_resize_fn = () => syncBrowserHoleCutout();
        window.addEventListener('resize', window.__antigravity_hole_resize_fn, { passive: true });
      }

      // Ensure no frosted glass panel or opaque background blocks the browser hole
      for (let i = 0; i < activeHoles.length; i++) {
        let cur = activeHoles[i].el;
        let hops = 0;
        while (cur && cur !== document.body && cur !== document.documentElement && hops < 24) {
          if (cur.classList) {
            if (cur.classList.contains('agy-milk-side-panel')) {
              cur.classList.remove('agy-milk-side-panel');
            }
            if (isLiquidGlassTheme() && cur !== milkSidebarEl && !isModOwnedNode(cur) && !isNativeOverlayNode(cur)) {
              if (!cur.classList.contains('agy-lg-transparent-shell')) {
                cur.classList.add('agy-lg-transparent-shell');
              }
              lgTransparentAncestors.add(cur);
            }
          }
          cur = cur.parentElement;
          hops++;
        }
      }

      if (!layer || !layer.style) return;
      if (activeHoles.length === 0 || layer.parentElement !== document.body) {
        if (lastBrowserHoleClipSig !== '') {
          lastBrowserHoleClipSig = '';
          layer.style.clipPath = '';
          layer.style.webkitClipPath = '';
        }
        return;
      }

      const lr = typeof layer.getBoundingClientRect === 'function'
        ? layer.getBoundingClientRect()
        : { left: 0, top: 0, width: window.innerWidth || 1920, height: window.innerHeight || 1080 };
      const lw = Math.max(1, Math.round(lr.width));
      const lh = Math.max(1, Math.round(lr.height));
      const rects = [];
      for (let i = 0; i < activeHoles.length; i++) {
        const r = activeHoles[i].rect;
        const x1 = Math.max(0, Math.min(lw, Math.floor(r.left - lr.left)));
        const y1 = Math.max(0, Math.min(lh, Math.floor(r.top - lr.top)));
        const x2 = Math.max(0, Math.min(lw, Math.ceil(r.right - lr.left)));
        const y2 = Math.max(0, Math.min(lh, Math.ceil(r.bottom - lr.top)));
        if (x2 - x1 >= 40 && y2 - y1 >= 40) {
          rects.push([x1, y1, x2, y2]);
        }
      }
      if (rects.length === 0) {
        if (lastBrowserHoleClipSig !== '') {
          lastBrowserHoleClipSig = '';
          layer.style.clipPath = '';
          layer.style.webkitClipPath = '';
        }
        return;
      }
      const sig = `${lw}x${lh}|${rects.map((a) => a.join(',')).join(';')}`;
      if (sig === lastBrowserHoleClipSig) return;
      lastBrowserHoleClipSig = sig;
      // Punch exact transparent hole(s) out of #antigravity-wallpaper-layer using evenodd polygon
      const pts = [`0px 0px`, `${lw}px 0px`, `${lw}px ${lh}px`, `0px ${lh}px`, `0px 0px`];
      for (let i = 0; i < rects.length; i++) {
        const [x1, y1, x2, y2] = rects[i];
        pts.push(`${x1}px ${y1}px`, `${x2}px ${y1}px`, `${x2}px ${y2}px`, `${x1}px ${y2}px`, `${x1}px ${y1}px`, `0px 0px`);
      }
      const clipVal = `polygon(evenodd, ${pts.join(', ')})`;
      layer.style.clipPath = clipVal;
      layer.style.webkitClipPath = clipVal;
    } catch (_) {}
  }

  function syncSidePanelTheme(stage) {
    try {
      if (hasOpenNativeOverlay()) return;
      const nextPanels = new Set();
      if (stage && stage.parentElement) {
        const isLg = isLiquidGlassTheme();
        const stgRect = typeof stage.getBoundingClientRect === 'function' ? stage.getBoundingClientRect() : null;
        const minH = (window.innerHeight || 600) * 0.45;
        const checkParent = (parentEl) => {
          if (!parentEl || !parentEl.children) return;
          for (const sib of Array.from(parentEl.children)) {
            if (!sib || sib === stage || sib === milkSidebarEl || isModOwnedNode(sib) || isNativeOverlayNode(sib)) continue;
            if (sib.contains && (sib.contains(stage) || (milkSidebarEl && sib.contains(milkSidebarEl)))) continue;
            // Never frost/tint a right side panel that hosts an active built-in WebContentsView browser hole!
            if (sib.querySelector && sib.querySelector(ACTIVE_BROWSER_HOLE_SEL)) continue;
            const sr = typeof sib.getBoundingClientRect === 'function' ? sib.getBoundingClientRect() : null;
            if (sr && sr.width >= 200 && sr.height >= minH && (!stgRect || sr.left >= stgRect.right - 28)) {
              nextPanels.add(sib);
              if (sib.classList && !sib.classList.contains('agy-milk-side-panel')) {
                sib.classList.add('agy-milk-side-panel');
              }
              if (!isLg) normalizeMilkCodeBlocks(sib);
            }
          }
        };
        checkParent(stage.parentElement);
        if (stage.parentElement.parentElement && stage.parentElement.parentElement !== document.body) {
          checkParent(stage.parentElement.parentElement);
        }
      }
      const prevSidePanels = document.querySelectorAll ? document.querySelectorAll('.agy-milk-side-panel') : [];
      for (const sp of prevSidePanels) {
        if (sp && sp.classList && !nextPanels.has(sp)) {
          sp.classList.remove('agy-milk-side-panel');
        }
      }
      syncBrowserHoleCutout();
    } catch (_) {}
  }

  function syncWindowControlButtons() {
    try {
      if (!document.body || typeof document.body.querySelectorAll !== 'function') return;
      const winW = window.innerWidth || 1000;
      const labelRe = /minimize|maximize|unmaximize|restore|close|свернут|развернут|восстанов|закрыт/i;
      const closeRe = /close|закрыт/i;
      const allBtns = document.body.querySelectorAll('button, [role="button"]');
      const byParent = new Map();

      for (let i = 0; i < allBtns.length; i++) {
        const btn = allBtns[i];
        if (!btn || !btn.parentElement || isModOwnedNode(btn)) continue;
        if (btn.closest && btn.closest('[id^="antigravity-"], [id^="agy-"], .agy-milk-sidebar')) continue;
        const r = typeof btn.getBoundingClientRect === 'function' ? btn.getBoundingClientRect() : null;
        if (!r || r.width < 12 || r.height < 12 || r.width > 72 || r.height > 44) continue;
        if (r.top < -2 || r.top > 16 || r.bottom > 44) continue;
        if (r.right < winW - 190) continue;
        const txt = (btn.textContent || '').trim();
        if (txt.length > 2) continue;
        const p = btn.parentElement;
        if (!byParent.has(p)) byParent.set(p, []);
        byParent.get(p).push({ btn, r });
      }

      let targetGroup = null;
      let targetParent = null;
      for (const [parent, items] of byParent.entries()) {
        if (items.length === 3) {
          const hasLabel = items.some(({ btn }) => labelRe.test((btn.getAttribute && (btn.getAttribute('aria-label') || btn.getAttribute('title'))) || ''));
          const rightEdge = Math.max(...items.map((it) => it.r.right));
          if (hasLabel || rightEdge >= winW - 24) {
            targetGroup = items;
            targetParent = parent;
            break;
          }
        }
      }

      if (targetGroup && targetParent) {
        targetGroup.sort((a, b) => a.r.left - b.r.left);
        if (targetParent.classList) targetParent.classList.add('agy-win-ctrl-group');
        for (let i = 0; i < targetGroup.length; i++) {
          const b = targetGroup[i].btn;
          if (!b.classList) continue;
          b.classList.add('agy-win-ctrl-btn');
          const lbl = (b.getAttribute && (b.getAttribute('aria-label') || b.getAttribute('title'))) || '';
          const isClose = closeRe.test(lbl) || i === targetGroup.length - 1;
          b.classList.toggle('agy-win-ctrl-close', isClose);
        }
      }
    } catch (_) {}
  }

  function parseRgbaColor(str) {
    if (!str || typeof str !== 'string') return null;
    const m = str.match(/rgba?\(\s*(\d+(?:\.\d+)?)\s*[, ]\s*(\d+(?:\.\d+)?)\s*[, ]\s*(\d+(?:\.\d+)?)(?:\s*[,/]\s*(\d+(?:\.\d+)?))?\s*\)/i);
    if (!m) return null;
    return {
      r: parseFloat(m[1]),
      g: parseFloat(m[2]),
      b: parseFloat(m[3]),
      a: m[4] !== undefined ? parseFloat(m[4]) : 1
    };
  }

  function isVisiblyBlueColor(str, minAlpha = 0.25) {
    const c = parseRgbaColor(str);
    if (!c || c.a < minAlpha) return false;
    return c.b > 115 && (c.b - c.r) >= 40 && (c.b - c.g) >= 12;
  }

  function isHarshBlueCodeText(str) {
    const c = parseRgbaColor(str);
    if (!c || c.a < 0.35) return false;
    return c.b > 140 && (c.b - c.r) >= 48 && c.r < 135;
  }

  function normalizeMilkCodeBlocks(dialogBox) {
    if (!dialogBox || typeof dialogBox.querySelectorAll !== 'function') return;
    if (isLiquidGlassTheme()) return;
    try {
      const pres = dialogBox.querySelectorAll('pre');
      for (let i = 0; i < pres.length; i++) {
        const pre = pres[i];
        if (!pre) continue;
        const p = pre.parentElement;
        if (p && p !== dialogBox && p.tagName === 'DIV' && typeof p.querySelector === 'function' && !p.querySelector('p, h1, h2, h3, h4, ul, ol, table')) {
          if (p.classList && !p.classList.contains('agy-milk-code-wrap')) {
            p.classList.add('agy-milk-code-wrap');
          }
        }
        const nodes = pre.querySelectorAll('code, span, div');
        const maxScan = Math.min(nodes.length, 400);
        for (let j = 0; j < maxScan; j++) {
          const el = nodes[j];
          if (!el || !el.classList || (el.dataset && el.dataset.agyCodeChecked === '1')) continue;
          if (el.dataset) el.dataset.agyCodeChecked = '1';
          try {
            const st = window.getComputedStyle(el);
            if (st && isVisiblyBlueColor(st.backgroundColor, 0.14)) {
              el.classList.add('agy-milk-code-bg-fix');
            }
            if (st && isHarshBlueCodeText(st.color)) {
              el.classList.add('agy-milk-code-tok-soft');
            }
          } catch (_) {}
        }
      }
      const inlineCodes = dialogBox.querySelectorAll(':not(pre) > code');
      for (let i = 0; i < inlineCodes.length; i++) {
        const ic = inlineCodes[i];
        if (!ic || !ic.classList) continue;
        const parentEl = ic.parentElement;
        if (parentEl && parentEl !== dialogBox && (parentEl.tagName === 'SPAN' || parentEl.tagName === 'A' || parentEl.tagName === 'BUTTON')) {
          try {
            const pst = window.getComputedStyle(parentEl);
            if (pst && isVisiblyBlueColor(pst.backgroundColor, 0.14)) {
              parentEl.classList.add('agy-milk-code-bg-fix');
            }
          } catch (_) {}
        }
      }
      const proseLinks = dialogBox.querySelectorAll('p button, li button, p [role="link"], li [role="link"], p span[class*="text-blue" i], li span[class*="text-blue" i]');
      const maxLinks = Math.min(proseLinks.length, 200);
      for (let i = 0; i < maxLinks; i++) {
        const lk = proseLinks[i];
        if (!lk || !lk.classList || (lk.dataset && lk.dataset.agyLinkChecked === '1')) continue;
        if (lk.dataset) lk.dataset.agyLinkChecked = '1';
        try {
          const lst = window.getComputedStyle(lk);
          if (lst && isHarshBlueCodeText(lst.color)) {
            lk.classList.add('agy-milk-link-soft');
          }
        } catch (_) {}
      }
    } catch (_) {}
  }

  function syncComposerSendButtons(box) {
    if (!box || typeof box.querySelectorAll !== 'function') return;
    try {
      const btns = box.querySelectorAll('button, [role="button"]');
      const isLg = isLiquidGlassTheme();
      for (let i = 0; i < btns.length; i++) {
        const btn = btns[i];
        if (!btn || !btn.classList) continue;
        if (btn.closest && btn.closest('#antigravity-token-stats-bar, #antigravity-wallpaper-menu, #antigravity-token-popover')) continue;
        if (isLg) {
          if (btn.classList.contains('agy-milk-send-btn')) btn.classList.remove('agy-milk-send-btn');
          continue;
        }
        const aria = ((btn.getAttribute && (btn.getAttribute('aria-label') || btn.getAttribute('title'))) || '').trim();
        const isDisabled = Boolean(btn.disabled || btn.getAttribute('aria-disabled') === 'true');
        const isStopLike = /stop|cancel|abort|останов|отмен/i.test(aria);
        if (isDisabled || isStopLike) {
          if (btn.classList.contains('agy-milk-send-btn')) btn.classList.remove('agy-milk-send-btn');
          continue;
        }
        const isSendAttr = /send|submit|отправ/i.test(aria) || btn.getAttribute('type') === 'submit';
        let isBlueBg = false;
        const hadClass = btn.classList.contains('agy-milk-send-btn');
        if (!isSendAttr) {
          if (hadClass) btn.classList.remove('agy-milk-send-btn');
          try {
            const st = window.getComputedStyle(btn);
            isBlueBg = Boolean(st && isVisiblyBlueColor(st.backgroundColor, 0.35));
          } catch (_) {}
        }
        if (isSendAttr || isBlueBg) {
          if (!btn.classList.contains('agy-milk-send-btn')) btn.classList.add('agy-milk-send-btn');
        } else if (btn.classList.contains('agy-milk-send-btn')) {
          btn.classList.remove('agy-milk-send-btn');
        }
      }
    } catch (_) {}
  }

  function syncInputSurfaceTheme(box) {
    if (!box || !box.classList) return;
    box.classList.add('agy-milk-input-box');
    try {
      const field = typeof box.querySelector === 'function'
        ? box.querySelector('textarea, [contenteditable="true"], [role="textbox"]')
        : null;
      const chain = [];
      let cur = field ? field.parentElement : null;
      while (cur && cur !== box && chain.length < 10) {
        if (cur.tagName === 'DIV') chain.push(cur);
        cur = cur.parentElement;
      }

      let surfaceEl = null;
      for (let i = chain.length - 1; i >= 0; i--) {
        const el = chain[i];
        let isCard = false;
        try {
          const st = window.getComputedStyle(el);
          const hasBg = Boolean(st && st.backgroundColor && st.backgroundColor !== 'transparent' && st.backgroundColor !== 'rgba(0, 0, 0, 0)');
          const hasBorder = Boolean(st && (parseFloat(st.borderTopWidth) > 0 || parseFloat(st.borderBottomWidth) > 0));
          const hasRadius = Boolean(st && parseFloat(st.borderRadius) >= 8);
          const hasBtns = Boolean(el.querySelector && el.querySelector('button, [role="button"]'));
          if (hasBtns && (hasBg || hasBorder || hasRadius)) {
            isCard = true;
          } else if (hasBg && (hasBorder || hasRadius)) {
            isCard = true;
          }
        } catch (_) {}
        if (!isCard && el.className && typeof el.className === 'string' && /(rounded|bg-card|bg-input|border)/.test(el.className)) {
          isCard = true;
        }
        if (isCard) {
          surfaceEl = el;
          break;
        }
      }

      const nextInnerClear = new Set();
      const nextMetaBars = new Set();

      if (surfaceEl && surfaceEl !== box) {
        if (!box.classList.contains('agy-milk-input-shell')) box.classList.add('agy-milk-input-shell');
        if (!surfaceEl.classList.contains('agy-milk-input-surface')) surfaceEl.classList.add('agy-milk-input-surface');
        if (surfaceEl.classList.contains('agy-milk-input-inner-clear')) surfaceEl.classList.remove('agy-milk-input-inner-clear');
        for (let i = 0; i < chain.length; i++) {
          const innerEl = chain[i];
          if (innerEl === surfaceEl) break;
          if (innerEl && innerEl.classList && (!innerEl.querySelector || !innerEl.querySelector('button, [role="button"]'))) {
            nextInnerClear.add(innerEl);
            if (!innerEl.classList.contains('agy-milk-input-inner-clear')) innerEl.classList.add('agy-milk-input-inner-clear');
          }
        }
        // Give compact selector row above the composer card (e.g. "This Computer / No Project") a crisp translucent backdrop
        if (surfaceEl.parentElement && surfaceEl.parentElement.children) {
          const sRect = typeof surfaceEl.getBoundingClientRect === 'function' ? surfaceEl.getBoundingClientRect() : null;
          for (const sib of Array.from(surfaceEl.parentElement.children)) {
            if (!sib || sib === surfaceEl || isModOwnedNode(sib) || isNativeOverlayNode(sib)) continue;
            const r = typeof sib.getBoundingClientRect === 'function' ? sib.getBoundingClientRect() : null;
            if (r && sRect && r.bottom <= sRect.top + 4 && r.height >= 16 && r.height <= 42 && sib.querySelector && sib.querySelector('button, [role="button"]')) {
              nextMetaBars.add(sib);
              if (!sib.classList.contains('agy-milk-input-meta-bar')) sib.classList.add('agy-milk-input-meta-bar');
            }
          }
        }
      } else if (box.classList.contains('agy-milk-input-shell')) {
        box.classList.remove('agy-milk-input-shell');
      }

      const prevSurfaces = box.querySelectorAll ? box.querySelectorAll('.agy-milk-input-surface, .agy-milk-input-inner-clear, .agy-milk-input-meta-bar') : [];
      for (let i = 0; i < prevSurfaces.length; i++) {
        const ps = prevSurfaces[i];
        if (!ps || !ps.classList) continue;
        if (ps !== surfaceEl && ps.classList.contains('agy-milk-input-surface')) ps.classList.remove('agy-milk-input-surface');
        if (!nextInnerClear.has(ps) && ps.classList.contains('agy-milk-input-inner-clear')) ps.classList.remove('agy-milk-input-inner-clear');
        if (!nextMetaBars.has(ps) && ps.classList.contains('agy-milk-input-meta-bar')) ps.classList.remove('agy-milk-input-meta-bar');
      }

      syncLgComposerSnowdrift(surfaceEl || box);
      syncComposerSendButtons(box);
      if (box.dataset && box.dataset.agySendWired !== '1' && typeof box.addEventListener === 'function') {
        box.dataset.agySendWired = '1';
        const resyncSend = () => {
          if (isLiquidGlassTheme()) return;
          syncComposerSendButtons(box);
          setTimeout(() => syncComposerSendButtons(box), 40);
        };
        box.addEventListener('input', resyncSend, true);
        box.addEventListener('keyup', resyncSend, true);
        box.addEventListener('click', resyncSend, true);
      }
    } catch (_) {}
  }

  function syncLgComposerSnowdrift(hostEl) {
    try {
      let drift = document.getElementById('agy-lg-composer-snowdrift');
      const showDrift = Boolean(
        isLiquidGlassTheme()
        && fxPrefs.lgSnowdrift
        && fxPrefs.lgParticles
        && resolveLgParticleMode() === 'snow'
        && hostEl
        && hostEl.isConnected
      );
      if (!showDrift) {
        if (drift && drift.classList) drift.classList.remove('is-visible');
        return;
      }
      if (!drift) {
        drift = document.createElement('div');
        drift.id = 'agy-lg-composer-snowdrift';
        drift.setAttribute('aria-hidden', 'true');
        drift.innerHTML = `<svg viewBox="0 0 800 14" preserveAspectRatio="none" width="100%" height="100%" style="display:block;overflow:visible;">
          <defs>
            <linearGradient id="agySnowGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#ffffff" stop-opacity="0.96"/>
              <stop offset="52%" stop-color="#e4f2fc" stop-opacity="0.86"/>
              <stop offset="86%" stop-color="#c8e3f6" stop-opacity="0.38"/>
              <stop offset="100%" stop-color="#bae6fd" stop-opacity="0.0"/>
            </linearGradient>
          </defs>
          <path d="M0,10 C18,5 36,9 58,6 C82,3 108,8 136,5 C166,2 192,7 224,4 C256,2 288,8 322,4 C354,1 388,6 424,3 C460,1 496,7 532,4 C568,2 602,8 638,5 C674,2 710,7 744,4 C768,2 786,6 800,10 L800,14 L0,14 Z" fill="url(#agySnowGrad)"/>
        </svg>`;
      }
      if (drift.parentElement !== hostEl) {
        hostEl.appendChild(drift);
      }
      drift.classList.add('is-visible');
    } catch (_) {}
  }

  function syncLgUserPromptBubbles(dialogBox) {
    if (!dialogBox || !isLiquidGlassTheme() || typeof dialogBox.querySelectorAll !== 'function') return;
    try {
      const boxRect = typeof dialogBox.getBoundingClientRect === 'function' ? dialogBox.getBoundingClientRect() : null;
      if (!boxRect || boxRect.width < 160) return;
      const nodes = dialogBox.querySelectorAll('div');
      const maxScan = Math.min(nodes.length, 900);
      for (let i = 0; i < maxScan; i++) {
        const el = nodes[i];
        if (!el || !el.classList || el.classList.contains('agy-lg-user-bubble') || isModOwnedNode(el) || isNativeOverlayNode(el)) continue;
        if (el.closest && el.closest('pre, table, button, [role="button"], .agy-lg-user-bubble')) continue;
        if (el.querySelector && el.querySelector('pre, table, textarea, input')) continue;
        const txt = (el.textContent || '').trim();
        if (!txt && (!el.querySelector || !el.querySelector('img'))) continue;
        const r = typeof el.getBoundingClientRect === 'function' ? el.getBoundingClientRect() : null;
        if (!r || r.height < 26 || r.width < 36 || r.width > boxRect.width * 0.94) continue;
        // User bubbles are right-aligned rounded dark pills inside the chat column
        let isRightAligned = (r.left > boxRect.left + 20 && r.right >= boxRect.right - 64);
        if (!isRightAligned && el.parentElement) {
          try {
            const pst = window.getComputedStyle(el.parentElement);
            if (pst && (pst.justifyContent === 'flex-end' || pst.justifyContent === 'end' || pst.alignItems === 'flex-end' || pst.textAlign === 'right')) {
              isRightAligned = true;
            }
          } catch (_) {}
        }
        if (!isRightAligned) continue;
        const st = window.getComputedStyle(el);
        if (!st) continue;
        const br = parseFloat(st.borderTopLeftRadius || st.borderRadius || '0') || 0;
        if (br < 10) continue;
        const bg = parseRgbaColor(st.backgroundColor);
        if (!bg || bg.a < 0.65) continue;
        // Match dark opaque user bubble background (e.g. #141418 / #18181b / #1f1f23 / #242429)
        const lum = 0.299 * bg.r + 0.587 * bg.g + 0.114 * bg.b;
        if (lum <= 62 && Math.abs(bg.r - bg.b) <= 24) {
          el.classList.add('agy-lg-user-bubble');
        }
      }
    } catch (_) {}
  }

  function ensureChatMessageBackdrop(stage, box, inChat) {
    ensureMilkThemeStyles();
    if (box) {
      syncInputSurfaceTheme(box);
    }
    if (!inChat) {
      syncPromptBarSpacing(null, box, false);
      clearChatMessageBackdrops();
      return;
    }
    const feed = findScrollFeedInStage(stage, box);
    syncPromptBarSpacing(feed, box, true);
    const targets = findChatMessageTargets(stage, box);
    const nextSet = new Set(targets);
    for (const prev of milkBackdropNodes) {
      if (!nextSet.has(prev) && prev && prev.classList) {
        try {
          prev.classList.remove('agy-milk-dialog-box');
          prev.classList.remove('agy-milk-dialog-framed');
        } catch (_) {}
      }
    }
    for (const el of targets) {
      if (el && el.classList && !el.classList.contains('agy-milk-dialog-box')) {
        el.classList.add('agy-milk-dialog-box');
      }
      constrainTablesInDialogBox(el);
      normalizeMilkCodeBlocks(el);
    }
    milkBackdropNodes = targets;

    if (isLiquidGlassTheme()) {
      for (const el of targets) {
        if (el && el.classList) el.classList.remove('agy-milk-dialog-framed');
        syncLgUserPromptBubbles(el);
      }
      hideChatFrameBackdrop();
      if (feed && feed.classList) {
        if (!feed.classList.contains('agy-milk-scroll-feed')) {
          feed.classList.add('agy-milk-scroll-feed');
        }
        milkScrollFeedEl = feed;
        let fAnc = feed.parentElement;
        let fHops = 0;
        while (fAnc && fAnc !== stage && fAnc !== document.body && fHops < 12) {
          if (!isModOwnedNode(fAnc) && !isNativeOverlayNode(fAnc) && fAnc.classList && !fAnc.classList.contains('agy-lg-transparent-shell')) {
            fAnc.classList.add('agy-lg-transparent-shell');
            lgTransparentAncestors.add(fAnc);
          }
          fAnc = fAnc.parentElement;
          fHops++;
        }
      }
      return;
    }

    if (stage && feed && targets.length === 1 && targets[0]) {
      const col = targets[0];
      if (milkScrollFeedEl && milkScrollFeedEl !== feed && milkScrollFeedEl.classList) {
        try { milkScrollFeedEl.classList.remove('agy-milk-scroll-feed'); } catch (_) {}
      }
      if (feed.classList && !feed.classList.contains('agy-milk-scroll-feed')) {
        feed.classList.add('agy-milk-scroll-feed');
      }
      milkScrollFeedEl = feed;

      if (!milkChatFrameEl) {
        milkChatFrameEl = document.getElementById('agy-milk-chat-frame');
      }
      if (!milkChatFrameEl) {
        milkChatFrameEl = document.createElement('div');
        milkChatFrameEl.id = 'agy-milk-chat-frame';
      }
      const wpLayer = document.getElementById('antigravity-wallpaper-layer');
      if (wpLayer && wpLayer.parentElement === stage) {
        if (milkChatFrameEl.parentElement !== stage || milkChatFrameEl.previousElementSibling !== wpLayer) {
          stage.insertBefore(milkChatFrameEl, wpLayer.nextSibling);
        }
      } else if (milkChatFrameEl.parentElement !== stage) {
        stage.insertBefore(milkChatFrameEl, stage.firstChild);
      }

      if (milkScrollBoundFeed !== feed) {
        if (milkScrollBoundFeed && milkScrollBoundFeed.__agyFrameScrollHandler) {
          try { milkScrollBoundFeed.removeEventListener('scroll', milkScrollBoundFeed.__agyFrameScrollHandler); } catch (_) {}
        }
        const onFeedScroll = () => scheduleChatFrameSync();
        feed.__agyFrameScrollHandler = onFeedScroll;
        feed.addEventListener('scroll', onFeedScroll, { passive: true });
        milkScrollBoundFeed = feed;
      }

      if (typeof ResizeObserver === 'function') {
        if (!milkFrameResizeObs) {
          milkFrameResizeObs = new ResizeObserver(() => scheduleChatFrameSync());
        }
        if (milkFrameFeedEl !== feed || milkFrameColEl !== col) {
          try { milkFrameResizeObs.disconnect(); } catch (_) {}
          try { milkFrameResizeObs.observe(feed); } catch (_) {}
          try { milkFrameResizeObs.observe(col); } catch (_) {}
        }
      }

      milkFrameStageEl = stage;
      milkFrameFeedEl = feed;
      milkFrameColEl = col;
      syncChatFrameGeometry();
    } else {
      for (const el of targets) {
        if (el && el.classList) el.classList.remove('agy-milk-dialog-framed');
      }
      hideChatFrameBackdrop();
    }
  }

  function findMainStage(box) {
    if (!box) return null;
    const minH = (window.innerHeight || 600) * 0.6;
    const boxRect = typeof box.getBoundingClientRect === 'function' ? box.getBoundingClientRect() : null;
    const boxW = boxRect ? boxRect.width : 0;
    let cur = box.parentElement;
    let fallback = null;
    while (cur && cur !== document.body && cur !== document.documentElement) {
      if (cur.id === 'root' || cur.id === 'app') break;
      // Only stop when reaching the app-level wrapper that includes the left New Conversation sidebar
      const hasLeftSidebar = cur.querySelector && cur.querySelector('button[aria-label*="New Conversation"], a[href="/"]');
      if (hasLeftSidebar) break;
      if (typeof cur.getBoundingClientRect === 'function') {
        const rect = cur.getBoundingClientRect();
        if (rect.height >= minH && rect.width >= 320) {
          if (!fallback) fallback = cur;
          let isScrollContainer = false;
          try {
            const st = window.getComputedStyle(cur);
            if (st && (st.overflowY === 'auto' || st.overflowY === 'scroll')) isScrollContainer = true;
          } catch (_) {}
          if (rect.width > boxW + 16 && !isScrollContainer) {
            return cur;
          }
        }
      } else if (!fallback) {
        fallback = cur;
      }
      cur = cur.parentElement;
    }
    return fallback || box.parentElement;
  }

  function restoreStageBackdrops() {
    for (const node of wallpaperTransparentNodes) {
      try {
        if (node && node.style) {
          if (node.dataset && 'agyOrigBg' in node.dataset) {
            node.style.backgroundColor = node.dataset.agyOrigBg;
            delete node.dataset.agyOrigBg;
          } else {
            node.style.removeProperty('background-color');
          }
        }
      } catch (_) {}
    }
    wallpaperTransparentNodes = [];
    for (const node of wallpaperClearedGradients) {
      try {
        if (node && node.style) {
          if (node.dataset && 'agyOrigBgImg' in node.dataset) {
            node.style.backgroundImage = node.dataset.agyOrigBgImg;
            delete node.dataset.agyOrigBgImg;
          } else {
            node.style.removeProperty('background-image');
          }
        }
      } catch (_) {}
    }
    wallpaperClearedGradients = [];
  }

  function clearLargeOpaqueBackdrops(stage, box) {
    if (!stage || !box) return;
    // Drop references to DOM nodes React has already unmounted (prevents memory leak)
    wallpaperTransparentNodes = wallpaperTransparentNodes.filter((n) => n && n.isConnected);
    wallpaperClearedGradients = wallpaperClearedGradients.filter((n) => n && n.isConnected);
    milkBackdropNodes = milkBackdropNodes.filter((n) => n && n.isConnected);
    const minH = (window.innerHeight || 600) * 0.45;
    const stageRect = typeof stage.getBoundingClientRect === 'function' ? stage.getBoundingClientRect() : null;
    const minW = stageRect ? stageRect.width * 0.6 : 320;
    const areaW = stageRect ? stageRect.width * 0.78 : minW;
    const areaH = stageRect ? stageRect.height * 0.5 : minH;

    const candidates = [];
    const candSeen = new Set();
    const pushCand = (el) => {
      if (!el || candSeen.has(el)) return;
      candSeen.add(el);
      candidates.push(el);
    };
    pushCand(stage);
    let p = box.parentElement;
    while (p && p !== stage && p !== document.body) {
      pushCand(p);
      p = p.parentElement;
    }
    const collectStageContainers = (node, depth) => {
      if (!node || !node.children || depth > 6) return;
      for (const ch of Array.from(node.children)) {
        if (!ch || ch.nodeType !== 1 || ch === box || ch === milkSidebarEl) continue;
        if (isModOwnedNode(ch) || isNativeOverlayNode(ch)) continue;
        if (box.contains && box.contains(ch)) continue;
        const tag = (ch.tagName || '').toUpperCase();
        if (tag === 'PRE' || tag === 'CODE' || tag === 'TABLE' || tag === 'BUTTON' || tag === 'SVG' || tag === 'IMG' || tag === 'VIDEO' || tag === 'CANVAS') continue;
        if (ch.classList && (ch.classList.contains('agy-milk-dialog-box') || ch.classList.contains('agy-milk-input-box') || ch.classList.contains('agy-milk-input-surface') || ch.classList.contains('agy-milk-overview-card') || ch.classList.contains('agy-milk-side-panel'))) continue;
        pushCand(ch);
        if (depth < 6) collectStageContainers(ch, depth + 1);
      }
    };
    collectStageContainers(stage, 0);

    const bgWrites = [];
    for (const el of candidates) {
      if (!el || el === box || (box.contains && box.contains(el))) continue;
      if (isModOwnedNode(el) || isNativeOverlayNode(el)) continue;
      if (el.classList && (el.classList.contains('agy-milk-dialog-box') || el.classList.contains('agy-milk-input-box') || el.classList.contains('agy-milk-input-surface') || el.classList.contains('agy-milk-overview-card') || el.classList.contains('agy-milk-side-panel'))) continue;
      if (el.dataset && ('agyOrigBg' in el.dataset) && el.style && el.style.backgroundColor === 'transparent') continue;
      try {
        const st = window.getComputedStyle(el);
        const containsBox = el === stage || (typeof el.contains === 'function' ? el.contains(box) : false);
        if (st && st.position === 'fixed' && !containsBox) continue;
        if (typeof el.getBoundingClientRect === 'function') {
          const r = el.getBoundingClientRect();
          if (containsBox) {
            if (r.height < minH || r.width < minW) continue;
          } else {
            // Clear full-width scroll/chat-area wrappers above inputBox, but never individual narrower message bubbles
            if (r.height < areaH || r.width < areaW) continue;
          }
        }
        const bg = st ? st.backgroundColor : '';
        if (bg && bg !== 'transparent' && bg !== 'rgba(0, 0, 0, 0)') {
          bgWrites.push(el);
        }
      } catch (_) {}
    }

    // Also clear wide fade-out gradient strips (e.g. above the input box)
    const boxW = typeof box.getBoundingClientRect === 'function' ? box.getBoundingClientRect().width : 300;
    const minGradW = Math.max(240, Math.min(stageRect ? stageRect.width * 0.45 : boxW * 0.8, boxW * 0.8));
    const gradCandidates = [];
    const collectShallow = (node, depth) => {
      if (!node || depth > 8 || node === box || (box.contains && box.contains(node))) return;
      if (node.id === 'antigravity-wallpaper-layer' || node.id === 'agy-milk-chat-frame' || node.id === 'antigravity-wallpaper-ctrl' || node.id === 'antigravity-wallpaper-menu' || node.id === 'antigravity-wp-fx-canvas' || node.id === 'antigravity-corner-dock') return;
      gradCandidates.push(node);
      if (node.children) {
        for (const ch of Array.from(node.children)) collectShallow(ch, depth + 1);
      }
    };
    collectShallow(stage, 0);
    let anc = box.parentElement;
    while (anc && anc !== stage && anc !== document.body) {
      if (anc.children) {
        for (const sib of Array.from(anc.children)) {
          if (sib !== box && (!box.contains || !box.contains(sib))) gradCandidates.push(sib);
        }
      }
      anc = anc.parentElement;
    }

    const gradWrites = [];
    for (const el of gradCandidates) {
      if (!el || el === box || (box.contains && box.contains(el))) continue;
      if (el.dataset && ('agyOrigBgImg' in el.dataset) && el.style && el.style.backgroundImage === 'none') continue;
      try {
        if (typeof el.getBoundingClientRect === 'function') {
          const r = el.getBoundingClientRect();
          if (r.height < 6 || r.height > 220 || r.width < minGradW) continue;
        }
        const st = window.getComputedStyle(el);
        if (st && st.backgroundImage && st.backgroundImage.includes('gradient')) {
          gradWrites.push(el);
        }
      } catch (_) {}
    }

    // Batch all style writes after all layout/computedStyle reads
    for (const el of bgWrites) {
      try {
        if (el.dataset && !('agyOrigBg' in el.dataset)) {
          el.dataset.agyOrigBg = el.style.backgroundColor || '';
        }
        if (el.style.setProperty) {
          el.style.setProperty('background-color', 'transparent', 'important');
        } else {
          el.style.backgroundColor = 'transparent';
        }
        if (!wallpaperTransparentNodes.includes(el)) {
          wallpaperTransparentNodes.push(el);
        }
      } catch (_) {}
    }
    for (const el of gradWrites) {
      try {
        if (el.dataset && !('agyOrigBgImg' in el.dataset)) {
          el.dataset.agyOrigBgImg = el.style.backgroundImage || '';
        }
        if (el.style.setProperty) {
          el.style.setProperty('background-image', 'none', 'important');
        } else {
          el.style.backgroundImage = 'none';
        }
        if (!wallpaperClearedGradients.includes(el)) {
          wallpaperClearedGradients.push(el);
        }
      } catch (_) {}
    }
  }

  function ensureStageChildrenAbove(container) {
    if (!container || !container.children) return;
    // Only needed when the wallpaper layer is mounted directly inside `stage` (MilkUI).
    // In Liquid Glass the wallpaper is fixed on document.body (z: 0), so never trap stage children in z-index: 1!
    const wpLayer = document.getElementById('antigravity-wallpaper-layer');
    if (!wpLayer || wpLayer.parentElement !== container) return;
    for (const child of Array.from(container.children)) {
      if (!child || child === milkSidebarEl || child === milkHeaderEl || milkHeaderEls.includes(child)) continue;
      if (isModOwnedNode(child) || isNativeOverlayNode(child)) continue;
      try {
        const st = window.getComputedStyle(child);
        if (!st || st.position === 'fixed' || st.position === 'absolute') continue;
        if (st.position === 'static') {
          child.style.position = 'relative';
        }
        if (st.zIndex === 'auto' || st.zIndex === '0') {
          child.style.zIndex = '1';
        }
      } catch (_) {}
    }
  }

  let allWallpaperFiles = [];

  async function refreshWallpaperList(force) {
    const now = Date.now();
    if (!force && allWallpaperFiles.length > 0 && (now - wallpaperLastScanMs) < 120000) {
      const scoped = filterWallpapersForActiveTheme(allWallpaperFiles);
      if (scoped.length > 0) {
        wallpaperFiles = scoped;
        if (wallpaperIndex >= wallpaperFiles.length) wallpaperIndex = 0;
      }
      return wallpaperFiles;
    }
    try {
      if (window.antigravityTokenBridge && typeof window.antigravityTokenBridge.listWallpapers === 'function') {
        const list = await window.antigravityTokenBridge.listWallpapers();
        if (Array.isArray(list)) {
          allWallpaperFiles = list;
          wallpaperFiles = filterWallpapersForActiveTheme(allWallpaperFiles);
          wallpaperLastScanMs = now;
          if (wallpaperIndex >= wallpaperFiles.length) wallpaperIndex = 0;
        }
      }
    } catch (_) {}
    return wallpaperFiles;
  }

  async function showWallpaperAt(idx, opts = {}) {
    if (wallpaperBusy || wallpaperFiles.length === 0) return;
    if (!window.antigravityTokenBridge || typeof window.antigravityTokenBridge.readWallpaper !== 'function') return;

    const layer = document.getElementById('antigravity-wallpaper-layer');
    if (!layer) return;

    const immediate = Boolean(opts.immediate);
    const preserveTimer = Boolean(opts.preserveTimer);

    wallpaperBusy = true;
    try {
      const safeIdx = ((idx % wallpaperFiles.length) + wallpaperFiles.length) % wallpaperFiles.length;
      const fileName = wallpaperFiles[safeIdx];

      let cached = wallpaperBlobCache.get(fileName);
      if (cached) {
        // Refresh LRU position
        wallpaperBlobCache.delete(fileName);
        wallpaperBlobCache.set(fileName, cached);
      } else {
        const payload = await window.antigravityTokenBridge.readWallpaper(fileName);
        if (!payload || !payload.bytes) return;
        const blob = new Blob([payload.bytes], { type: payload.mime || 'image/png' });
        const url = URL.createObjectURL(blob);
        cached = { url, mime: payload.mime || 'image/png' };
        wallpaperBlobCache.set(fileName, cached);
        if (wallpaperBlobCache.size > 12) {
          const protectedUrls = new Set([wallpaperSlotUrls[0], wallpaperSlotUrls[1]]);
          const protectedNames = new Set([fileName, fxPrefs.homeWpFile, fxPrefs.chatWpFile, fxPrefs.lgHomeWpFile, fxPrefs.lgChatWpFile]);
          for (const [key, val] of wallpaperBlobCache) {
            if (wallpaperBlobCache.size <= 12) break;
            if (protectedNames.has(key) || (val && protectedUrls.has(val.url))) continue;
            wallpaperBlobCache.delete(key);
            if (val && val.url && typeof URL.revokeObjectURL === 'function') {
              try { URL.revokeObjectURL(val.url); } catch (_) {}
            }
          }
        }
      }

      const nextUrl = cached.url;
      const isVideo = typeof cached.mime === 'string' && cached.mime.startsWith('video/');

      const nextSlot = wallpaperActiveSlot === 0 ? 1 : 0;
      const prevSlot = wallpaperActiveSlot;
      const slotEls = [
        document.getElementById('antigravity-wp-slot-0'),
        document.getElementById('antigravity-wp-slot-1')
      ];
      const targetSlotEl = slotEls[nextSlot];
      const prevSlotEl = slotEls[prevSlot];
      if (!targetSlotEl) return;

      targetSlotEl.innerHTML = '';
      applyDynamicPalette();
      if (isVideo) {
        const vid = document.createElement('video');
        vid.src = nextUrl;
        vid.autoplay = true;
        vid.loop = true;
        vid.muted = true;
        vid.playsInline = true;
        vid.style.cssText = 'width:100%;height:100%;object-fit:cover;display:block;';
        targetSlotEl.appendChild(vid);
        if (typeof vid.play === 'function') {
          const playRet = vid.play();
          if (playRet && typeof playRet.catch === 'function') playRet.catch(() => {});
        }
      } else {
        const img = document.createElement('img');
        img.alt = '';
        img.draggable = false;
        img.style.cssText = 'width:100%;height:100%;object-fit:cover;display:block;image-rendering:-webkit-optimize-contrast;';
        img.src = nextUrl;
        targetSlotEl.appendChild(img);
      }

      wallpaperSlotUrls[nextSlot] = nextUrl;

      if (wallpaperTransitionRestoreTimer) {
        clearTimeout(wallpaperTransitionRestoreTimer);
        wallpaperTransitionRestoreTimer = 0;
      }

      if (immediate) {
        targetSlotEl.style.transition = 'none';
        targetSlotEl.style.opacity = '1';
        targetSlotEl.style.filter = '';
        targetSlotEl.style.transform = '';
        if (prevSlotEl) {
          prevSlotEl.style.transition = 'none';
          prevSlotEl.style.opacity = '0';
        }
        // Restore crossfade transition for future switches (single tracked timer, no stale overwrites)
        wallpaperTransitionRestoreTimer = setTimeout(() => {
          wallpaperTransitionRestoreTimer = 0;
          targetSlotEl.style.transition = 'opacity 1.1s ease';
          if (prevSlotEl) prevSlotEl.style.transition = 'opacity 1.1s ease';
        }, 30);
      } else if (!isLiquidGlassTheme() && fxPrefs.vhsSwitch) {
        triggerVhsChannelSwitch(targetSlotEl, prevSlotEl);
      } else {
        targetSlotEl.style.transition = isLiquidGlassTheme() ? 'opacity 0.85s ease' : 'opacity 1.1s ease';
        targetSlotEl.style.opacity = '1';
        if (prevSlotEl) {
          prevSlotEl.style.transition = isLiquidGlassTheme() ? 'opacity 0.85s ease' : 'opacity 1.1s ease';
          prevSlotEl.style.opacity = '0';
        }
      }

      if (prevSlotEl) {
        const prevVid = prevSlotEl.querySelector && prevSlotEl.querySelector('video');
        if (prevVid && prevVid.pause) prevVid.pause();
      }

      wallpaperActiveSlot = nextSlot;
      wallpaperIndex = safeIdx;
      if (!preserveTimer || wallpaperLastSwitchMs === 0) {
        wallpaperLastSwitchMs = Date.now();
      }

      updateWallpaperCtrlLabel(fileName);
      if (isLiquidGlassTheme()) {
        const curBox = findInputBox();
        if (curBox) {
          const surf = curBox.querySelector && curBox.querySelector('.agy-milk-input-surface');
          syncLgComposerSnowdrift(surf || curBox);
        }
      }
    } finally {
      wallpaperBusy = false;
    }
  }

  // =========================================================================
  // Atmospheric FX (pixel particles on Home + Chat; CRT glitch on Home)
  // Runs while !document.hidden
  // =========================================================================
  const FX_PARTICLE_COUNT = 240;
  const FX_PALETTE = [
    '255, 68, 82',   // #ff4452 bright crimson pixel
    '198, 52, 60',   // #c6343c deep crimson
    '248, 224, 192', // #f8e0c0 warm cream highlight
    '224, 64, 76'    // #e0404c red glow dust
  ];
  let fxRafId = 0;
  let fxGlitchWaitTimer = 0;
  let fxGlitchEndTimer = 0;
  let fxGlitchActiveUntil = 0;
  let fxGlitchSlices = [];
  let fxChannelSwitchUntil = 0;
  let fxChannelSwitchBands = [];
  let fxVhsSwitchTimer = 0;
  let fxVhsRestoreTimer = 0;
  let fxLastFrameMs = 0;
  let fxParticles = [];
  let fxLastSizeKey = '';
  let fxPointer = { x: -9999, y: -9999, active: false };
  let fxCam = { nx: 0, ny: 0, sx: 600, sy: 400, lightAlpha: 0, lastStateCheckMs: 0 };
  let fxMouseListenerInstalled = false;

  function triggerVhsChannelSwitch(targetSlotEl, prevSlotEl) {
    if (fxVhsSwitchTimer) {
      clearTimeout(fxVhsSwitchTimer);
      fxVhsSwitchTimer = 0;
    }
    if (fxVhsRestoreTimer) {
      clearTimeout(fxVhsRestoreTimer);
      fxVhsRestoreTimer = 0;
    }
    if (isReducedMotion()) {
      if (targetSlotEl && targetSlotEl.style) {
        targetSlotEl.style.transition = 'none';
        targetSlotEl.style.filter = '';
        targetSlotEl.style.transform = '';
        targetSlotEl.style.opacity = '1';
      }
      if (prevSlotEl && prevSlotEl.style) {
        prevSlotEl.style.transition = 'none';
        prevSlotEl.style.opacity = '0';
      }
      fxChannelSwitchBands = [];
      fxChannelSwitchUntil = 0;
      return;
    }
    if (targetSlotEl && targetSlotEl.style) {
      targetSlotEl.style.transition = 'opacity 0.22s ease, filter 0.16s ease, transform 0.16s ease';
      targetSlotEl.style.filter = 'contrast(1.34) saturate(1.45) brightness(1.14)';
      targetSlotEl.style.transform = `translateX(${Math.random() < 0.5 ? 4 : -4}px) scaleY(1.012)`;
      targetSlotEl.style.opacity = '1';
    }
    if (prevSlotEl && prevSlotEl.style) {
      prevSlotEl.style.transition = 'opacity 0.20s ease';
      prevSlotEl.style.opacity = '0';
    }

    fxChannelSwitchBands = [];
    for (let i = 0; i < 5; i++) {
      fxChannelSwitchBands.push({
        yNorm: 0.08 + Math.random() * 0.84,
        h: 2 + Math.floor(Math.random() * 6),
        dx: (Math.random() - 0.5) * 28,
        alpha: 0.16 + Math.random() * 0.24,
        bright: i % 2 === 0
      });
    }
    fxChannelSwitchUntil = Date.now() + 260;

    fxVhsSwitchTimer = setTimeout(() => {
      fxVhsSwitchTimer = 0;
      if (targetSlotEl && targetSlotEl.style) {
        targetSlotEl.style.filter = '';
        targetSlotEl.style.transform = '';
      }
    }, 150);

    fxVhsRestoreTimer = setTimeout(() => {
      fxVhsRestoreTimer = 0;
      if (targetSlotEl && targetSlotEl.style) targetSlotEl.style.transition = 'opacity 1.1s ease';
      if (prevSlotEl && prevSlotEl.style) prevSlotEl.style.transition = 'opacity 1.1s ease';
      fxChannelSwitchBands = [];
    }, 280);

    const canvas = document.getElementById('antigravity-wp-fx-canvas');
    if (canvas && !isAppInactive()) {
      canvas.style.display = 'block';
      if (!fxRafId && typeof requestAnimationFrame === 'function') {
        fxRafId = requestAnimationFrame(stepHomeAtmosphereFrame);
      }
    }
  }

  function clearSlotGlitchTransforms() {
    for (const id of ['antigravity-wp-slot-0', 'antigravity-wp-slot-1']) {
      const slot = document.getElementById(id);
      if (slot && slot.style) {
        slot.style.transform = '';
        slot.style.filter = '';
      }
    }
    fxGlitchSlices = [];
    fxGlitchActiveUntil = 0;
  }

  function stopHomeGlitchOnly() {
    if (fxGlitchWaitTimer) {
      clearTimeout(fxGlitchWaitTimer);
      fxGlitchWaitTimer = 0;
    }
    if (fxGlitchEndTimer) {
      clearTimeout(fxGlitchEndTimer);
      fxGlitchEndTimer = 0;
    }
    clearSlotGlitchTransforms();
    const crt = document.getElementById('antigravity-wp-crt');
    if (crt) crt.style.display = 'none';
  }
  window.__antigravity_stop_home_crt = stopHomeGlitchOnly;

  function stopHomeAtmosphereFx(fullTeardown, keepCanvasVisible) {
    if (fxRafId && typeof cancelAnimationFrame === 'function') {
      try { cancelAnimationFrame(fxRafId); } catch (_) {}
    }
    fxRafId = 0;
    if (wallpaperTransitionRestoreTimer) {
      clearTimeout(wallpaperTransitionRestoreTimer);
      wallpaperTransitionRestoreTimer = 0;
    }
    if (fxVhsSwitchTimer) {
      clearTimeout(fxVhsSwitchTimer);
      fxVhsSwitchTimer = 0;
    }
    if (fxVhsRestoreTimer) {
      clearTimeout(fxVhsRestoreTimer);
      fxVhsRestoreTimer = 0;
    }
    fxChannelSwitchBands = [];
    fxChannelSwitchUntil = 0;
    stopHomeGlitchOnly();

    const spotlight = document.getElementById('antigravity-wp-spotlight');
    if (spotlight && spotlight.style) {
      spotlight.style.opacity = '0';
      if (!keepCanvasVisible) spotlight.style.display = 'none';
    }
    fxCam.lightAlpha = 0;

    const canvas = document.getElementById('antigravity-wp-fx-canvas');
    if (canvas && !keepCanvasVisible) {
      canvas.style.display = 'none';
      try {
        const ctx = typeof canvas.getContext === 'function' ? canvas.getContext('2d') : null;
        if (ctx && canvas.width > 0 && canvas.height > 0) {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
        }
      } catch (_) {}
    }
    if (fullTeardown) {
      if (window.__antigravity_fx_mousemove) {
        try { document.removeEventListener('mousemove', window.__antigravity_fx_mousemove); } catch (_) {}
        window.__antigravity_fx_mousemove = null;
      }
      if (window.__antigravity_fx_mouseleave) {
        try { document.removeEventListener('mouseleave', window.__antigravity_fx_mouseleave); } catch (_) {}
        window.__antigravity_fx_mouseleave = null;
      }
      fxMouseListenerInstalled = false;
      if (wallpaperBlobCache && typeof wallpaperBlobCache.values === 'function') {
        for (const entry of wallpaperBlobCache.values()) {
          if (entry && entry.url && typeof URL.revokeObjectURL === 'function') {
            try { URL.revokeObjectURL(entry.url); } catch (_) {}
          }
        }
        wallpaperBlobCache.clear();
      }
      if (wallpaperThumbCache && typeof wallpaperThumbCache.values === 'function') {
        for (const entry of wallpaperThumbCache.values()) {
          if (entry && entry.revokeOnClear && entry.url && typeof URL.revokeObjectURL === 'function') {
            try { URL.revokeObjectURL(entry.url); } catch (_) {}
          }
        }
        wallpaperThumbCache.clear();
      }
      wallpaperThumbInflight.clear();
      if (wpLockHintTimer) {
        clearTimeout(wpLockHintTimer);
        wpLockHintTimer = 0;
      }
      wpLockHintMsg = '';
    }
  }
  window.__antigravity_stop_fx = stopHomeAtmosphereFx;

  function initFxParticles(w, h) {
    const arr = [];
    const safeW = Math.max(w, 320);
    const safeH = Math.max(h, 240);
    for (let i = 0; i < FX_PARTICLE_COUNT; i++) {
      const r = Math.random();
      const speedRoll = Math.random();
      let speedVy;
      let speedVxSpread;
      if (speedRoll < 0.40) {
        // Slow drifting dust
        speedVy = -(0.08 + Math.random() * 0.16);
        speedVxSpread = 0.18;
      } else if (speedRoll < 0.75) {
        // Medium floaters
        speedVy = -(0.28 + Math.random() * 0.36);
        speedVxSpread = 0.30;
      } else {
        // Fast rising sparks
        speedVy = -(0.72 + Math.random() * 0.78);
        speedVxSpread = 0.46;
      }
      arr.push({
        x: Math.random() * safeW,
        y: Math.random() * safeH,
        vx: (Math.random() - 0.5) * speedVxSpread,
        vy: speedVy,
        swayAmp: 0.08 + Math.random() * 0.22,
        swayFreq: 0.45 + Math.random() * 0.90,
        size: r < 0.28 ? 4 : (r < 0.72 ? 3 : 2),
        alpha: 0.45 + Math.random() * 0.47,
        phase: Math.random() * Math.PI * 2,
        color: FX_PALETTE[Math.floor(Math.random() * FX_PALETTE.length)]
      });
    }
    return arr;
  }

  function scheduleNextHomeGlitch() {
    if (fxGlitchWaitTimer) clearTimeout(fxGlitchWaitTimer);
    if (isAppInactive() || getConversationIdFromLocation() || isReducedMotion()) return;
    const delayMs = 15000 + Math.floor(Math.random() * 5000);
    fxGlitchWaitTimer = setTimeout(() => {
      fxGlitchWaitTimer = 0;
      if (isAppInactive() || getConversationIdFromLocation()) return;
      const layer = document.getElementById('antigravity-wallpaper-layer');
      if (!layer || layer.style.display === 'none') return;

      const activeSlot = document.getElementById(`antigravity-wp-slot-${wallpaperActiveSlot}`);
      const shiftX = (Math.random() < 0.5 ? -1 : 1) * (3 + Math.floor(Math.random() * 4));
      if (activeSlot && activeSlot.style) {
        activeSlot.style.transform = `translateX(${shiftX}px) skewX(${shiftX > 0 ? '-0.45deg' : '0.45deg'})`;
        activeSlot.style.filter = 'contrast(1.16) saturate(1.3) drop-shadow(2px 0 0 rgba(201,59,61,0.42))';
      }

      const canvas = document.getElementById('antigravity-wp-fx-canvas');
      const h = canvas ? (canvas.height || 720) : 720;
      const w = canvas ? (canvas.width || 1280) : 1280;
      fxGlitchSlices = [
        { y: Math.floor(h * (0.18 + Math.random() * 0.25)), h: 2 + Math.floor(Math.random() * 4), dx: -shiftX * 2, w },
        { y: Math.floor(h * (0.52 + Math.random() * 0.30)), h: 2 + Math.floor(Math.random() * 3), dx: shiftX * 2, w }
      ];
      fxGlitchActiveUntil = Date.now() + 100;

      if (fxGlitchEndTimer) clearTimeout(fxGlitchEndTimer);
      fxGlitchEndTimer = setTimeout(() => {
        fxGlitchEndTimer = 0;
        clearSlotGlitchTransforms();
        scheduleNextHomeGlitch();
      }, 100);
    }, delayMs);
  }

  function installHomeMouseTracker() {
    if (fxMouseListenerInstalled) return;
    fxMouseListenerInstalled = true;
    const onMove = (e) => {
      if (isAppInactive()) return;
      const targetEl = document.getElementById('antigravity-wp-fx-canvas') || document.getElementById('antigravity-wallpaper-layer');
      if (!targetEl || typeof targetEl.getBoundingClientRect !== 'function') return;
      const r = targetEl.getBoundingClientRect();
      const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      fxPointer.active = inside;
      if (inside) {
        fxPointer.x = e.clientX - r.left;
        fxPointer.y = e.clientY - r.top;
      }
    };
    const onLeave = () => {
      fxPointer.active = false;
    };
    window.__antigravity_fx_mousemove = onMove;
    window.__antigravity_fx_mouseleave = onLeave;
    document.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave, { passive: true });
  }

  function stepHomeAtmosphereFrame(ts) {
    fxRafId = 0;
    if (isAppInactive() || isReducedMotion()) {
      stopHomeAtmosphereFx(false, isWindowBlurred && !document.hidden);
      return;
    }
    const canvas = document.getElementById('antigravity-wp-fx-canvas');
    const layer = document.getElementById('antigravity-wallpaper-layer');
    if (!canvas || !layer || layer.style.display === 'none') {
      stopHomeAtmosphereFx(false, false);
      return;
    }

    const isLg = isLiquidGlassTheme();
    const vhsActive = !isLg && fxChannelSwitchUntil > Date.now() && fxChannelSwitchBands.length > 0;
    const lgHasBgTransform = isLg && ((fxPrefs.lgBgScale || 100) !== 100 || (fxPrefs.lgBgOffsetX || 0) !== 0 || (fxPrefs.lgBgOffsetY || 0) !== 0);
    const anyRafNeed = isLg
      ? Boolean((fxPrefs.lgParticles && resolveLgParticleMode() !== 'off') || fxPrefs.parallax || lgHasBgTransform)
      : Boolean(fxPrefs.particles || fxPrefs.parallax || fxPrefs.spotlight || vhsActive);
    if (anyRafNeed && typeof requestAnimationFrame === 'function') {
      fxRafId = requestAnimationFrame(stepHomeAtmosphereFrame);
    }
    // Cap to ~30 FPS so ambient effects consume negligible GPU
    if (fxLastFrameMs && (ts - fxLastFrameMs) < 32) return;
    fxLastFrameMs = ts || Date.now();

    const ctx = typeof canvas.getContext === 'function' ? canvas.getContext('2d') : null;
    if (!ctx) return;

    const hostEl = canvas.parentElement || layer;
    const r = typeof hostEl.getBoundingClientRect === 'function'
      ? hostEl.getBoundingClientRect()
      : { width: 1200, height: 800 };
    const w = Math.max(1, Math.round(r.width));
    const h = Math.max(1, Math.round(r.height));
    const sizeKey = `${w}x${h}`;
    if (sizeKey !== fxLastSizeKey || canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      fxLastSizeKey = sizeKey;
      fxParticles = initFxParticles(w, h);
    } else if (fxParticles.length === 0) {
      fxParticles = initFxParticles(w, h);
    }

    // Periodic lightweight agent UI state check (~3x/sec) for fast Thinking/Done border reaction
    if (fxLastFrameMs - fxCam.lastStateCheckMs >= 350) {
      fxCam.lastStateCheckMs = fxLastFrameMs;
      syncAgentStateOnUi(null, lastStatsData);
    }

    // Smoothly interpolate camera parallax & warm spotlight
    const targetNx = (fxPrefs.parallax && fxPointer.active) ? ((fxPointer.x / w) - 0.5) * 2 : 0;
    const targetNy = (fxPrefs.parallax && fxPointer.active) ? ((fxPointer.y / h) - 0.5) * 2 : 0;
    fxCam.nx += (targetNx - fxCam.nx) * 0.08;
    fxCam.ny += (targetNy - fxCam.ny) * 0.08;
    if (fxPointer.active) {
      fxCam.sx += (fxPointer.x - fxCam.sx) * 0.16;
      fxCam.sy += (fxPointer.y - fxCam.sy) * 0.16;
    }
    const wantSpot = !isLg && Boolean(fxPrefs.spotlight && fxPointer.active);
    fxCam.lightAlpha += ((wantSpot ? 1 : 0) - fxCam.lightAlpha) * 0.10;

    const tSec = fxLastFrameMs * 0.001;

    // 1. Subtle breathing + depth parallax (+ user scale/offset in Liquid Glass)
    const camEl = document.getElementById('antigravity-wp-camera');
    if (camEl && camEl.style) {
      if (isLg) {
        const userScale = Math.max(1, Math.min(1.6, ((fxPrefs.lgBgScale || 100) / 100)));
        const userOx = (fxPrefs.lgBgOffsetX || 0) * (w * 0.004);
        const userOy = (fxPrefs.lgBgOffsetY || 0) * (h * 0.004);
        if (fxPrefs.parallax) {
          const breathScale = userScale * (1.028 + Math.sin(tSec * 0.22) * 0.008);
          const camX = userOx + Math.sin(tSec * 0.16) * 2.5 - fxCam.nx * 7;
          const camY = userOy + Math.cos(tSec * 0.13) * 2.0 - fxCam.ny * 5;
          camEl.style.transform = `translate3d(${camX.toFixed(2)}px, ${camY.toFixed(2)}px, 0) scale(${breathScale.toFixed(4)})`;
        } else if (lgHasBgTransform) {
          camEl.style.transform = `translate3d(${userOx.toFixed(2)}px, ${userOy.toFixed(2)}px, 0) scale(${userScale.toFixed(4)})`;
        } else {
          camEl.style.transform = '';
        }
      } else if (fxPrefs.parallax) {
        const breathScale = 1.048 + Math.sin(tSec * 0.26) * 0.014;
        const breathX = Math.sin(tSec * 0.18) * 3.5;
        const breathY = Math.cos(tSec * 0.14) * 2.5;
        const camX = breathX - fxCam.nx * 9;
        const camY = breathY - fxCam.ny * 6;
        camEl.style.transform = `translate3d(${camX.toFixed(2)}px, ${camY.toFixed(2)}px, 0) scale(${breathScale.toFixed(4)})`;
      } else {
        camEl.style.transform = '';
      }
    }

    // 2. Warm spotlight following cursor smoothly (MilkUI only)
    const spotlightEl = document.getElementById('antigravity-wp-spotlight');
    if (spotlightEl && spotlightEl.style) {
      if (!isLg && fxPrefs.spotlight) {
        spotlightEl.style.display = 'block';
        spotlightEl.style.opacity = fxCam.lightAlpha.toFixed(3);
        if (fxCam.lightAlpha > 0.01) {
          spotlightEl.style.background = `radial-gradient(360px circle at ${Math.round(fxCam.sx)}px ${Math.round(fxCam.sy)}px, rgba(${currentDynamicPalette.spotlight}, 0.18) 0%, rgba(${currentDynamicPalette.bright}, 0.06) 44%, transparent 72%)`;
        }
      } else {
        spotlightEl.style.opacity = '0';
        spotlightEl.style.display = 'none';
      }
    }

    // 3. Foreground particles
    ctx.clearRect(0, 0, w, h);
    const inChat = Boolean(getConversationIdFromLocation());

    if (isLg) {
      const lgMode = fxPrefs.lgParticles ? resolveLgParticleMode() : 'off';
      if (lgMode !== 'off') {
        const pShiftX = fxPrefs.parallax ? (-fxCam.nx * 14) : 0;
        const pShiftY = fxPrefs.parallax ? (-fxCam.ny * 10) : 0;
        const countLimit = lgMode === 'bubbles' ? 28 : (lgMode === 'snow' ? 88 : (lgMode === 'rain' ? 95 : 46));
        const limit = Math.min(countLimit, fxParticles.length);

        for (let i = 0; i < limit; i++) {
          const p = fxParticles[i];
          if (lgMode === 'bubbles') {
            const rad = 7 + ((i * 7) % 18);
            p.y -= (0.26 + (rad * 0.028));
            p.x += Math.sin(tSec * (0.50 + p.swayFreq * 0.36) + p.phase) * 0.34;
            if (p.y < -rad * 2 - 6) { p.y = h + rad + 8; p.x = Math.random() * w; }
            if (p.x < -rad * 2) p.x = w + rad;
            if (p.x > w + rad * 2) p.x = -rad;
            const bx = p.x + pShiftX;
            const by = p.y + pShiftY;
            const bAlpha = (0.24 + (p.alpha * 0.24)).toFixed(3);
            ctx.beginPath();
            ctx.arc(bx, by, rad, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(255, 255, 255, ${(0.035 + p.alpha * 0.045).toFixed(3)})`;
            ctx.fill();
            ctx.lineWidth = 1.1;
            ctx.strokeStyle = `rgba(224, 244, 255, ${bAlpha})`;
            ctx.stroke();
            // Delicate glossy crescent highlight on upper-left of each soap bubble (matches v1/frame_030)
            ctx.beginPath();
            ctx.arc(bx - rad * 0.28, by - rad * 0.28, Math.max(1.8, rad * 0.32), Math.PI * 0.96, Math.PI * 1.62);
            ctx.strokeStyle = `rgba(255, 255, 255, ${(0.52 + p.alpha * 0.32).toFixed(3)})`;
            ctx.lineWidth = Math.max(1.15, rad * 0.11);
            ctx.stroke();
          } else if (lgMode === 'snow') {
            const rad = 1.15 + ((i * 11) % 24) * 0.085;
            p.y += 0.42 + rad * 0.30;
            p.x += Math.sin(tSec * (0.42 + p.swayFreq * 0.30) + p.phase) * 0.36 - 0.08;
            if (p.y > h + 14) { p.y = -10; p.x = Math.random() * w; }
            if (p.x < -10) p.x = w + 8;
            if (p.x > w + 10) p.x = -8;
            const sx = p.x + pShiftX;
            const sy = p.y + pShiftY;
            const flk = 0.76 + 0.24 * Math.sin(tSec * 1.7 + p.phase);
            const sAlpha = Math.min(0.95, (0.44 + p.alpha * 0.46) * flk);
            // Delicate vertical falling motion tail + crisp glowing snow core (1-to-1 with v2/frame_001)
            const tailLen = 5 + rad * 4.5;
            const tailGrad = ctx.createLinearGradient(sx, sy - tailLen, sx, sy);
            tailGrad.addColorStop(0, 'rgba(232, 246, 255, 0)');
            tailGrad.addColorStop(1, `rgba(232, 246, 255, ${(sAlpha * 0.36).toFixed(3)})`);
            ctx.beginPath();
            ctx.moveTo(sx, sy - tailLen);
            ctx.lineTo(sx, sy);
            ctx.lineWidth = Math.max(0.8, rad * 0.65);
            ctx.strokeStyle = tailGrad;
            ctx.stroke();
            if (rad > 2.0) {
              ctx.beginPath();
              ctx.arc(sx, sy, rad * 1.9, 0, Math.PI * 2);
              ctx.fillStyle = `rgba(224, 242, 254, ${(sAlpha * 0.15).toFixed(3)})`;
              ctx.fill();
            }
            ctx.beginPath();
            ctx.arc(sx, sy, rad, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(250, 253, 255, ${sAlpha.toFixed(3)})`;
            ctx.fill();
          } else if (lgMode === 'rain') {
            const len = 12 + ((i * 13) % 20);
            const spd = 7.5 + ((i * 5) % 8);
            p.y += spd;
            p.x -= spd * 0.14;
            if (p.y > h + len) { p.y = -len; p.x = Math.random() * (w + 120); }
            if (p.x < -40) p.x = w + 30;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p.x - len * 0.14, p.y + len);
            ctx.lineWidth = 1;
            ctx.strokeStyle = `rgba(186, 230, 253, ${(0.12 + p.alpha * 0.18).toFixed(3)})`;
            ctx.stroke();
          } else {
            // Dreamy floating bokeh glints (Dreamcore Meadow / Tahoe Waves)
            const rad = 1.6 + ((i * 9) % 28) * 0.14;
            p.y -= 0.12 + (rad * 0.04);
            p.x += Math.sin(tSec * 0.4 + p.phase) * 0.22;
            if (p.y < -12) { p.y = h + 10; p.x = Math.random() * w; }
            if (p.x < -12) p.x = w + 10;
            if (p.x > w + 12) p.x = -10;
            const bx = p.x + pShiftX;
            const by = p.y + pShiftY;
            const pulse = 0.55 + 0.45 * Math.sin(tSec * 1.4 + p.phase);
            const a = (0.14 + p.alpha * 0.34) * pulse;
            ctx.beginPath();
            ctx.arc(bx, by, rad * 2.4, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(240, 249, 255, ${(a * 0.25).toFixed(3)})`;
            ctx.fill();
            ctx.beginPath();
            ctx.arc(bx, by, rad, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(255, 255, 255, ${a.toFixed(3)})`;
            ctx.fill();
          }
        }
      }
      return;
    }

    if (fxPrefs.particles) {
      const radiusSq = 145 * 145;
      const stateSpeedMult = agentVisualState === 'thinking' ? 1.55 : (agentVisualState === 'done' ? 1.25 : 1.0);
      const stateAlphaBoost = agentVisualState === 'thinking' ? 1.12 : (agentVisualState === 'done' ? 1.18 : 1.0);
      const pShiftX = fxPrefs.parallax ? (-fxCam.nx * 20) : 0;
      const pShiftY = fxPrefs.parallax ? (-fxCam.ny * 14) : 0;

      for (let i = 0; i < fxParticles.length; i++) {
        const p = fxParticles[i];
        p.x += (p.vx + Math.sin(tSec * p.swayFreq + p.phase) * p.swayAmp) * (agentVisualState === 'thinking' ? 1.2 : 1.0);
        p.y += p.vy * stateSpeedMult;

        if (fxPointer.active) {
          const dx = p.x - fxPointer.x;
          const dy = p.y - fxPointer.y;
          const d2 = dx * dx + dy * dy;
          if (d2 > 4 && d2 < radiusSq) {
            const force = (1 - d2 / radiusSq) * 0.65;
            const dist = Math.sqrt(d2);
            p.x += (dx / dist) * force;
            p.y += (dy / dist) * force;
          }
        }

        if (p.y < -8) { p.y = h + 4; p.x = Math.random() * w; }
        if (p.x < -8) p.x = w + 4;
        if (p.x > w + 8) p.x = -4;

        const flicker = 0.80 + 0.20 * Math.sin(tSec * 2.2 + p.phase);
        const finalAlpha = Math.min(1, p.alpha * flicker * stateAlphaBoost);
        const px = Math.round(((p.x + pShiftX) % w + w) % w);
        const py = Math.round(((p.y + pShiftY) % h + h) % h);

        if (p.size >= 3) {
          ctx.fillStyle = `rgba(${p.color}, ${(finalAlpha * 0.22).toFixed(3)})`;
          ctx.fillRect(px - 1, py - 1, p.size + 2, p.size + 2);
        }
        ctx.fillStyle = `rgba(${p.color}, ${finalAlpha.toFixed(3)})`;
        ctx.fillRect(px, py, p.size, p.size);
      }
    }

    if (!inChat && fxGlitchActiveUntil > Date.now() && fxGlitchSlices.length > 0) {
      for (const s of fxGlitchSlices) {
        ctx.fillStyle = `rgba(${currentDynamicPalette.accent}, 0.24)`;
        ctx.fillRect(Math.max(0, s.dx), s.y, w, s.h);
        ctx.fillStyle = `rgba(${currentDynamicPalette.secondary}, 0.14)`;
        ctx.fillRect(0, s.y + 1, w, 1);
      }
    }

    if (vhsActive) {
      ctx.fillStyle = `rgba(${currentDynamicPalette.secondary}, 0.05)`;
      ctx.fillRect(0, 0, w, h);
      for (const band of fxChannelSwitchBands) {
        const y = Math.floor(h * band.yNorm);
        const jitterX = Math.round(band.dx * (0.5 + Math.random()));
        ctx.fillStyle = band.bright
          ? `rgba(${currentDynamicPalette.secondary}, ${band.alpha.toFixed(3)})`
          : `rgba(${currentDynamicPalette.bright}, ${band.alpha.toFixed(3)})`;
        ctx.fillRect(Math.max(0, jitterX), y, w, band.h);
      }
    }
  }

  function syncHomeAtmosphereFx(enableActive, enableHomeCrt, layer) {
    const crt = document.getElementById('antigravity-wp-crt');
    const canvas = document.getElementById('antigravity-wp-fx-canvas');
    const spotlight = document.getElementById('antigravity-wp-spotlight');
    if (!enableActive || !layer) {
      stopHomeAtmosphereFx(false, isWindowBlurred && !document.hidden);
      return;
    }
    const reduced = isReducedMotion();
    const isLg = isLiquidGlassTheme();
    if (!isLg && enableHomeCrt && fxPrefs.crt) {
      if (crt) crt.style.display = 'block';
      if (reduced) {
        stopHomeGlitchOnly();
        if (crt) crt.style.display = 'block';
      } else if (!fxGlitchWaitTimer && !fxGlitchEndTimer) {
        scheduleNextHomeGlitch();
      }
    } else {
      stopHomeGlitchOnly();
    }
    if (spotlight) {
      const showSpot = !isLg && !reduced && fxPrefs.spotlight;
      spotlight.style.display = showSpot ? 'block' : 'none';
      if (!showSpot) spotlight.style.opacity = '0';
    }
    const vhsActive = !isLg && !reduced && fxChannelSwitchUntil > Date.now();
    const lgParticlesActive = isLg && !reduced && fxPrefs.lgParticles && resolveLgParticleMode() !== 'off';
    const lgHasBgTransform = isLg && ((fxPrefs.lgBgScale || 100) !== 100 || (fxPrefs.lgBgOffsetX || 0) !== 0 || (fxPrefs.lgBgOffsetY || 0) !== 0);
    const showCanvas = isLg
      ? lgParticlesActive
      : (!reduced && Boolean(fxPrefs.particles || vhsActive || (enableHomeCrt && fxPrefs.crt)));
    if (canvas) {
      canvas.style.display = showCanvas ? 'block' : 'none';
    }
    const needsRaf = isLg
      ? Boolean(lgParticlesActive || (!reduced && fxPrefs.parallax) || lgHasBgTransform)
      : (!reduced && Boolean(fxPrefs.particles || fxPrefs.parallax || fxPrefs.spotlight || vhsActive));
    if (needsRaf) {
      installHomeMouseTracker();
      if (!fxRafId && typeof requestAnimationFrame === 'function') {
        fxRafId = requestAnimationFrame(stepHomeAtmosphereFrame);
      }
    } else {
      if (fxRafId && typeof cancelAnimationFrame === 'function') {
        try { cancelAnimationFrame(fxRafId); } catch (_) {}
      }
      fxRafId = 0;
      const camEl = document.getElementById('antigravity-wp-camera');
      if (camEl && camEl.style) camEl.style.transform = '';
      if (canvas && !showCanvas) {
        try {
          const ctx = typeof canvas.getContext === 'function' ? canvas.getContext('2d') : null;
          if (ctx && canvas.width > 0 && canvas.height > 0) ctx.clearRect(0, 0, canvas.width, canvas.height);
        } catch (_) {}
      }
    }
  }

  let lgTransparentAncestors = new Set();
  let lgStackedBodyNodes = new Set();
  let lgHeaderActionBtns = new Set();

  function syncLgFloatingPopovers() {
    if (!isLiquidGlassTheme() || !document.body) return;
    try {
      const vw = window.innerWidth || 1200;
      const vh = window.innerHeight || 800;
      const cands = [];
      const pushTree = (root, depth) => {
        if (!root || root.nodeType !== 1 || isModOwnedNode(root)) return;
        cands.push(root);
        if (depth < 3 && root.children && root.children.length > 0 && root.children.length <= 6) {
          for (const sub of Array.from(root.children)) {
            pushTree(sub, depth + 1);
          }
        }
      };
      for (const ch of Array.from(document.body.children)) {
        if (!ch || ch.nodeType !== 1 || isModOwnedNode(ch)) continue;
        if (ch.classList && (ch.classList.contains('agy-milk-sidebar') || ch.classList.contains('agy-lg-transparent-shell'))) continue;
        pushTree(ch, 0);
      }
      if (typeof document.querySelectorAll === 'function') {
        const portalKids = document.querySelectorAll('[data-radix-popper-content-wrapper] div, [data-floating-ui-portal] div, [data-radix-portal] div, [data-base-ui-portal] div, [data-hover-card-popup], [data-select-popup], .agy-overlay, [role="tooltip"], [data-side][data-align], [data-side][data-align] > div');
        const maxPK = Math.min(portalKids.length, 200);
        for (let i = 0; i < maxPK; i++) {
          cands.push(portalKids[i]);
        }
      }
      if (milkSidebarEl && milkSidebarEl.querySelectorAll) {
        const sbFixed = milkSidebarEl.querySelectorAll('div');
        const maxSb = Math.min(sbFixed.length, 180);
        for (let i = 0; i < maxSb; i++) {
          const el = sbFixed[i];
          if (el && el.className && typeof el.className === 'string' && el.className.includes('fixed')) {
            cands.push(el);
          }
        }
      }
      const seen = new Set();
      for (const el of cands) {
        if (!el || seen.has(el) || isModOwnedNode(el)) continue;
        seen.add(el);
        if (el.classList && (el.classList.contains('agy-lg-glass-popover') || el.classList.contains('agy-milk-overview-card') || el.classList.contains('agy-milk-sidebar') || el.classList.contains('agy-milk-input-box') || el.classList.contains('agy-lg-transparent-shell'))) continue;
        if (el.closest && el.closest('.agy-lg-glass-popover, .agy-milk-dialog-box, .agy-milk-input-box')) continue;
        if (el.querySelector && el.querySelector('textarea, [data-browser-hole]')) continue;
        const st = window.getComputedStyle(el);
        if (!st || st.display === 'none' || st.visibility === 'hidden' || parseFloat(st.opacity || '1') <= 0.05) continue;
        const r = typeof el.getBoundingClientRect === 'function' ? el.getBoundingClientRect() : null;
        if (!r || r.width < 80 || r.height < 24 || r.width > Math.min(640, vw * 0.72) || r.height > Math.min(680, vh * 0.85)) continue;
        if (r.width >= vw * 0.8 && r.height >= vh * 0.8) continue;
        let hasFixedParent = false;
        if (el.parentElement && el.parentElement !== document.body) {
          try {
            const pst = window.getComputedStyle(el.parentElement);
            if (pst && (pst.position === 'fixed' || pst.position === 'absolute')) hasFixedParent = true;
          } catch (_) {}
        }
        const isPositioned = st.position === 'fixed' || st.position === 'absolute' || hasFixedParent || Boolean(el.closest && el.closest('[data-radix-popper-content-wrapper], [data-floating-ui-portal], [data-radix-portal], [data-base-ui-portal], [data-side][data-align]'));
        if (!isPositioned) continue;
        const bg = parseRgbaColor(st.backgroundColor);
        const br = parseFloat(st.borderTopLeftRadius || st.borderRadius || '0') || 0;
        if (bg && bg.a >= 0.55 && br >= 4) {
          const lum = 0.299 * bg.r + 0.587 * bg.g + 0.114 * bg.b;
          if (lum <= 78 && el.classList) {
            el.classList.add('agy-lg-glass-popover');
          }
        }
      }
    } catch (_) {}
  }

  function clearLgTransparentAncestors() {
    for (const node of lgTransparentAncestors) {
      try {
        if (node && node.classList) node.classList.remove('agy-lg-transparent-shell');
      } catch (_) {}
    }
    lgTransparentAncestors.clear();
    for (const b of lgHeaderActionBtns) {
      try {
        if (b && b.classList) b.classList.remove('agy-lg-header-action-btn');
      } catch (_) {}
    }
    lgHeaderActionBtns.clear();
    if (typeof document.querySelectorAll === 'function') {
      document.querySelectorAll('.agy-lg-header-action-btn').forEach((b) => {
        if (b && b.classList) b.classList.remove('agy-lg-header-action-btn');
      });
    }
    for (const node of lgStackedBodyNodes) {
      try {
        if (node && node.style) {
          if (node.dataset && 'agyLgOrigPos' in node.dataset) {
            node.style.position = node.dataset.agyLgOrigPos;
            delete node.dataset.agyLgOrigPos;
          }
          if (node.dataset && 'agyLgOrigZ' in node.dataset) {
            node.style.zIndex = node.dataset.agyLgOrigZ;
            delete node.dataset.agyLgOrigZ;
          }
        }
      } catch (_) {}
    }
    lgStackedBodyNodes.clear();
  }

  function syncLgTransparentAncestors(stage, sidebar, headers) {
    if (!isLiquidGlassTheme()) {
      if (lgTransparentAncestors.size > 0 || lgStackedBodyNodes.size > 0 || lgHeaderActionBtns.size > 0) {
        clearLgTransparentAncestors();
      }
      return;
    }
    // Strictly diff-based (idempotent): NEVER tear down & re-apply stacking contexts on every tick,
    // and NEVER touch Radix/React portals, dialogs, alertdialogs, or poppers mounted on document.body!
    const nextShells = new Set();
    const markShell = (el) => {
      if (!el || nextShells.has(el) || el === sidebar || isModOwnedNode(el) || isNativeOverlayNode(el)) return;
      if (el.classList && (el.classList.contains('agy-milk-input-box') || el.classList.contains('agy-milk-input-surface') || el.classList.contains('agy-milk-overview-card') || el.classList.contains('agy-milk-side-panel') || el.classList.contains('agy-win-ctrl-btn'))) return;
      nextShells.add(el);
    };
    const markChain = (startEl) => {
      let cur = startEl;
      let hops = 0;
      while (cur && cur !== document.body && cur !== document.documentElement && hops < 32) {
        markShell(cur);
        cur = cur.parentElement;
        hops++;
      }
    };
    if (stage) markChain(stage);
    if (sidebar && sidebar.parentElement) markChain(sidebar.parentElement);
    if (Array.isArray(headers)) {
      for (const h of headers) {
        if (h) markChain(h);
      }
    }

    // Lift every direct child of document.body that hosts the main app shell (stage / sidebar / headers)
    // to z-index: 1 above fixed wallpaper (z: 0). NEVER touch sibling Radix/React portals, dialogs, or poppers!
    const bodyShellRoots = new Set();
    const collectBodyRoot = (el) => {
      if (!el || !document.body) return;
      let cur = el;
      let hops = 0;
      while (cur && cur.parentElement && cur.parentElement !== document.body && hops < 32) {
        cur = cur.parentElement;
        hops++;
      }
      if (cur && cur.parentElement === document.body && !isModOwnedNode(cur) && !isNativeOverlayNode(cur)) {
        bodyShellRoots.add(cur);
      }
    };
    if (stage) collectBodyRoot(stage);
    if (sidebar) collectBodyRoot(sidebar);
    if (Array.isArray(headers)) {
      for (const h of headers) collectBodyRoot(h);
    }
    // Also catch any full-viewport non-portal app shell sibling directly under document.body
    if (document.body && document.body.children) {
      const vw = window.innerWidth || 1000;
      const vh = window.innerHeight || 600;
      for (const ch of Array.from(document.body.children)) {
        if (!ch || ch.nodeType !== 1 || bodyShellRoots.has(ch) || isModOwnedNode(ch) || isNativeOverlayNode(ch)) continue;
        if (ch.querySelector && ch.querySelector('[role="dialog"], [role="alertdialog"], [role="menu"], [role="listbox"], [data-radix-popper-content-wrapper], [data-radix-portal]')) {
          if (!stage || !ch.contains || !ch.contains(stage)) continue;
        }
        try {
          const r = typeof ch.getBoundingClientRect === 'function' ? ch.getBoundingClientRect() : null;
          if (r && r.width >= vw * 0.85 && r.height >= vh * 0.85) {
            bodyShellRoots.add(ch);
          }
        } catch (_) {}
      }
    }
    for (const rootCh of bodyShellRoots) {
      try {
        const st = window.getComputedStyle(rootCh);
        let touched = false;
        if (st && st.position === 'static') {
          if (rootCh.dataset && !('agyLgOrigPos' in rootCh.dataset)) {
            rootCh.dataset.agyLgOrigPos = rootCh.style.position || '';
          }
          rootCh.style.position = 'relative';
          touched = true;
        }
        if (st && (st.zIndex === 'auto' || st.zIndex === '0')) {
          if (rootCh.dataset && !('agyLgOrigZ' in rootCh.dataset)) {
            rootCh.dataset.agyLgOrigZ = rootCh.style.zIndex || '';
          }
          rootCh.style.zIndex = '1';
          touched = true;
        }
        if (touched) lgStackedBodyNodes.add(rootCh);
        markShell(rootCh);
      } catch (_) {}
    }
    // Also clear any opaque full-size structural wrappers inside stage (up to depth 4, e.g. chat pane / scroll wrappers)
    if (stage) {
      try {
        const sRect = typeof stage.getBoundingClientRect === 'function' ? stage.getBoundingClientRect() : null;
        if (milkScrollFeedEl && milkScrollFeedEl.isConnected) {
          markChain(milkScrollFeedEl);
        }
        const scanStageShells = (parentEl, depth) => {
          if (!parentEl || !parentEl.children || depth > 4) return;
          for (const ch of Array.from(parentEl.children)) {
            if (!ch || ch.nodeType !== 1 || ch === sidebar || isModOwnedNode(ch) || isNativeOverlayNode(ch)) continue;
            if (ch.classList && (ch.classList.contains('agy-milk-input-box') || ch.classList.contains('agy-milk-input-surface') || ch.classList.contains('agy-milk-overview-card') || ch.classList.contains('agy-milk-side-panel') || ch.classList.contains('agy-milk-dialog-box'))) continue;
            const r = typeof ch.getBoundingClientRect === 'function' ? ch.getBoundingClientRect() : null;
            if (r && sRect && r.width >= sRect.width * 0.55 && r.height >= sRect.height * 0.40) {
              const st = window.getComputedStyle(ch);
              if (!st || st.position !== 'fixed') {
                const bg = st ? st.backgroundColor : '';
                const bdr = st ? (parseFloat(st.borderTopWidth) || parseFloat(st.borderLeftWidth) || 0) : 0;
                if ((bg && bg !== 'transparent' && bg !== 'rgba(0, 0, 0, 0)') || bdr > 0) {
                  markShell(ch);
                }
              }
              if (depth < 4) scanStageShells(ch, depth + 1);
            }
          }
        };
        scanStageShells(stage, 0);
      } catch (_) {}
    }
    // Prune any disconnected stacked body nodes
    for (const prevStacked of Array.from(lgStackedBodyNodes)) {
      if (!prevStacked || !prevStacked.isConnected) {
        lgStackedBodyNodes.delete(prevStacked);
      }
    }

    // Also catch any opaque top-bar wrapper strips (y <= 10, h <= 56) and top-right header action buttons (e.g. Toggle Side Panel)
    const nextActionBtns = new Set();
    if (!hasOpenNativeOverlay()) {
      try {
        const winW = window.innerWidth || 1000;
        const topEls = document.querySelectorAll ? document.querySelectorAll('div, header, nav') : [];
        const maxTopScan = Math.min(topEls.length, 260);
        for (let i = 0; i < maxTopScan; i++) {
          const el = topEls[i];
          if (!el || nextShells.has(el) || el === sidebar || el === stage || isModOwnedNode(el) || isNativeOverlayNode(el)) continue;
          if (sidebar && sidebar.contains && sidebar.contains(el)) continue;
          const r = typeof el.getBoundingClientRect === 'function' ? el.getBoundingClientRect() : null;
          if (!r || r.top > 10 || r.height < 16 || r.height > 56 || r.width < 180) continue;
          if (stage && el.contains && el.contains(stage)) continue;
          const st = window.getComputedStyle(el);
          if (st && st.position === 'fixed') continue;
          const bg = st ? st.backgroundColor : '';
          if (bg && bg !== 'transparent' && bg !== 'rgba(0, 0, 0, 0)') {
            markShell(el);
          }
        }
        // Tag top-right header icon buttons (More / Overview / Toggle Side Panel) so active state renders as frosted glass instead of solid black
        const hdrBtns = document.querySelectorAll ? document.querySelectorAll('button, [role="button"]') : [];
        for (let i = 0; i < hdrBtns.length; i++) {
          const b = hdrBtns[i];
          if (!b || !b.classList || isModOwnedNode(b) || isNativeOverlayNode(b)) continue;
          if (b.classList.contains('agy-win-ctrl-btn')) continue;
          if (b.closest && b.closest('.agy-milk-sidebar, .agy-milk-overview-card')) continue;
          const r = typeof b.getBoundingClientRect === 'function' ? b.getBoundingClientRect() : null;
          if (!r || r.top < 20 || r.top > 74 || r.height < 18 || r.height > 44 || r.width < 18 || r.width > 160) continue;
          if (r.right >= winW - 220) {
            nextActionBtns.add(b);
            if (b.parentElement && b.parentElement !== stage && b.parentElement !== document.body && !isModOwnedNode(b.parentElement) && !isNativeOverlayNode(b.parentElement)) {
              const pr = typeof b.parentElement.getBoundingClientRect === 'function' ? b.parentElement.getBoundingClientRect() : null;
              if (pr && pr.height <= 48 && pr.top >= 18 && pr.top <= 74) {
                markShell(b.parentElement);
              }
            }
          }
        }
      } catch (_) {}
    } else {
      // Preserve existing tagged header buttons & shells while a native dialog/popover is open
      for (const b of lgHeaderActionBtns) {
        if (b && b.isConnected) nextActionBtns.add(b);
      }
      for (const n of lgTransparentAncestors) {
        if (n && n.isConnected && !isNativeOverlayNode(n)) nextShells.add(n);
      }
    }

    // Apply minimal diffs only (always check live classList so React className re-renders are healed immediately with zero thrash!)
    for (const oldNode of Array.from(lgTransparentAncestors)) {
      if (!nextShells.has(oldNode)) {
        try {
          if (oldNode && oldNode.classList) oldNode.classList.remove('agy-lg-transparent-shell');
        } catch (_) {}
        lgTransparentAncestors.delete(oldNode);
      }
    }
    for (const el of nextShells) {
      try {
        if (el && el.classList && !el.classList.contains('agy-lg-transparent-shell')) {
          el.classList.add('agy-lg-transparent-shell');
        }
      } catch (_) {}
      lgTransparentAncestors.add(el);
    }
    for (const oldBtn of Array.from(lgHeaderActionBtns)) {
      if (!nextActionBtns.has(oldBtn)) {
        try {
          if (oldBtn && oldBtn.classList) oldBtn.classList.remove('agy-lg-header-action-btn');
        } catch (_) {}
        lgHeaderActionBtns.delete(oldBtn);
      }
    }
    for (const btn of nextActionBtns) {
      try {
        if (btn && btn.classList && !btn.classList.contains('agy-lg-header-action-btn')) {
          btn.classList.add('agy-lg-header-action-btn');
        }
      } catch (_) {}
      lgHeaderActionBtns.add(btn);
    }
  }

  function getWallpaperMenuHost(ctrlEl) {
    if (!ctrlEl) return null;
    if (ctrlEl.parentElement && ctrlEl.parentElement.id === 'antigravity-corner-dock') {
      return ctrlEl.parentElement.parentElement;
    }
    return ctrlEl.parentElement;
  }

  function updateSwarmCornerButton(stats) {
    const btn = document.getElementById('antigravity-swarm-corner-btn');
    if (!btn) return;
    const s = stats || lastStatsData || DEFAULT_ZERO_STATS;
    const count = s.subagentCount || 0;
    const activeCount = Array.isArray(s.subagents) ? s.subagents.filter((x) => x && x.isActive).length : 0;
    const inChat = Boolean(getConversationIdFromLocation());
    const isLg = isLiquidGlassTheme();
    const sig = `${isLg ? 1 : 0}|${inChat ? 1 : 0}|${count}|${activeCount}`;
    if (btn.dataset && btn.dataset.swarmSig === sig) return;
    if (btn.dataset) btn.dataset.swarmSig = sig;
    if (isLg && !inChat && count === 0) {
      btn.style.display = 'none';
      return;
    }
    btn.style.display = 'inline-flex';
    if (btn.classList) {
      if (count > 0) btn.classList.add('has-subagents');
      else btn.classList.remove('has-subagents');
    }
    const pulseDot = activeCount > 0
      ? '<span style="width:6px;height:6px;border-radius:2px;background:rgb(var(--agy-accent-bright-rgb,255,68,82));display:inline-block;flex-shrink:0;"></span>'
      : '';
    btn.innerHTML = `
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="opacity:0.92;flex-shrink:0;">
        <circle cx="5" cy="12" r="2.5"></circle>
        <circle cx="19" cy="6" r="2.5"></circle>
        <circle cx="19" cy="18" r="2.5"></circle>
        <path d="M7.3 11.1 16.7 6.9"></path>
        <path d="M7.3 12.9 16.7 17.1"></path>
      </svg>
      <span>${count > 0 ? `Рой · ${count}` : 'Рой'}</span>
      ${pulseDot}
    `;
    btn.title = count > 0
      ? `Карта роя субагентов (${count}, активно: ${activeCount}) · Нажмите, чтобы открыть граф`
      : 'Карта роя агентов · Нажмите, чтобы открыть';
  }

  async function ensureHomeWallpaper() {
    if (isCheckingWallpaper) return;
    isCheckingWallpaper = true;
    try {
      await hydrateFxPrefsFromDisk();
      ensureMilkThemeStyles();
      applyLgGlassVars();
      const convId = getConversationIdFromLocation();
      const inChat = Boolean(convId);
      const isLg = isLiquidGlassTheme();
      let layer = document.getElementById('antigravity-wallpaper-layer');
      let dock = document.getElementById('antigravity-corner-dock');
      let ctrl = document.getElementById('antigravity-wallpaper-ctrl');

      if (document.hidden) {
        stopHomeAtmosphereFx(false);
        return;
      }

      const box = findInputBox();
      if (!box) return;
      const stage = findMainStage(box);
      if (!stage) return;

      const files = await refreshWallpaperList(false);
      if (!files || files.length === 0) {
        stopHomeAtmosphereFx(false);
        clearLgTransparentAncestors();
        if (layer) layer.style.display = 'none';
        if (ctrl) ctrl.style.display = 'none';
        closeWallpaperMenu(false);
        syncSurfaceThemeClass();
        clearChatMessageBackdrops();
        restoreStageBackdrops();
        return;
      }

      ensureSidebarAndHeaderTheme(stage, box, convId);
      ensureHomeGreetingTheme(stage, box, inChat);
      ensureOverviewPanelTheme(stage, box);
      syncLgTransparentAncestors(stage, milkSidebarEl, milkHeaderEls);

      try {
        const stageStyle = window.getComputedStyle(stage);
        if (stageStyle && stageStyle.position === 'static') {
          stage.style.position = 'relative';
        }
      } catch (_) {}

      const wpHost = (isLg && document.body) ? document.body : stage;
      const needsRemount = !layer || layer.parentElement !== wpHost;
      if (needsRemount) {
        if (!layer) {
          layer = document.createElement('div');
          layer.id = 'antigravity-wallpaper-layer';
          layer.innerHTML = `
            <div id="antigravity-wp-camera" style="position:absolute;inset:0;transform-origin:center center;will-change:transform;">
              <div id="antigravity-wp-slot-0" style="position:absolute;inset:0;opacity:0;transition:opacity 1.1s ease;"></div>
              <div id="antigravity-wp-slot-1" style="position:absolute;inset:0;opacity:0;transition:opacity 1.1s ease;"></div>
            </div>
            <div id="antigravity-wp-scrim" style="position:absolute;inset:0;transition:background 0.35s ease;"></div>
            <div id="antigravity-wp-spotlight" style="display:none;"></div>
            <canvas id="antigravity-wp-fx-canvas" style="display:none;"></canvas>
            <div id="antigravity-wp-crt" style="display:none;"></div>
          `;
        }
        wpHost.insertBefore(layer, wpHost.firstChild);
      }
      const lgModeKey = isLg ? '1' : '0';
      if (needsRemount || !layer.dataset || layer.dataset.agyLgMode !== lgModeKey) {
        if (layer.dataset) layer.dataset.agyLgMode = lgModeKey;
        lastBrowserHoleClipSig = '';
        layer.style.cssText = [
          isLg ? 'position: fixed' : 'position: absolute',
          'inset: 0',
          'z-index: 0',
          'pointer-events: none',
          'overflow: hidden',
          isLg ? 'border-radius: 0' : 'border-radius: inherit',
          'background: #0a0a0e'
        ].join(';');
      }
      syncBrowserHoleCutout();

      applyScrimStyle(inChat);

      let camEl = document.getElementById('antigravity-wp-camera');
      if (!camEl) {
        camEl = document.createElement('div');
        camEl.id = 'antigravity-wp-camera';
        camEl.style.cssText = 'position:absolute;inset:0;transform-origin:center center;will-change:transform;';
        const s0 = document.getElementById('antigravity-wp-slot-0');
        const s1 = document.getElementById('antigravity-wp-slot-1');
        layer.insertBefore(camEl, layer.firstChild);
        if (s0) camEl.appendChild(s0);
        if (s1) camEl.appendChild(s1);
      }

      let spotlightEl = document.getElementById('antigravity-wp-spotlight');
      if (!spotlightEl) {
        spotlightEl = document.createElement('div');
        spotlightEl.id = 'antigravity-wp-spotlight';
        spotlightEl.style.display = 'none';
      }
      if (spotlightEl.parentElement !== layer) {
        layer.appendChild(spotlightEl);
      }

      let fxCanvasEl = document.getElementById('antigravity-wp-fx-canvas');
      if (!fxCanvasEl) {
        fxCanvasEl = document.createElement('canvas');
        fxCanvasEl.id = 'antigravity-wp-fx-canvas';
        fxCanvasEl.style.display = 'none';
      }
      if (fxCanvasEl.parentElement !== layer) {
        layer.appendChild(fxCanvasEl);
      }
      let crtEl = document.getElementById('antigravity-wp-crt');
      if (!crtEl) {
        crtEl = document.createElement('div');
        crtEl.id = 'antigravity-wp-crt';
        crtEl.style.display = 'none';
      }
      if (crtEl.parentElement !== layer) {
        layer.appendChild(crtEl);
      }

      if (!dock || dock.parentElement !== stage) {
        if (!dock) {
          dock = document.createElement('div');
          dock.id = 'antigravity-corner-dock';
          dock.style.cssText = [
            'position: absolute',
            'top: auto',
            'bottom: 14px',
            'right: 16px',
            'z-index: 9999',
            'display: flex',
            'align-items: center',
            'gap: 8px'
          ].join(';');
        }
        stage.appendChild(dock);
      }

      const cornerPillBaseCss = [
        'display: inline-flex',
        'align-items: center',
        'justify-content: center',
        'gap: 6px',
        'min-height: 31px',
        'padding: 6px 13px',
        'border-radius: 6px',
        'font-family: var(--agy-font-mono, "Cascadia Mono", Consolas, monospace)',
        'font-variant-numeric: tabular-nums',
        'font-size: 12.5px',
        'font-weight: 600',
        'line-height: 1',
        'color: rgba(248, 240, 232, 0.92)',
        'background: rgba(11, 12, 19, 0.84)',
        'border: 1px solid rgba(var(--agy-accent-rgb, 198, 52, 60), 0.48)',
        'backdrop-filter: blur(8px)',
        'cursor: pointer',
        'opacity: 0.92',
        'transition: opacity 0.15s ease, background 0.15s ease, border-color 0.25s ease, transform 0.12s ease'
      ].join(';');

      let swarmCornerBtn = document.getElementById('antigravity-swarm-corner-btn');
      if (!swarmCornerBtn || swarmCornerBtn.parentElement !== dock) {
        if (!swarmCornerBtn) {
          swarmCornerBtn = document.createElement('button');
          swarmCornerBtn.id = 'antigravity-swarm-corner-btn';
          swarmCornerBtn.type = 'button';
          swarmCornerBtn.style.cssText = cornerPillBaseCss;
          swarmCornerBtn.onmouseenter = () => { swarmCornerBtn.style.opacity = '1'; };
          swarmCornerBtn.onmouseleave = () => { swarmCornerBtn.style.opacity = '0.90'; };
          swarmCornerBtn.onclick = (e) => {
            if (e && e.stopPropagation) e.stopPropagation();
            const curBox = findInputBox();
            toggleSwarmModal(lastStatsData, getActiveModelName(curBox));
          };
        }
        dock.appendChild(swarmCornerBtn);
      }
      updateSwarmCornerButton(lastStatsData);

      if (!ctrl || ctrl.parentElement !== dock) {
        if (!ctrl) {
          ctrl = document.createElement('button');
          ctrl.id = 'antigravity-wallpaper-ctrl';
          ctrl.type = 'button';
          ctrl.style.cssText = cornerPillBaseCss;
          ctrl.setAttribute('aria-haspopup', 'dialog');
          ctrl.setAttribute('aria-expanded', 'false');
          ctrl.setAttribute('aria-controls', 'antigravity-wallpaper-menu');
          ctrl.onmouseenter = () => { ctrl.style.opacity = '1'; };
          ctrl.onmouseleave = () => { ctrl.style.opacity = '0.90'; };
          ctrl.onclick = (e) => {
            if (e && e.stopPropagation) e.stopPropagation();
            const existingMenu = document.getElementById('antigravity-wallpaper-menu');
            if (existingMenu && existingMenu.style && existingMenu.style.display !== 'none') {
              closeWallpaperMenu(false);
            } else {
              openWallpaperMenu(getWallpaperMenuHost(ctrl), true);
            }
          };
          ctrl.oncontextmenu = async (e) => {
            if (e && e.preventDefault) e.preventDefault();
            if (e && e.stopPropagation) e.stopPropagation();
            await refreshWallpaperList(false);
            const curInChat = Boolean(getConversationIdFromLocation());
            if (isWallpaperLockedHere(curInChat)) {
              triggerWallpaperLockHint(curInChat);
              wpMenuActiveTab = 'scenes';
              openWallpaperMenu(getWallpaperMenuHost(ctrl), true);
              return;
            }
            await refreshWallpaperList(true);
            if (wallpaperFiles.length > 0) {
              await showWallpaperAt(wallpaperIndex + 1);
            }
          };
        }
        dock.appendChild(ctrl);
      }

      const staleMenuBtn = document.getElementById('antigravity-wallpaper-menu-btn');
      if (staleMenuBtn) staleMenuBtn.remove();

      let wpMenu = document.getElementById('antigravity-wallpaper-menu');
      if (wpMenu && wpMenu.parentElement !== stage) {
        stage.appendChild(wpMenu);
      }

      dock.style.top = 'auto';
      dock.style.bottom = '14px';

      // Heavy style scan (getComputedStyle over many nodes): only when the DOM/size/chat actually changed,
      // plus a forced refresh every ~20 ticks as a safety net.
      let scanSig = '';
      try {
        const sr = typeof stage.getBoundingClientRect === 'function' ? stage.getBoundingClientRect() : null;
        scanSig = [
          convId || '',
          Math.round(sr ? sr.width : 0),
          Math.round(sr ? sr.height : 0),
          stage.getElementsByTagName ? stage.getElementsByTagName('*').length : 0
        ].join('|');
      } catch (_) {}
      if (needsRemount || scanSig !== backdropScanSignature || backdropScanSkips >= 20) {
        backdropScanSignature = scanSig;
        backdropScanSkips = 0;
        clearLargeOpaqueBackdrops(stage, box);
      } else {
        backdropScanSkips++;
      }
      ensureChatMessageBackdrop(stage, box, inChat);
      ensureStageChildrenAbove(stage);
      layer.style.display = 'block';
      syncSurfaceThemeClass();
      if (layer.classList) {
        if (isWindowBlurred) layer.classList.add('agy-wp-sleeping');
        else layer.classList.remove('agy-wp-sleeping');
      }
      ctrl.style.display = files.length > 0 ? 'inline-flex' : 'none';
      syncHomeAtmosphereFx(!isAppInactive(), !inChat && !isAppInactive(), layer);

      const vids = layer.querySelectorAll ? layer.querySelectorAll('video') : [];
      for (const v of vids) {
        if (v.parentElement && v.parentElement.style && v.parentElement.style.opacity === '1' && v.paused && typeof v.play === 'function') {
          const playRet = v.play();
          if (playRet && typeof playRet.catch === 'function') playRet.catch(() => {});
        }
      }

      const slot0 = document.getElementById('antigravity-wp-slot-0');
      const slot1 = document.getElementById('antigravity-wp-slot-1');
      const hasVisibleSlot = (slot0 && slot0.style.opacity === '1' && slot0.children && slot0.children.length > 0)
        || (slot1 && slot1.style.opacity === '1' && slot1.children && slot1.children.length > 0);

      const pinnedFile = getThemePinFile(inChat);
      const pinnedIdx = (pinnedFile && files.includes(pinnedFile)) ? files.indexOf(pinnedFile) : -1;
      const now = Date.now();

      if (pinnedIdx !== -1 && (wallpaperIndex !== pinnedIdx || wallpaperLastSwitchMs === 0 || needsRemount || !hasVisibleSlot)) {
        await showWallpaperAt(pinnedIdx, { immediate: wallpaperLastSwitchMs === 0 || needsRemount || !hasVisibleSlot, preserveTimer: true });
      } else if (wallpaperLastSwitchMs === 0) {
        await showWallpaperAt(wallpaperIndex, { immediate: true });
      } else if (needsRemount || !hasVisibleSlot) {
        // React unmounted & remounted the stage on navigation — restore current wallpaper immediately
        await showWallpaperAt(wallpaperIndex, { immediate: true, preserveTimer: true });
      } else if (pinnedIdx === -1 && fxPrefs.autoRotate && files.length > 1 && (now - wallpaperLastSwitchMs) >= WALLPAPER_ROTATE_MS) {
        await showWallpaperAt(wallpaperIndex + 1);
      } else if (ctrl && !ctrl.textContent && files.length > 0) {
        updateWallpaperCtrlLabel(files[wallpaperIndex]);
      }
    } finally {
      isCheckingWallpaper = false;
    }
  }

  function formatWallpaperSceneName(fileName) {
    if (!fileName) return '';
    return String(fileName)
      .replace(/^lg[_-]?/i, '')
      .replace(/^\d+[_-]?/, '')
      .replace(/\.[^.]+$/, '')
      .replace(/[_-]+/g, ' ')
      .trim() || fileName;
  }

  function isWallpaperLockedHere(inChat) {
    const pinned = getThemePinFile(inChat);
    return Boolean(pinned && wallpaperFiles.includes(pinned));
  }

  function triggerWallpaperLockHint(inChat) {
    const btnLabel = inChat ? 'Чат' : 'Home';
    wpLockHintMsg = `Обои закреплены для «${btnLabel}». Нажмите «${btnLabel}» ниже, чтобы открепить.`;
    if (wpLockHintTimer) {
      clearTimeout(wpLockHintTimer);
    }
    wpLockHintTimer = setTimeout(() => {
      wpLockHintTimer = 0;
      wpLockHintMsg = '';
      const menu = document.getElementById('antigravity-wallpaper-menu');
      if (menu && menu.style && menu.style.display !== 'none') {
        renderWallpaperMenu(menu);
      }
    }, 3200);
  }

  function clearWallpaperThumbCache() {
    for (const entry of wallpaperThumbCache.values()) {
      if (entry && entry.revokeOnClear && entry.url && typeof URL.revokeObjectURL === 'function') {
        try { URL.revokeObjectURL(entry.url); } catch (_) {}
      }
    }
    wallpaperThumbCache.clear();
  }

  function drawMediaCoverBlobUrl(mediaEl, srcW, srcH) {
    return new Promise((resolve) => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = 240;
        canvas.height = 135;
        const ctx = canvas.getContext && canvas.getContext('2d');
        if (!ctx || typeof canvas.toBlob !== 'function') {
          resolve(null);
          return;
        }
        const w = Math.max(1, srcW || 240);
        const h = Math.max(1, srcH || 135);
        const scale = Math.max(canvas.width / w, canvas.height / h);
        const dw = w * scale;
        const dh = h * scale;
        const dx = (canvas.width - dw) / 2;
        const dy = (canvas.height - dh) / 2;
        ctx.drawImage(mediaEl, dx, dy, dw, dh);
        canvas.toBlob((blob) => {
          if (!blob || blob.size < 32) {
            resolve(null);
            return;
          }
          try {
            resolve(URL.createObjectURL(blob));
          } catch (_) {
            resolve(null);
          }
        }, 'image/jpeg', 0.85);
      } catch (_) {
        resolve(null);
      }
    });
  }

  async function buildWallpaperThumb(fileName) {
    const fullCached = wallpaperBlobCache.get(fileName);
    let tempUrl = fullCached ? fullCached.url : '';
    let mime = fullCached ? fullCached.mime : '';
    let ownsTempUrl = false;

    if (!tempUrl) {
      if (!window.antigravityTokenBridge || typeof window.antigravityTokenBridge.readWallpaper !== 'function') {
        return null;
      }
      const payload = await window.antigravityTokenBridge.readWallpaper(fileName);
      if (!payload || !payload.bytes) return null;
      mime = payload.mime || 'image/png';
      const blob = new Blob([payload.bytes], { type: mime });
      tempUrl = URL.createObjectURL(blob);
      ownsTempUrl = true;
    }

    const isVideo = (typeof mime === 'string' && mime.startsWith('video/')) || /\.(mp4|webm)$/i.test(fileName);
    const probeCanvas = document.createElement('canvas');
    const hasCanvasCtx = Boolean(probeCanvas && probeCanvas.getContext && probeCanvas.getContext('2d') && typeof probeCanvas.toBlob === 'function');
    if (!hasCanvasCtx) {
      const entry = { url: tempUrl, kind: isVideo ? 'video' : 'img', isVideo, revokeOnClear: ownsTempUrl };
      wallpaperThumbCache.set(fileName, entry);
      return entry;
    }

    try {
      let thumbBlobUrl = null;
      if (isVideo) {
        thumbBlobUrl = await new Promise((resolve) => {
          const vid = document.createElement('video');
          let done = false;
          const finish = (res) => {
            if (done) return;
            done = true;
            clearTimeout(timer);
            try { vid.removeAttribute('src'); vid.load && vid.load(); } catch (_) {}
            resolve(res);
          };
          const capture = async () => {
            if (done) return;
            const res = (vid.videoWidth > 0 && vid.videoHeight > 0)
              ? await drawMediaCoverBlobUrl(vid, vid.videoWidth, vid.videoHeight)
              : null;
            finish(res);
          };
          const timer = setTimeout(() => { capture(); }, 4500);
          vid.muted = true;
          vid.playsInline = true;
          vid.preload = 'auto';
          vid.onloadeddata = () => {
            try {
              if (vid.duration && isFinite(vid.duration) && vid.duration > 0.35 && vid.currentTime < 0.05) {
                vid.onseeked = () => { capture(); };
                vid.currentTime = Math.min(0.25, vid.duration * 0.1);
                return;
              }
              capture();
            } catch (_) {
              finish(null);
            }
          };
          vid.onerror = () => finish(null);
          vid.src = tempUrl;
        });
      } else {
        thumbBlobUrl = await new Promise((resolve) => {
          const img = new Image();
          let done = false;
          const finish = (res) => {
            if (done) return;
            done = true;
            clearTimeout(timer);
            resolve(res);
          };
          const timer = setTimeout(() => finish(null), 4500);
          img.onload = async () => {
            try {
              if (typeof img.decode === 'function') {
                try { await img.decode(); } catch (_) {}
              }
              const res = await drawMediaCoverBlobUrl(img, img.naturalWidth || img.width, img.naturalHeight || img.height);
              finish(res);
            } catch (_) {
              finish(null);
            }
          };
          img.onerror = () => finish(null);
          img.src = tempUrl;
        });
      }

      if (thumbBlobUrl) {
        if (ownsTempUrl && typeof URL.revokeObjectURL === 'function') {
          try { URL.revokeObjectURL(tempUrl); } catch (_) {}
        }
        const entry = { url: thumbBlobUrl, kind: 'img', isVideo, revokeOnClear: true };
        wallpaperThumbCache.set(fileName, entry);
        return entry;
      }
      const fallbackEntry = { url: tempUrl, kind: isVideo ? 'video' : 'img', isVideo, revokeOnClear: ownsTempUrl };
      wallpaperThumbCache.set(fileName, fallbackEntry);
      return fallbackEntry;
    } catch (_) {
      if (ownsTempUrl && typeof URL.revokeObjectURL === 'function') {
        try { URL.revokeObjectURL(tempUrl); } catch (_) {}
      }
      return null;
    }
  }

  function ensureWallpaperThumb(fileName) {
    if (!fileName) return Promise.resolve(null);
    if (wallpaperThumbCache.has(fileName)) return Promise.resolve(wallpaperThumbCache.get(fileName));
    if (wallpaperThumbInflight.has(fileName)) return wallpaperThumbInflight.get(fileName);
    const p = buildWallpaperThumb(fileName).finally(() => {
      wallpaperThumbInflight.delete(fileName);
    });
    wallpaperThumbInflight.set(fileName, p);
    return p;
  }

  function applyThumbToCard(cardEl, entry, fileName) {
    if (!cardEl || !entry || !entry.url) return;
    if (cardEl.querySelector && cardEl.querySelector('.agy-wp-thumb-img')) return;
    const oldFallback = cardEl.querySelector && cardEl.querySelector('.agy-wp-thumb-fallback');
    const mediaStyle = 'position:absolute;inset:0;width:100%;height:100%;max-width:none;max-height:none;object-fit:cover;display:block;z-index:1;opacity:1;pointer-events:none;';
    if (entry.kind === 'video') {
      const vid = document.createElement('video');
      vid.className = 'agy-wp-thumb-img';
      vid.style.cssText = mediaStyle;
      vid.muted = true;
      vid.playsInline = true;
      vid.preload = 'metadata';
      vid.onloadeddata = () => {
        if (oldFallback && oldFallback.parentElement) oldFallback.parentElement.removeChild(oldFallback);
      };
      vid.onerror = () => {
        if (vid.parentElement) vid.parentElement.removeChild(vid);
        if (fileName) wallpaperThumbCache.delete(fileName);
      };
      vid.src = `${entry.url}#t=0.2`;
      cardEl.insertBefore(vid, cardEl.firstChild || null);
      return;
    }
    const img = document.createElement('img');
    img.className = 'agy-wp-thumb-img';
    img.style.cssText = mediaStyle;
    img.alt = '';
    img.draggable = false;
    img.onload = () => {
      if (oldFallback && oldFallback.parentElement) oldFallback.parentElement.removeChild(oldFallback);
    };
    img.onerror = () => {
      if (img.parentElement) img.parentElement.removeChild(img);
      if (fileName) wallpaperThumbCache.delete(fileName);
    };
    img.src = entry.url;
    cardEl.insertBefore(img, cardEl.firstChild || null);
  }

  function updateWallpaperCtrlLabel(fileName) {
    const ctrl = document.getElementById('antigravity-wallpaper-ctrl');
    if (ctrl && wallpaperFiles.length > 0) {
      const inChat = Boolean(getConversationIdFromLocation());
      const curFile = fileName || wallpaperFiles[wallpaperIndex] || '';
      const isPinnedHere = Boolean(curFile && getThemePinFile(inChat) === curFile);
      const iconHtml = isPinnedHere
        ? agyIcon('pin', 12)
        : (fxPrefs.autoRotate ? '' : agyIcon('pause', 12));
      if (ctrl.dataset) {
        ctrl.dataset.pinned = isPinnedHere ? '1' : '0';
        ctrl.dataset.paused = (!isPinnedHere && !fxPrefs.autoRotate) ? '1' : '0';
      }
      ctrl.innerHTML = `<span>${wallpaperIndex + 1}/${wallpaperFiles.length}</span>${iconHtml}`;
      ctrl.title = isPinnedHere
        ? `Обои: ${curFile} [Закреплено] (ЛКМ: меню сцен и FX)`
        : `Обои: ${curFile} (ЛКМ: меню сцен и FX · ПКМ: следующая сцена)`;
      ctrl.setAttribute('aria-label', ctrl.title);
    }
    const menu = document.getElementById('antigravity-wallpaper-menu');
    if (menu && menu.style && menu.style.display !== 'none') {
      renderWallpaperMenu(menu);
    }
  }

  function closeWallpaperMenu(restoreFocus) {
    const menu = document.getElementById('antigravity-wallpaper-menu');
    if (menu && menu.style) {
      menu.style.display = 'none';
    }
    const ctrl = document.getElementById('antigravity-wallpaper-ctrl');
    if (ctrl) {
      ctrl.setAttribute('aria-expanded', 'false');
    }
    const prev = wpPrevFocusEl;
    wpPrevFocusEl = null;
    if (restoreFocus) {
      const target = (prev && prev.isConnected && typeof prev.focus === 'function') ? prev : ctrl;
      if (target && typeof target.focus === 'function') {
        try { target.focus(); } catch (_) {}
      }
    }
  }

  function installWallpaperMenuDismissListeners() {
    if (!window.__antigravity_menu_outside_click) {
      window.__antigravity_menu_outside_click = (e) => {
        const t = e && e.target;
        const menu = document.getElementById('antigravity-wallpaper-menu');
        if (menu && menu.style && menu.style.display !== 'none') {
          const ctrl = document.getElementById('antigravity-wallpaper-ctrl');
          const insideMenu = Boolean(t && menu.contains && menu.contains(t));
          const insideCtrl = Boolean(t && ctrl && ctrl.contains && ctrl.contains(t));
          if (!t || (!insideMenu && !insideCtrl)) {
            closeWallpaperMenu(false);
          }
        }
        const pop = document.getElementById('antigravity-token-popover');
        if (pop && pop.style && pop.style.display !== 'none') {
          const pill = document.getElementById('antigravity-token-pill');
          if (!t || ((!pop.contains || !pop.contains(t)) && (!pill || !pill.contains || !pill.contains(t)))) {
            closeTokenPopover(false);
          }
        }
      };
      document.addEventListener('mousedown', window.__antigravity_menu_outside_click, true);
    }
    if (!window.__antigravity_menu_keydown) {
      window.__antigravity_menu_keydown = (e) => {
        if (e && e.key === 'Escape') {
          const active = document.activeElement;
          const menu = document.getElementById('antigravity-wallpaper-menu');
          const pop = document.getElementById('antigravity-token-popover');
          const swarm = document.getElementById('antigravity-swarm-modal');
          const menuOpen = Boolean(menu && menu.style && menu.style.display !== 'none');
          const popOpen = Boolean(pop && pop.style && pop.style.display !== 'none');
          const swarmOpen = Boolean(swarm && swarm.style && swarm.style.display !== 'none');
          if (!menuOpen && !popOpen && !swarmOpen) return;
          if (e.preventDefault) e.preventDefault();
          if (e.stopPropagation) e.stopPropagation();
          const restoreWp = Boolean(menuOpen && active && menu.contains && menu.contains(active));
          const restorePop = Boolean(popOpen && active && pop.contains && pop.contains(active));
          if (menuOpen) closeWallpaperMenu(restoreWp);
          if (popOpen) closeTokenPopover(restorePop);
          if (swarmOpen) closeSwarmModal();
        }
      };
      document.addEventListener('keydown', window.__antigravity_menu_keydown, true);
    }
  }

  function renderWallpaperMenu(menu) {
    if (!menu) return;
    const prevWpFocus = captureFocusDescriptor(menu);
    menu.innerHTML = '';

    const currentFile = wallpaperFiles[wallpaperIndex] || '';
    const inChat = Boolean(getConversationIdFromLocation());
    const activePinFile = getThemePinFile(inChat);
    const isLockedHere = Boolean(activePinFile && wallpaperFiles.includes(activePinFile));

    // Header row: Обои count + Refresh + Auto-rotate toggle
    const hdr = document.createElement('div');
    hdr.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:8px;';
    const title = document.createElement('span');
    title.style.cssText = 'display:inline-flex;align-items:center;gap:5px;font-weight:700;color:var(--agy-text-primary, #f8f0e8);font-size:13px;flex:1;';
    title.innerHTML = `<span>Обои <span class="agy-mono">(${wallpaperFiles.length > 0 ? wallpaperIndex + 1 : 0}/${wallpaperFiles.length})</span></span>${isLockedHere ? agyIcon('pin', 12) : ''}`;
    hdr.appendChild(title);

    const refreshBtn = document.createElement('button');
    refreshBtn.type = 'button';
    refreshBtn.className = 'agy-wp-menu-chip';
    refreshBtn.setAttribute('data-wp-action', 'refresh');
    refreshBtn.style.padding = '3px 7px';
    refreshBtn.innerHTML = agyIcon('refresh', 13);
    refreshBtn.setAttribute('aria-label', 'Обновить список обоев из папки');
    refreshBtn.title = 'Обновить список обоев из папки';
    refreshBtn.onclick = async (e) => {
      e.stopPropagation();
      clearWallpaperThumbCache();
      await refreshWallpaperList(true);
      updateWallpaperCtrlLabel();
      renderWallpaperMenu(menu);
    };
    hdr.appendChild(refreshBtn);

    const autoBtn = document.createElement('button');
    autoBtn.type = 'button';
    const autoVisualOn = !isLockedHere && Boolean(fxPrefs.autoRotate);
    autoBtn.className = `agy-wp-menu-pill ${autoVisualOn ? 'is-on' : 'is-off'}`;
    autoBtn.setAttribute('data-wp-action', 'auto');
    autoBtn.style.cursor = 'pointer';
    autoBtn.setAttribute('aria-pressed', autoVisualOn ? 'true' : 'false');
    if (isLockedHere) {
      autoBtn.setAttribute('aria-disabled', 'true');
      autoBtn.title = `Автопереключение приостановлено, пока сцена закреплена для «${inChat ? 'Чат' : 'Home'}»`;
      autoBtn.innerHTML = `${agyIcon('pin', 11)}<span>Авто: ЗАКР.</span>`;
    } else {
      autoBtn.title = fxPrefs.autoRotate ? 'Автопереключение каждые 45с (нажмите, чтобы поставить на паузу)' : 'Включить автопереключение каждые 45с';
      autoBtn.innerHTML = `${agyIcon(fxPrefs.autoRotate ? 'play' : 'pause', 11)}<span>${fxPrefs.autoRotate ? 'Авто: ВКЛ' : 'Авто: ПАУЗА'}</span>`;
    }
    autoBtn.onclick = (e) => {
      e.stopPropagation();
      const liveInChat = Boolean(getConversationIdFromLocation());
      if (isWallpaperLockedHere(liveInChat)) {
        triggerWallpaperLockHint(liveInChat);
        renderWallpaperMenu(menu);
        return;
      }
      fxPrefs.autoRotate = !fxPrefs.autoRotate;
      if (fxPrefs.autoRotate) wallpaperLastSwitchMs = Date.now();
      saveFxPrefs();
      updateWallpaperCtrlLabel();
    };
    hdr.appendChild(autoBtn);
    menu.appendChild(hdr);

    // 2-Tab switcher: Сцены | Вид и FX
    const tabsRow = document.createElement('div');
    tabsRow.className = 'agy-wp-tabs';
    tabsRow.setAttribute('role', 'tablist');
    tabsRow.setAttribute('aria-label', 'Разделы настроек фона');

    const tabDefs = [
      { id: 'scenes', label: 'Сцены' },
      { id: 'fx', label: 'Вид и FX' }
    ];
    for (const td of tabDefs) {
      const tb = document.createElement('button');
      tb.type = 'button';
      tb.setAttribute('role', 'tab');
      tb.setAttribute('data-wp-tab', td.id);
      const active = wpMenuActiveTab === td.id;
      tb.setAttribute('aria-selected', active ? 'true' : 'false');
      tb.className = `agy-wp-menu-chip${active ? ' is-active' : ''}`;
      tb.style.flex = '1';
      tb.textContent = td.label;
      tb.onclick = (e) => {
        e.stopPropagation();
        if (wpMenuActiveTab !== td.id) {
          wpMenuActiveTab = td.id;
          renderWallpaperMenu(menu);
        }
      };
      tabsRow.appendChild(tb);
    }
    wireTablistArrowKeys(tabsRow);
    menu.appendChild(tabsRow);

    if (wpMenuActiveTab === 'scenes') {
      // Wallpaper thumbnail grid + Pin for Home / Chat
      if (wallpaperFiles.length > 0) {
        const grid = document.createElement('div');
        grid.className = 'agy-wp-thumb-grid';
        const pendingThumbs = [];

        for (let i = 0; i < wallpaperFiles.length; i++) {
          const fname = wallpaperFiles[i];
          const isVid = /\.(mp4|webm)$/i.test(fname);
          const isHomePin = getThemePinFile(false) === fname;
          const isChatPin = getThemePinFile(true) === fname;
          const tileLocked = isLockedHere && fname !== activePinFile;

          const tile = document.createElement('button');
          tile.type = 'button';
          tile.className = `agy-wp-thumb-btn${i === wallpaperIndex ? ' is-active' : ''}${tileLocked ? ' is-locked' : ''}`;
          tile.setAttribute('data-wp-file', fname);

          const fb = document.createElement('span');
          fb.className = 'agy-wp-thumb-fallback';
          fb.innerHTML = isVid ? `<span>${i + 1}</span>${agyIcon('play', 10)}` : `${i + 1}`;
          tile.appendChild(fb);

          const cachedThumb = wallpaperThumbCache.get(fname);
          if (cachedThumb && cachedThumb.url) {
            applyThumbToCard(tile, cachedThumb, fname);
          } else {
            pendingThumbs.push({ fname, tile });
          }

          const idxBadge = document.createElement('span');
          idxBadge.className = 'agy-wp-thumb-idx';
          idxBadge.innerHTML = isVid ? `<span>${i + 1}</span>${agyIcon('play', 9)}` : `${i + 1}`;
          tile.appendChild(idxBadge);

          if (isHomePin || isChatPin) {
            const pinBadge = document.createElement('span');
            pinBadge.className = 'agy-wp-thumb-pins';
            pinBadge.textContent = (isHomePin && isChatPin) ? 'H·C' : (isHomePin ? 'Home' : 'Чат');
            tile.appendChild(pinBadge);
          }

          const sceneLabel = formatWallpaperSceneName(fname);
          tile.title = `${i + 1}. ${sceneLabel} (${fname})`
            + (isHomePin ? ' [Закреплено: Home]' : '')
            + (isChatPin ? ' [Закреплено: Чат]' : '')
            + (tileLocked ? ` — Заблокировано: нажмите «${inChat ? 'Чат' : 'Home'}» ниже, чтобы открепить` : '');
          tile.setAttribute('aria-label', tile.title);

          tile.onclick = async (e) => {
            e.stopPropagation();
            const liveInChat = Boolean(getConversationIdFromLocation());
            const livePinFile = getThemePinFile(liveInChat);
            if (isWallpaperLockedHere(liveInChat)) {
              if (fname !== livePinFile || wallpaperIndex !== i) {
                triggerWallpaperLockHint(liveInChat);
                renderWallpaperMenu(menu);
              }
              return;
            }
            await showWallpaperAt(i);
            renderWallpaperMenu(menu);
          };
          grid.appendChild(tile);
        }
        menu.appendChild(grid);

        if (pendingThumbs.length > 0) {
          let cursor = 0;
          const concurrency = Math.min(3, pendingThumbs.length);
          for (let w = 0; w < concurrency; w++) {
            (async () => {
              while (cursor < pendingThumbs.length) {
                const item = pendingThumbs[cursor++];
                if (!item || !item.tile || item.tile.isConnected === false) continue;
                const entry = await ensureWallpaperThumb(item.fname);
                if (entry && entry.url && item.tile.isConnected !== false) {
                  applyThumbToCard(item.tile, entry, item.fname);
                }
              }
            })();
          }
        }

        // Pin controls for current wallpaper
        const pinRow = document.createElement('div');
        pinRow.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:6px;';
        const pinLbl = document.createElement('span');
        pinLbl.style.cssText = 'font-size:12px;color:var(--agy-text-muted, rgba(248,224,192,0.82));';
        pinLbl.textContent = 'Закрепить текущие:';
        pinRow.appendChild(pinLbl);

        const pinBtns = document.createElement('div');
        pinBtns.style.cssText = 'display:flex;gap:5px;';

        const curHomePin = getThemePinFile(false);
        const homePinIdx = curHomePin ? wallpaperFiles.indexOf(curHomePin) : -1;
        const homePinActive = homePinIdx >= 0;
        const pinHomeBtn = document.createElement('button');
        pinHomeBtn.type = 'button';
        pinHomeBtn.className = `agy-wp-menu-chip${homePinActive ? ' is-active' : ''}${wpLockHintMsg && !inChat && homePinActive ? ' is-lock-pulse' : ''}`;
        pinHomeBtn.setAttribute('data-pin-scope', 'home');
        pinHomeBtn.setAttribute('aria-pressed', homePinActive ? 'true' : 'false');
        pinHomeBtn.innerHTML = homePinActive ? `<span>Home #${homePinIdx + 1}</span>${agyIcon('pin', 12)}` : 'Home';
        pinHomeBtn.title = homePinActive
          ? `На главном экране: #${homePinIdx + 1} (${curHomePin}) — нажмите, чтобы открепить`
          : 'Закрепить текущие обои для главного экрана';
        pinHomeBtn.onclick = (e) => {
          e.stopPropagation();
          const liveFile = wallpaperFiles[wallpaperIndex] || '';
          setThemePinFile(false, homePinActive ? '' : liveFile);
          if (wpLockHintTimer) {
            clearTimeout(wpLockHintTimer);
            wpLockHintTimer = 0;
          }
          wpLockHintMsg = '';
          saveFxPrefs();
          updateWallpaperCtrlLabel(liveFile);
        };

        const curChatPin = getThemePinFile(true);
        const chatPinIdx = curChatPin ? wallpaperFiles.indexOf(curChatPin) : -1;
        const chatPinActive = chatPinIdx >= 0;
        const pinChatBtn = document.createElement('button');
        pinChatBtn.type = 'button';
        pinChatBtn.className = `agy-wp-menu-chip${chatPinActive ? ' is-active' : ''}${wpLockHintMsg && inChat && chatPinActive ? ' is-lock-pulse' : ''}`;
        pinChatBtn.setAttribute('data-pin-scope', 'chat');
        pinChatBtn.setAttribute('aria-pressed', chatPinActive ? 'true' : 'false');
        pinChatBtn.innerHTML = chatPinActive ? `<span>Чат #${chatPinIdx + 1}</span>${agyIcon('pin', 12)}` : 'Чат';
        pinChatBtn.title = chatPinActive
          ? `В чатах: #${chatPinIdx + 1} (${curChatPin}) — нажмите, чтобы открепить`
          : 'Закрепить текущие обои для экранов чата';
        pinChatBtn.onclick = (e) => {
          e.stopPropagation();
          const liveFile = wallpaperFiles[wallpaperIndex] || '';
          setThemePinFile(true, chatPinActive ? '' : liveFile);
          if (wpLockHintTimer) {
            clearTimeout(wpLockHintTimer);
            wpLockHintTimer = 0;
          }
          wpLockHintMsg = '';
          saveFxPrefs();
          updateWallpaperCtrlLabel(liveFile);
        };

        pinBtns.appendChild(pinHomeBtn);
        pinBtns.appendChild(pinChatBtn);
        pinRow.appendChild(pinBtns);
        menu.appendChild(pinRow);

        if (wpLockHintMsg) {
          const lockNote = document.createElement('div');
          lockNote.className = 'agy-wp-lock-note';
          lockNote.style.marginTop = '4px';
          lockNote.textContent = wpLockHintMsg;
          menu.appendChild(lockNote);
        }
      }
      if (prevWpFocus) restoreFocusDescriptor(menu, prevWpFocus);
      return;
    }

    // Tab 2: Вид и FX
    // Home greeting position & visibility
    const greetRow = document.createElement('div');
    greetRow.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:10px;padding-bottom:9px;border-bottom:1px solid var(--agy-border-hairline, rgba(255,255,255,0.09));';
    const greetLbl = document.createElement('span');
    greetLbl.style.cssText = 'font-size:12px;color:var(--agy-text-muted, rgba(248,224,192,0.82));';
    greetLbl.textContent = 'Приветствие:';
    greetRow.appendChild(greetLbl);

    const greetBtns = document.createElement('div');
    greetBtns.style.cssText = 'display:flex;gap:4px;';
    const curGreetMode = normalizeGreetingMode(fxPrefs.greetingMode);
    const greetOpts = [
      { id: 'top', label: 'Выше' },
      { id: 'center', label: 'Центр' },
      { id: 'bottom', label: 'Ниже' },
      { id: 'hidden', label: 'Скрыть' }
    ];
    for (const opt of greetOpts) {
      const gBtn = document.createElement('button');
      gBtn.type = 'button';
      gBtn.className = `agy-wp-menu-chip${curGreetMode === opt.id ? ' is-active' : ''}`;
      gBtn.setAttribute('data-greeting-mode', opt.id);
      gBtn.setAttribute('aria-pressed', curGreetMode === opt.id ? 'true' : 'false');
      gBtn.textContent = opt.label;
      gBtn.onclick = (e) => {
        e.stopPropagation();
        fxPrefs.greetingMode = opt.id;
        saveFxPrefs();
        if (milkGreetingEl) applyGreetingModeClass(milkGreetingEl);
        renderWallpaperMenu(menu);
      };
      greetBtns.appendChild(gBtn);
    }
    greetRow.appendChild(greetBtns);
    menu.appendChild(greetRow);

    // Scrim opacity slider (0..100%)
    const isLgMenu = isLiquidGlassTheme();
    const scrimPrefKey = isLgMenu ? 'lgScrimOpacity' : 'scrimOpacity';
    const scrimVal = typeof fxPrefs[scrimPrefKey] === 'number' && !Number.isNaN(fxPrefs[scrimPrefKey])
      ? Math.max(0, Math.min(100, Math.round(fxPrefs[scrimPrefKey])))
      : (isLgMenu ? 10 : 100);
    const sliderWrap = document.createElement('div');
    sliderWrap.style.cssText = 'margin-bottom:10px;padding-bottom:10px;border-bottom:1px solid var(--agy-border-hairline, rgba(255,255,255,0.09));';
    const sliderHdr = document.createElement('div');
    sliderHdr.style.cssText = 'display:flex;align-items:center;justify-content:space-between;margin-bottom:5px;font-size:12px;color:var(--agy-text-secondary, rgba(248,240,232,0.88));';
    const sliderLbl = document.createElement('label');
    sliderLbl.setAttribute('for', 'agy-wp-scrim-slider');
    sliderLbl.textContent = 'Затемнение фона';
    const sliderNum = document.createElement('span');
    sliderNum.className = 'agy-mono';
    sliderNum.style.cssText = 'font-weight:700;color:var(--agy-text-primary, #f8f0e8);';
    sliderNum.textContent = `${scrimVal}%`;
    sliderHdr.appendChild(sliderLbl);
    sliderHdr.appendChild(sliderNum);

    const slider = document.createElement('input');
    slider.id = 'agy-wp-scrim-slider';
    slider.type = 'range';
    slider.min = '0';
    slider.max = '100';
    slider.step = '5';
    slider.value = String(scrimVal);
    slider.className = 'agy-wp-slider';
    slider.style.setProperty('--agy-slider-pct', `${scrimVal}%`);
    slider.setAttribute('aria-label', 'Затемнение фона');
    slider.oninput = (e) => {
      e.stopPropagation();
      const v = Number(slider.value);
      fxPrefs[scrimPrefKey] = v;
      sliderNum.textContent = `${v}%`;
      slider.style.setProperty('--agy-slider-pct', `${v}%`);
      applyScrimStyle(Boolean(getConversationIdFromLocation()));
    };
    slider.onchange = (e) => {
      e.stopPropagation();
      saveFxPrefs();
    };
    sliderWrap.appendChild(sliderHdr);
    sliderWrap.appendChild(slider);
    menu.appendChild(sliderWrap);

    if (isLgMenu) {
      const addLgQuickSlider = (id, label, key, min, max, step, unit, defVal) => {
        const curV = (typeof fxPrefs[key] === 'number' && !Number.isNaN(fxPrefs[key])) ? fxPrefs[key] : defVal;
        const pct = max > min ? Math.max(0, Math.min(100, ((curV - min) / (max - min)) * 100)) : 0;
        const wEl = document.createElement('div');
        wEl.style.cssText = 'margin-bottom:10px;padding-bottom:10px;border-bottom:1px solid var(--agy-border-hairline, rgba(255,255,255,0.09));';
        const hEl = document.createElement('div');
        hEl.style.cssText = 'display:flex;align-items:center;justify-content:space-between;margin-bottom:5px;font-size:12px;color:var(--agy-text-secondary);';
        const lEl = document.createElement('label');
        lEl.setAttribute('for', id);
        lEl.textContent = label;
        const nEl = document.createElement('span');
        nEl.className = 'agy-mono';
        nEl.style.cssText = 'font-weight:700;color:var(--agy-text-primary);';
        nEl.textContent = `${curV}${unit}`;
        hEl.appendChild(lEl);
        hEl.appendChild(nEl);
        const inp = document.createElement('input');
        inp.id = id;
        inp.type = 'range';
        inp.min = String(min);
        inp.max = String(max);
        inp.step = String(step);
        inp.value = String(curV);
        inp.className = 'agy-wp-slider';
        inp.style.setProperty('--agy-slider-pct', `${pct.toFixed(1)}%`);
        inp.oninput = (e) => {
          e.stopPropagation();
          const v = Number(inp.value);
          fxPrefs[key] = v;
          nEl.textContent = `${v}${unit}`;
          const p = max > min ? ((v - min) / (max - min)) * 100 : 0;
          inp.style.setProperty('--agy-slider-pct', `${p.toFixed(1)}%`);
          applyLgGlassVars();
        };
        inp.onchange = (e) => { e.stopPropagation(); saveFxPrefs(); };
        wEl.appendChild(hEl);
        wEl.appendChild(inp);
        menu.appendChild(wEl);
      };
      addLgQuickSlider('agy-wp-lg-alpha', 'Прозрачность стекла', 'lgGlassAlpha', 0, 100, 2, '%', 16);
      addLgQuickSlider('agy-wp-lg-blur', 'Размытие стекла (Blur)', 'lgGlassBlur', 0, 36, 2, 'px', 14);
    }

    // Effect toggles
    const toggleDefs = isLgMenu
      ? [
          { key: 'lgParticles', label: 'Живые частицы (снег / пузыри / дождь)' },
          { key: 'lgSnowdrift', label: 'Сугроб на панели ввода (зима)' },
          { key: 'parallax', label: 'Живая камера + параллакс' }
        ]
      : [
          { key: 'particles', label: 'Частицы' },
          { key: 'crt', label: 'CRT и глитч (Home)' },
          { key: 'parallax', label: 'Живая камера + параллакс' },
          { key: 'spotlight', label: 'Тёплый спотлайт' },
          { key: 'vhsSwitch', label: 'VHS-переключение' }
        ];
    for (const item of toggleDefs) {
      const row = document.createElement('button');
      row.type = 'button';
      row.className = 'agy-wp-menu-toggle';
      row.setAttribute('data-fx-key', item.key);
      const isOn = Boolean(fxPrefs[item.key]);
      row.setAttribute('aria-pressed', isOn ? 'true' : 'false');
      const lbl = document.createElement('span');
      lbl.textContent = item.label;
      const pill = document.createElement('span');
      pill.className = `agy-wp-menu-pill ${isOn ? 'is-on' : 'is-off'}`;
      pill.textContent = isOn ? 'ON' : 'OFF';
      row.appendChild(lbl);
      row.appendChild(pill);
      row.onclick = (e) => {
        e.stopPropagation();
        const liveInChat = Boolean(getConversationIdFromLocation());
        fxPrefs[item.key] = !fxPrefs[item.key];
        saveFxPrefs();
        renderWallpaperMenu(menu);
        const layer = document.getElementById('antigravity-wallpaper-layer');
        syncHomeAtmosphereFx(!isAppInactive(), !liveInChat && !isAppInactive(), layer);
        if (isLgMenu) {
          const curBox = findInputBox();
          if (curBox) {
            const surf = curBox.querySelector && curBox.querySelector('.agy-milk-input-surface');
            syncLgComposerSnowdrift(surf || curBox);
          }
        }
      };
      menu.appendChild(row);
    }

    // Open wallpapers folder button
    if (window.antigravityTokenBridge && typeof window.antigravityTokenBridge.openWallpapersDir === 'function') {
      const footer = document.createElement('div');
      footer.style.cssText = 'margin-top:8px;padding-top:8px;border-top:1px solid var(--agy-border-hairline, rgba(255,255,255,0.09));display:flex;';
      const openDirBtn = document.createElement('button');
      openDirBtn.type = 'button';
      openDirBtn.className = 'agy-wp-menu-chip';
      openDirBtn.setAttribute('data-wp-action', 'open-dir');
      openDirBtn.style.cssText = 'width:100%;padding:5px 8px;display:flex;align-items:center;justify-content:center;gap:6px;';
      openDirBtn.innerHTML = `${agyIcon('folder', 13)}<span>Открыть папку обоев</span>`;
      openDirBtn.onclick = (e) => {
        e.stopPropagation();
        window.antigravityTokenBridge.openWallpapersDir().catch(() => {});
      };
      footer.appendChild(openDirBtn);
      menu.appendChild(footer);
    }
    if (prevWpFocus) restoreFocusDescriptor(menu, prevWpFocus);
  }

  function openWallpaperMenu(stage, pinned) {
    if (!stage) return;
    installWallpaperMenuDismissListeners();
    let menu = document.getElementById('antigravity-wallpaper-menu');
    const wasHidden = !menu || !menu.style || menu.style.display === 'none';
    if (wasHidden) {
      wpPrevFocusEl = document.activeElement || null;
    }
    if (!menu) {
      menu = document.createElement('div');
      menu.id = 'antigravity-wallpaper-menu';
      menu.setAttribute('role', 'dialog');
      menu.setAttribute('aria-label', 'Настройки сцен и эффектов');
      menu.onclick = (e) => { if (e && e.stopPropagation) e.stopPropagation(); };
    }
    if (menu.parentElement !== stage) {
      stage.appendChild(menu);
    }
    renderWallpaperMenu(menu);
    menu.style.display = 'block';
    const ctrl = document.getElementById('antigravity-wallpaper-ctrl');
    if (ctrl) ctrl.setAttribute('aria-expanded', 'true');
    if (wasHidden) {
      const wpFocusTarget = menu.querySelector && (menu.querySelector('[role="tab"][aria-selected="true"]') || menu.querySelector('button'));
      if (wpFocusTarget && typeof wpFocusTarget.focus === 'function') {
        try { wpFocusTarget.focus({ preventScroll: true }); } catch (_) { try { wpFocusTarget.focus(); } catch (__) {} }
      }
    }
  }

  // Instant navigation listeners for SPA URL changes & New Conversation clicks
  function handlePossibleNavigation() {
    lastOverviewTreeWalkMs = 0;
    const id = getConversationIdFromLocation();
    if (!id) {
      currentActiveConvId = null;
      lastStatsData = { ...DEFAULT_ZERO_STATS };
    } else if (typeof window.__antigravity_stop_home_crt === 'function') {
      window.__antigravity_stop_home_crt();
    }
    setTimeout(() => {
      ensureTokenBar();
      ensureHomeWallpaper();
    }, 0);
    setTimeout(() => {
      ensureTokenBar();
      ensureHomeWallpaper();
    }, 80);
    setTimeout(() => {
      ensureHomeWallpaper();
    }, 260);
  }

  if (!window.__antigravity_orig_pushState) {
    window.__antigravity_orig_pushState = window.history.pushState;
  }
  if (!window.__antigravity_orig_replaceState) {
    window.__antigravity_orig_replaceState = window.history.replaceState;
  }

  const origPush = window.__antigravity_orig_pushState;
  window.history.pushState = function (...args) {
    origPush.apply(this, args);
    handlePossibleNavigation();
  };

  const origReplace = window.__antigravity_orig_replaceState;
  window.history.replaceState = function (...args) {
    origReplace.apply(this, args);
    handlePossibleNavigation();
  };

  window.__antigravity_nav_handler = handlePossibleNavigation;
  window.addEventListener('popstate', handlePossibleNavigation);
  window.addEventListener('hashchange', handlePossibleNavigation);

  window.__antigravity_nav_click_handler = (e) => {
    const target = e && e.target;
    const link = target && target.closest && target.closest('a[href="/"], a[href^="/?"], button[aria-label*="New Conversation"]');
    if (link) {
      currentActiveConvId = null;
      lastStatsData = { ...DEFAULT_ZERO_STATS };
      setTimeout(() => {
        ensureTokenBar();
        ensureHomeWallpaper();
      }, 10);
    }
    if (!target || !target.closest || !target.closest('#antigravity-wallpaper-layer, #antigravity-wallpaper-menu, #antigravity-corner-dock, #antigravity-token-stats-bar, #antigravity-swarm-modal, #antigravity-music-island, #antigravity-music-popover, #antigravity-music-lyrics-modal, #antigravity-music-hub-modal, #antigravity-music-auth-modal, #antigravity-music-sidebar-btn, #antigravity-styles-sidebar-btn, #antigravity-styles-modal')) {
      const syncOv = () => {
        const curBox = findInputBox();
        ensureOverviewPanelTheme(curBox ? findMainStage(curBox) : null, curBox);
      };
      setTimeout(syncOv, 50);
      setTimeout(syncOv, 220);
    }
  };
  document.addEventListener('click', window.__antigravity_nav_click_handler, true);

  // ============================================================================
  // YouTube Music Integration — Dynamic Island, Synced Lyrics & Playlists Hub
  // Styled natively in Antigravity Milk UI (Obsidian-Crimson)
  // ============================================================================
  const YTM_HOME_URL = 'https://music.youtube.com/';
  const YTM_PLAYLISTS_URL = 'https://music.youtube.com/library/playlists';
  const YTM_LIKED_URL = 'https://music.youtube.com/playlist?list=LM';
  const YTM_EXPLORE_URL = 'https://music.youtube.com/explore';

  const YTM_MILK_THEME_CSS = `
    :root, html, body, ytmusic-app, ytmusic-app-layout {
      --ytmusic-color-black1: #090910 !important;
      --ytmusic-color-black4: #0b0c14 !important;
      --ytmusic-color-blackpure: #090910 !important;
      --ytmusic-color-grey1: #141522 !important;
      --ytmusic-color-grey2: #241e2e !important;
      --ytmusic-color-white1: #f8f0e8 !important;
      --ytmusic-color-white1-alpha70: rgba(248, 224, 192, 0.78) !important;
      --ytmusic-color-white1-alpha50: rgba(248, 224, 192, 0.54) !important;
      --ytmusic-color-red: #ff4452 !important;
      --ytmusic-nav-bar-background: rgba(11, 10, 17, 0.96) !important;
      --ytmusic-player-bar-background: rgba(11, 10, 17, 0.97) !important;
      --ytmusic-guide-background: rgba(10, 10, 16, 0.96) !important;
      background-color: #090910 !important;
      color: #f8f0e8 !important;
    }
    ytmusic-nav-bar {
      background: linear-gradient(90deg, rgba(198, 52, 60, 0.14) 0%, rgba(11, 10, 17, 0.96) 45%, rgba(9, 9, 15, 0.98) 100%) !important;
      border-bottom: 1px solid rgba(198, 52, 60, 0.34) !important;
    }
    #guide-wrapper.ytmusic-app, ytmusic-guide-renderer {
      background: linear-gradient(180deg, rgba(198, 52, 60, 0.10) 0%, rgba(10, 10, 16, 0.96) 28%, rgba(8, 8, 13, 0.98) 100%) !important;
      border-right: 1px solid rgba(198, 52, 60, 0.28) !important;
    }
    ytmusic-player-bar {
      background: linear-gradient(180deg, rgba(15, 13, 22, 0.96) 0%, rgba(9, 9, 15, 0.99) 100%) !important;
      border-top: 1px solid rgba(198, 52, 60, 0.42) !important;
    }
    #progress-bar.ytmusic-player-bar {
      --paper-slider-active-color: #ff4452 !important;
      --paper-slider-knob-color: #f8e0c0 !important;
      --paper-slider-container-color: rgba(248, 224, 192, 0.16) !important;
    }
    ytmusic-guide-entry-renderer[active] tp-yt-paper-item.ytmusic-guide-entry-renderer {
      background: rgba(198, 52, 60, 0.22) !important;
      border: 1px solid rgba(255, 68, 82, 0.42) !important;
      border-radius: 6px !important;
    }
    ytmusic-chip-cloud-chip-renderer[is-selected] a.ytmusic-chip-cloud-chip-renderer {
      background: rgba(198, 52, 60, 0.86) !important;
      color: #f8f0e8 !important;
    }
    ytmusic-mealbar-promo-renderer,
    ytmusic-upsell-dialog-renderer {
      display: none !important;
    }
    * {
      scrollbar-width: thin !important;
      scrollbar-color: rgba(198, 52, 60, 0.42) transparent !important;
    }
    ::-webkit-scrollbar { width: 6px !important; height: 6px !important; }
    ::-webkit-scrollbar-track { background: transparent !important; }
    ::-webkit-scrollbar-thumb { background: rgba(198, 52, 60, 0.42) !important; border-radius: 999px !important; }
    ::-webkit-scrollbar-thumb:hover { background: rgba(255, 68, 82, 0.72) !important; }
  `;

  const YTM_LIQUID_GLASS_CSS = `
    :root, html, body, ytmusic-app, ytmusic-app-layout {
      --ytmusic-color-black1: #0b111c !important;
      --ytmusic-color-black4: #0e1624 !important;
      --ytmusic-color-blackpure: #0b111c !important;
      --ytmusic-color-grey1: #142033 !important;
      --ytmusic-color-grey2: #1f304a !important;
      --ytmusic-color-white1: #f4f8fc !important;
      --ytmusic-color-white1-alpha70: rgba(226, 238, 250, 0.78) !important;
      --ytmusic-color-white1-alpha50: rgba(214, 230, 246, 0.54) !important;
      --ytmusic-color-red: #7dd3fc !important;
      --ytmusic-nav-bar-background: rgba(11, 17, 28, 0.92) !important;
      --ytmusic-player-bar-background: rgba(11, 17, 28, 0.94) !important;
      --ytmusic-guide-background: rgba(10, 16, 26, 0.94) !important;
      background-color: #0b111c !important;
      color: #f4f8fc !important;
    }
    ytmusic-nav-bar {
      background: linear-gradient(90deg, rgba(56, 189, 248, 0.10) 0%, rgba(11, 17, 28, 0.94) 48%, rgba(10, 15, 24, 0.96) 100%) !important;
      border-bottom: 1px solid rgba(255, 255, 255, 0.12) !important;
    }
    #guide-wrapper.ytmusic-app, ytmusic-guide-renderer {
      background: linear-gradient(180deg, rgba(56, 189, 248, 0.08) 0%, rgba(10, 16, 26, 0.94) 30%, rgba(9, 14, 22, 0.98) 100%) !important;
      border-right: 1px solid rgba(255, 255, 255, 0.10) !important;
    }
    ytmusic-player-bar {
      background: linear-gradient(180deg, rgba(14, 22, 36, 0.94) 0%, rgba(10, 15, 24, 0.98) 100%) !important;
      border-top: 1px solid rgba(255, 255, 255, 0.14) !important;
    }
    #progress-bar.ytmusic-player-bar {
      --paper-slider-active-color: #7dd3fc !important;
      --paper-slider-knob-color: #ffffff !important;
      --paper-slider-container-color: rgba(255, 255, 255, 0.18) !important;
    }
    ytmusic-guide-entry-renderer[active] tp-yt-paper-item.ytmusic-guide-entry-renderer {
      background: rgba(125, 211, 252, 0.16) !important;
      border: 1px solid rgba(125, 211, 252, 0.36) !important;
      border-radius: 10px !important;
    }
    ytmusic-chip-cloud-chip-renderer[is-selected] a.ytmusic-chip-cloud-chip-renderer {
      background: rgba(125, 211, 252, 0.90) !important;
      color: #0b111c !important;
      border-radius: 999px !important;
    }
    ytmusic-mealbar-promo-renderer,
    ytmusic-upsell-dialog-renderer {
      display: none !important;
    }
    * {
      scrollbar-width: thin !important;
      scrollbar-color: rgba(255, 255, 255, 0.24) transparent !important;
    }
    ::-webkit-scrollbar { width: 6px !important; height: 6px !important; }
    ::-webkit-scrollbar-track { background: transparent !important; }
    ::-webkit-scrollbar-thumb { background: rgba(255, 255, 255, 0.24) !important; border-radius: 999px !important; }
    ::-webkit-scrollbar-thumb:hover { background: rgba(125, 211, 252, 0.56) !important; }
  `;

  let ytmInsertedCssKey = '';

  function getActiveYtmThemeCss() {
    return isLiquidGlassTheme() ? YTM_LIQUID_GLASS_CSS : YTM_MILK_THEME_CSS;
  }

  async function applyThemeToYtmWebview() {
    if (!musicWebviewEl || !musicWebviewReady) return;
    try {
      if (ytmInsertedCssKey && typeof musicWebviewEl.removeInsertedCSS === 'function') {
        await musicWebviewEl.removeInsertedCSS(ytmInsertedCssKey).catch(() => {});
        ytmInsertedCssKey = '';
      }
      if (typeof musicWebviewEl.insertCSS === 'function') {
        const key = await musicWebviewEl.insertCSS(getActiveYtmThemeCss()).catch(() => '');
        if (typeof key === 'string') ytmInsertedCssKey = key;
      }
    } catch (_) {}
  }

  const YTM_GUEST_BRIDGE_JS = `(function() {
    if (window.__agyYtmApi && window.__agyYtmApi.ver === 2) return true;
    function upgradeArt(url) {
      if (!url || typeof url !== 'string') return '';
      if (url.includes('googleusercontent.com')) {
        return url.replace(/=w\\d+-h\\d+[^\\s"']*/i, '=w544-h544-l90-rj');
      }
      return url;
    }
    function pickMetaArtwork(ms) {
      try {
        const list = ms && ms.metadata && Array.isArray(ms.metadata.artwork) ? ms.metadata.artwork : [];
        if (!list.length) return '';
        let best = list[list.length - 1];
        let bestPx = 0;
        for (const a of list) {
          if (!a || !a.src) continue;
          const m = String(a.sizes || '').match(/(\\d+)x(\\d+)/);
          const px = m ? (parseInt(m[1], 10) * parseInt(m[2], 10)) : 0;
          if (px >= bestPx) { bestPx = px; best = a; }
        }
        return upgradeArt(best && best.src ? best.src : '');
      } catch (_) { return ''; }
    }
    function getVideo() {
      return document.querySelector('video.html5-main-video') || document.querySelector('video');
    }
    function getPlayer() {
      const mp = document.getElementById('movie_player')
        || document.querySelector('ytmusic-player #movie_player, .html5-video-player');
      return (mp && (typeof mp.getCurrentTime === 'function' || typeof mp.seekTo === 'function')) ? mp : null;
    }
    function parseClockSec(str) {
      if (!str || typeof str !== 'string') return NaN;
      const parts = str.trim().split(':').map((p) => parseInt(p, 10));
      if (parts.length < 2 || parts.length > 3 || parts.some((n) => !isFinite(n) || n < 0)) return NaN;
      if (parts.length === 2) return parts[0] * 60 + parts[1];
      return parts[0] * 3600 + parts[1] * 60 + parts[2];
    }
    function readBarTimes(bar) {
      let cur = NaN;
      let dur = NaN;
      if (!bar) return { cur, dur };
      const pb = bar.querySelector('#progress-bar');
      if (pb) {
        const vNow = Number(pb.getAttribute('aria-valuenow'));
        const vMax = Number(pb.getAttribute('aria-valuemax'));
        if (isFinite(vNow) && vNow >= 0) cur = vNow;
        else if (typeof pb.value === 'number' && isFinite(pb.value) && pb.value >= 0) cur = pb.value;
        if (isFinite(vMax) && vMax > 0) dur = vMax;
        else if (typeof pb.max === 'number' && isFinite(pb.max) && pb.max > 0) dur = pb.max;
      }
      if (!isFinite(cur) || !isFinite(dur) || dur <= 0) {
        const ti = bar.querySelector('.time-info.ytmusic-player-bar, span.time-info');
        if (ti && ti.textContent && ti.textContent.includes('/')) {
          const halves = ti.textContent.split('/');
          const c2 = parseClockSec(halves[0]);
          const d2 = parseClockSec(halves[1]);
          if (!isFinite(cur) && isFinite(c2)) cur = c2;
          if ((!isFinite(dur) || dur <= 0) && isFinite(d2) && d2 > 0) dur = d2;
        }
      }
      return { cur, dur };
    }
    function getState() {
      try {
        const v = getVideo();
        const mp = getPlayer();
        const bar = document.querySelector('ytmusic-player-bar');
        const ms = (typeof navigator !== 'undefined' && navigator.mediaSession) ? navigator.mediaSession : null;
        const msMeta = ms && ms.metadata ? ms.metadata : null;
        const vData = (mp && typeof mp.getVideoData === 'function') ? (mp.getVideoData() || null) : null;
        const videoId = (vData && vData.video_id) ? String(vData.video_id).trim() : '';

        let barTitle = '';
        let barArtist = '';
        let barAlbum = '';
        let barArtwork = '';
        if (bar) {
          const tEl = bar.querySelector('.title.ytmusic-player-bar, yt-formatted-string.title');
          if (tEl && tEl.textContent) barTitle = tEl.textContent.trim();
          const bEl = bar.querySelector('.byline.ytmusic-player-bar, yt-formatted-string.byline');
          if (bEl && bEl.textContent) {
            const parts = bEl.textContent.split('•').map((s) => s.trim()).filter(Boolean);
            if (parts[0]) barArtist = parts[0];
            if (parts[1] && !/^\\d{4}$/.test(parts[1]) && !/views|просмотр|play|слуш/i.test(parts[1])) barAlbum = parts[1];
          }
          const img = bar.querySelector('img.image, img#img');
          if (img && img.src) barArtwork = upgradeArt(img.src);
        }

        const msTitle = (msMeta && msMeta.title) ? String(msMeta.title).trim() : '';
        const msArtist = (msMeta && msMeta.artist) ? String(msMeta.artist).trim() : '';
        const msAlbum = (msMeta && msMeta.album) ? String(msMeta.album).trim() : '';
        const msArtwork = pickMetaArtwork(ms);
        const vDataTitle = (vData && vData.title) ? String(vData.title).trim() : '';
        const vDataArtist = (vData && vData.author) ? String(vData.author).replace(/\\s*-\\s*Topic$/i, '').trim() : '';

        // Prioritize live ytmusic-player-bar DOM over navigator.mediaSession (which can lag behind during gapless track transitions)
        const title = barTitle || vDataTitle || msTitle;
        const msMatches = Boolean(msTitle && title && msTitle.toLowerCase() === title.toLowerCase());
        const artist = barArtist || (msMatches ? msArtist : '') || vDataArtist || msArtist;
        const album = barAlbum || (msMatches ? msAlbum : '') || '';
        const artwork = (msMatches && msArtwork) ? msArtwork : (barArtwork || msArtwork);

        // Read per-track currentTime & duration from #movie_player / player-bar first (avoids raw <video> gapless MediaSource offset!)
        const barTimes = readBarTimes(bar);
        let duration = 0;
        if (mp && typeof mp.getDuration === 'function') {
          const mpDur = mp.getDuration();
          if (isFinite(mpDur) && mpDur > 0) duration = mpDur;
        }
        if (duration <= 0 && isFinite(barTimes.dur) && barTimes.dur > 0) {
          duration = barTimes.dur;
        }
        if (duration <= 0 && v && isFinite(v.duration) && v.duration > 0) {
          duration = v.duration;
        }

        let currentTime = 0;
        let gotMpTime = false;
        if (mp && typeof mp.getCurrentTime === 'function') {
          const mpCur = mp.getCurrentTime();
          if (isFinite(mpCur) && mpCur >= 0) {
            currentTime = mpCur;
            gotMpTime = true;
          }
        }
        if (!gotMpTime && isFinite(barTimes.cur) && barTimes.cur >= 0) {
          currentTime = barTimes.cur;
        } else if (!gotMpTime && v && isFinite(v.currentTime) && v.currentTime >= 0) {
          currentTime = v.currentTime;
        }
        if (duration > 0 && currentTime > duration) {
          currentTime = (isFinite(barTimes.cur) && barTimes.cur >= 0 && barTimes.cur <= duration) ? barTimes.cur : duration;
        }

        let paused = true;
        if (mp && typeof mp.getPlayerState === 'function') {
          const ps = mp.getPlayerState();
          // 1 = PLAYING, 3 = BUFFERING (treat as playing if video isn't paused)
          if (ps === 1) paused = false;
          else if (ps === 3) paused = v ? Boolean(v.paused && v.ended) : false;
          else paused = true;
        } else {
          paused = v ? Boolean(v.paused || v.ended) : true;
        }

        const volume = (mp && typeof mp.getVolume === 'function' && isFinite(mp.getVolume()))
          ? Math.round(mp.getVolume())
          : (v ? Math.round((v.volume || 0) * 100) : 100);
        const muted = (mp && typeof mp.isMuted === 'function')
          ? Boolean(mp.isMuted())
          : (v ? Boolean(v.muted) : false);

        let liked = 'INDIFFERENT';
        const likeBtn = bar && bar.querySelector('ytmusic-like-button-renderer #button-shape-like button, ytmusic-like-button-renderer tp-yt-paper-icon-button.like, ytmusic-like-button-renderer .like button');
        if (likeBtn) {
          const ap = likeBtn.getAttribute('aria-pressed');
          if (ap === 'true') liked = 'LIKE';
        }
        const likeHost = bar && bar.querySelector('ytmusic-like-button-renderer');
        if (likeHost && likeHost.getAttribute('like-status')) {
          liked = likeHost.getAttribute('like-status');
        }

        let shuffle = false;
        const shBtn = bar && bar.querySelector('.shuffle button, tp-yt-paper-icon-button.shuffle');
        if (shBtn && (shBtn.getAttribute('aria-pressed') === 'true' || shBtn.classList.contains('active'))) {
          shuffle = true;
        }

        let repeat = 'NONE';
        if (bar && bar.getAttribute('repeat-mode')) {
          repeat = bar.getAttribute('repeat-mode');
        } else {
          const repBtn = bar && bar.querySelector('.repeat button, tp-yt-paper-icon-button.repeat');
          const repLbl = (repBtn && (repBtn.getAttribute('aria-label') || repBtn.getAttribute('title') || '') || '').toLowerCase();
          if (repLbl.includes('one') || repLbl.includes('одну') || repLbl.includes('один')) repeat = 'ONE';
          else if (repLbl.includes('all') || repLbl.includes('все') || repLbl.includes('всё')) repeat = 'ALL';
        }

        const signInLink = document.querySelector('a.sign-in-link, ytmusic-nav-bar a[href*="ServiceLogin"]');
        const avatarImg = document.querySelector('ytmusic-settings-button img#img, ytmusic-nav-bar img#img[src*="googleusercontent"]');
        const signedIn = Boolean(avatarImg && (!signInLink || signInLink.offsetParent === null));
        const avatarUrl = (avatarImg && avatarImg.src) ? avatarImg.src : '';

        let nativeLyrics = '';
        const lyrEl = document.querySelector('ytmusic-description-shelf-renderer .non-expandable.description, ytmusic-description-shelf-renderer yt-formatted-string.description');
        if (lyrEl && lyrEl.offsetParent !== null && lyrEl.textContent) {
          const txt = lyrEl.textContent.trim();
          if (txt.length > 24 && !/lyrics not available|текст недоступен/i.test(txt)) {
            nativeLyrics = txt;
          }
        }

        return {
          videoId,
          title,
          artist,
          album,
          artwork,
          currentTime,
          duration,
          paused,
          volume,
          muted,
          liked,
          shuffle,
          repeat,
          signedIn,
          avatarUrl,
          nativeLyrics,
          url: window.location.href
        };
      } catch (e) {
        return null;
      }
    }
    function act(type, val) {
      try {
        const v = getVideo();
        const mp = getPlayer();
        const bar = document.querySelector('ytmusic-player-bar');
        if (type === 'playPause') {
          const btn = document.querySelector('#play-pause-button, ytmusic-player-bar .play-pause-button');
          if (btn) btn.click();
          else if (mp && typeof mp.getPlayerState === 'function') {
            if (mp.getPlayerState() === 1 && typeof mp.pauseVideo === 'function') mp.pauseVideo();
            else if (typeof mp.playVideo === 'function') mp.playVideo();
          } else if (v) {
            if (v.paused) v.play().catch(() => {}); else v.pause();
          }
          return true;
        }
        if (type === 'next') {
          const btn = bar && bar.querySelector('.next-button, button[aria-label*="Next" i], button[aria-label*="След" i]');
          if (btn) btn.click();
          return true;
        }
        if (type === 'prev') {
          const btn = bar && bar.querySelector('.previous-button, button[aria-label*="Previous" i], button[aria-label*="Пред" i]');
          if (btn) btn.click();
          return true;
        }
        if (type === 'seek') {
          const sec = Number(val);
          if (!isFinite(sec) || sec < 0) return false;
          const barTimes = readBarTimes(bar);
          let trackDur = 0;
          if (mp && typeof mp.getDuration === 'function') {
            const d = mp.getDuration();
            if (isFinite(d) && d > 0) trackDur = d;
          }
          if (trackDur <= 0 && isFinite(barTimes.dur) && barTimes.dur > 0) trackDur = barTimes.dur;
          const target = trackDur > 0 ? Math.max(0, Math.min(sec, Math.max(0, trackDur - 0.25))) : sec;
          // Use #movie_player.seekTo first — handles YTM gapless MediaSource track offsets without jumping back to previous tracks!
          if (mp && typeof mp.seekTo === 'function') {
            mp.seekTo(target, true);
            return true;
          }
          const pb = bar && bar.querySelector('#progress-bar');
          if (pb && 'value' in pb) {
            pb.value = target;
            pb.dispatchEvent(new CustomEvent('value-changed', { detail: { value: target }, bubbles: true, composed: true }));
            pb.dispatchEvent(new Event('change', { bubbles: true }));
            return true;
          }
          if (v) {
            v.currentTime = Math.min(target, isFinite(v.duration) ? v.duration : target);
            return true;
          }
          return false;
        }
        if (type === 'volume') {
          const pct = Math.max(0, Math.min(100, Number(val) || 0));
          if (mp && typeof mp.setVolume === 'function') {
            mp.setVolume(pct);
            if (pct === 0 && typeof mp.mute === 'function') mp.mute();
            else if (pct > 0 && typeof mp.unMute === 'function') mp.unMute();
          } else if (v) {
            v.muted = pct === 0;
            v.volume = pct / 100;
          }
          const slider = document.querySelector('#volume-slider, ytmusic-player-bar tp-yt-paper-slider.volume-slider');
          if (slider && 'value' in slider) {
            slider.value = pct;
            slider.dispatchEvent(new Event('change', { bubbles: true }));
          }
          return true;
        }
        if (type === 'mute') {
          const btn = bar && bar.querySelector('.volume.ytmusic-player-bar, button[aria-label*="Mute" i], button[aria-label*="звук" i]');
          if (btn) btn.click();
          else if (v) v.muted = !v.muted;
          return true;
        }
        if (type === 'like') {
          const btn = bar && bar.querySelector('ytmusic-like-button-renderer #button-shape-like button, ytmusic-like-button-renderer tp-yt-paper-icon-button.like, ytmusic-like-button-renderer .like button');
          if (btn) btn.click();
          return true;
        }
        if (type === 'shuffle') {
          const btn = bar && bar.querySelector('.shuffle button, tp-yt-paper-icon-button.shuffle');
          if (btn) btn.click();
          return true;
        }
        if (type === 'repeat') {
          const btn = bar && bar.querySelector('.repeat button, tp-yt-paper-icon-button.repeat');
          if (btn) btn.click();
          return true;
        }
        if (type === 'focusSearch') {
          const searchBtn = document.querySelector('ytmusic-search-box .search-icon, ytmusic-search-box #placeholder, ytmusic-search-box input');
          if (searchBtn) searchBtn.click();
          setTimeout(() => {
            const inp = document.querySelector('ytmusic-search-box input');
            if (inp) { inp.focus(); inp.select && inp.select(); }
          }, 80);
          return true;
        }
        return false;
      } catch (_) {
        return false;
      }
    }
    window.__agyYtmApi = { ver: 2, getState, act };
    return true;
  })();`;

  let musicWebviewEl = null;
  let musicWebviewReady = false;
  let musicSessionReady = false;
  let musicSessionUa = '';
  let musicSessionSignedIn = false;
  let musicHubOpen = false;
  let musicPopoverOpen = false;
  let musicLyricsOpen = false;
  let musicPollTimer = null;
  let musicSyncRaf = 0;
  let musicSeekDragging = false;
  let musicVolumeDragging = false;
  let musicOutsideClickHandler = null;
  let musicKeydownHandler = null;

  let musicState = {
    videoId: '',
    title: '',
    artist: '',
    album: '',
    artwork: '',
    currentTime: 0,
    duration: 0,
    paused: true,
    volume: 100,
    muted: false,
    liked: 'INDIFFERENT',
    shuffle: false,
    repeat: 'NONE',
    signedIn: false,
    avatarUrl: '',
    nativeLyrics: '',
    url: '',
    polledAtMs: 0
  };

  let musicSeekGuardUntil = 0;
  let musicSeekTargetSec = 0;
  let musicClockBaseSec = 0;
  let musicClockBaseMs = 0;
  let lyricsTrackKey = '';
  let lyricsRequestSeq = 0;
  let lyricsFetchedDuration = 0;
  let lyricsFetchedArtist = '';
  let lyricsRetryCount = 0;
  let lyricsRetryTimer = 0;
  let lyricsLoading = false;
  let lyricsMode = 'none'; // 'none' | 'synced' | 'plain' | 'instrumental'
  let lyricsLines = []; // [{ time: number, text: string }]
  let lyricsPlainLines = []; // string[]
  let lyricsSource = '';
  let lyricsActiveIdx = -1;
  let lyricsOffsetSec = 0;
  let lyricsUserScrolled = false;
  let lyricsAutoScrollGuardUntil = 0;
  let lastIslandDisplayKey = '';
  let lastPopoverTrackSig = '';
  let lastLyricsRenderSig = '';
  let musicAuthBusy = false;

  function musicEsc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatMusicTime(sec) {
    const s = Math.max(0, Math.floor(Number(sec) || 0));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${m}:${r < 10 ? '0' : ''}${r}`;
  }

  function musicSvg(name, size = 14) {
    const base = `width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex-shrink:0;display:inline-block;vertical-align:middle;"`;
    const solidBase = `width="${size}" height="${size}" viewBox="0 0 24 24" fill="currentColor" stroke="none" aria-hidden="true" style="flex-shrink:0;display:inline-block;vertical-align:middle;"`;
    switch (name) {
      case 'note':
        return `<svg ${base}><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>`;
      case 'play':
        return `<svg ${solidBase}><polygon points="6 4 20 12 6 20 6 4"/></svg>`;
      case 'pause':
        return `<svg ${solidBase}><rect x="6" y="4" width="4.5" height="16" rx="1.2"/><rect x="13.5" y="4" width="4.5" height="16" rx="1.2"/></svg>`;
      case 'prev':
        return `<svg ${solidBase}><rect x="4.5" y="5" width="2.4" height="14" rx="0.8"/><polygon points="19.5 19.5 9 12 19.5 4.5 19.5 19.5"/></svg>`;
      case 'next':
        return `<svg ${solidBase}><polygon points="4.5 4.5 15 12 4.5 19.5 4.5 4.5"/><rect x="17.1" y="5" width="2.4" height="14" rx="0.8"/></svg>`;
      case 'shuffle':
        return `<svg ${base}><polyline points="16 3 21 3 21 8"/><line x1="4" y1="20" x2="21" y2="3"/><polyline points="21 16 21 21 16 21"/><line x1="15" y1="15" x2="21" y2="21"/><line x1="4" y1="4" x2="9" y2="9"/></svg>`;
      case 'repeat':
        return `<svg ${base}><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>`;
      case 'heart':
        return `<svg ${base}><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>`;
      case 'heartFilled':
        return `<svg ${base} fill="currentColor"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>`;
      case 'volume':
        return `<svg ${base}><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>`;
      case 'mute':
        return `<svg ${base}><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>`;
      case 'lyrics':
        return `<svg ${base}><path d="M4 6h16"/><path d="M4 12h11"/><path d="M4 18h7"/><circle cx="18" cy="17" r="2.2"/><path d="M20.2 17V10.5l-4 1"/></svg>`;
      case 'playlists':
        return `<svg ${base}><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>`;
      case 'home':
        return `<svg ${base}><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5"/></svg>`;
      case 'search':
        return `<svg ${base}><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>`;
      case 'explore':
        return `<svg ${base}><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>`;
      case 'back':
        return `<svg ${base}><polyline points="15 18 9 12 15 6"/></svg>`;
      case 'forward':
        return `<svg ${base}><polyline points="9 18 15 12 9 6"/></svg>`;
      case 'refresh':
        return `<svg ${base}><path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/><path d="M16 16h5v5"/></svg>`;
      case 'user':
        return `<svg ${base}><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`;
      case 'close':
        return `<svg ${base}><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`;
      case 'chevronDown':
        return `<svg ${base}><polyline points="6 9 12 15 18 9"/></svg>`;
      case 'expand':
        return `<svg ${base}><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>`;
      default:
        return '';
    }
  }

  function parseLrcLyrics(lrcText) {
    if (!lrcText || typeof lrcText !== 'string') return [];
    const lines = lrcText.split(/\r?\n/);
    let globalOffsetSec = 0;
    const parsed = [];
    const tsRe = /\[(\d{1,2}):(\d{2})(?:[.:](\d{1,3}))?\]/g;

    for (const rawLine of lines) {
      const offsetMatch = rawLine.match(/^\[offset:\s*([+-]?\d+)\s*\]$/i);
      if (offsetMatch) {
        globalOffsetSec = parseInt(offsetMatch[1], 10) / 1000;
        continue;
      }
      const timestamps = [];
      let m;
      tsRe.lastIndex = 0;
      while ((m = tsRe.exec(rawLine)) !== null) {
        const min = parseInt(m[1], 10) || 0;
        const sec = parseInt(m[2], 10) || 0;
        let frac = 0;
        if (m[3]) {
          frac = m[3].length === 1 ? parseInt(m[3], 10) / 10
            : (m[3].length === 2 ? parseInt(m[3], 10) / 100 : parseInt(m[3], 10) / 1000);
        }
        timestamps.push(Math.max(0, min * 60 + sec + frac - globalOffsetSec));
      }
      if (!timestamps.length) continue;
      const text = rawLine.replace(tsRe, '').trim();
      for (const t of timestamps) {
        parsed.push({ time: t, text: text || '♪' });
      }
    }
    parsed.sort((a, b) => a.time - b.time);
    return parsed;
  }

  function getInterpolatedMusicTime() {
    if (!musicState.duration && !musicState.currentTime) return 0;
    if (musicState.paused || !musicClockBaseMs) return musicState.currentTime;
    const dt = Math.max(0, (performance.now() - musicClockBaseMs) / 1000);
    const est = musicClockBaseSec + Math.min(dt, 1.5);
    return musicState.duration > 0 ? Math.min(est, musicState.duration) : est;
  }

  function findActiveLyricIndex(timeSec) {
    if (lyricsMode !== 'synced' || !lyricsLines.length) return -1;
    const t = timeSec + lyricsOffsetSec + 0.18; // natural visual lead compensating IPC/audio latency
    let lo = 0;
    let hi = lyricsLines.length - 1;
    let ans = -1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      if (lyricsLines[mid].time <= t) {
        ans = mid;
        lo = mid + 1;
      } else {
        hi = mid - 1;
      }
    }
    return ans;
  }

  function hasMusicBridge() {
    return Boolean(window.antigravityTokenBridge && typeof window.antigravityTokenBridge.musicInitSession === 'function');
  }

  async function initMusicSessionOnce() {
    if (musicSessionReady) return true;
    musicSessionReady = true;
    if (hasMusicBridge()) {
      try {
        const res = await window.antigravityTokenBridge.musicInitSession();
        if (res && res.ok) {
          musicSessionUa = res.userAgent || '';
          musicSessionSignedIn = Boolean(res.signedIn);
          return true;
        }
      } catch (_) {}
    }
    return false;
  }

  function ytmAct(action, payload) {
    if (!musicWebviewEl || !musicWebviewReady) return Promise.resolve(false);
    const code = `window.__agyYtmApi && window.__agyYtmApi.act(${JSON.stringify(action)}, ${JSON.stringify(payload === undefined ? null : payload)})`;
    return musicWebviewEl.executeJavaScript(code).catch(() => false);
  }

  function navigateYtm(urlOrSection) {
    ensureMusicHubMounted(true);
    if (!musicWebviewEl) return;
    if (urlOrSection === 'search') {
      ytmAct('focusSearch');
      return;
    }
    const targetMap = {
      home: YTM_HOME_URL,
      playlists: YTM_PLAYLISTS_URL,
      liked: YTM_LIKED_URL,
      explore: YTM_EXPLORE_URL
    };
    const nextUrl = targetMap[urlOrSection] || urlOrSection;
    if (nextUrl && typeof musicWebviewEl.loadURL === 'function') {
      try { musicWebviewEl.loadURL(nextUrl); } catch (_) { musicWebviewEl.src = nextUrl; }
    } else if (nextUrl) {
      musicWebviewEl.src = nextUrl;
    }
  }

  let musicAuthModalOpen = false;

  function ensureMusicAuthModal() {
    let modal = document.getElementById('antigravity-music-auth-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'antigravity-music-auth-modal';
      modal.setAttribute('role', 'dialog');
      modal.setAttribute('aria-label', 'Привязка аккаунта YouTube Music');
      modal.onclick = (e) => {
        if (e && e.target === modal) closeMusicAuthModal();
      };
      modal.innerHTML = `
        <div class="agy-ma-card">
          <div class="agy-ma-head">
            <div class="agy-ma-title">${musicSvg('user', 16)}<span>Привязка аккаунта YouTube Music</span></div>
            <button type="button" class="agy-mh-tab is-icon" id="agy-ma-close" title="Закрыть (Esc)">${musicSvg('close', 14)}</button>
          </div>
          <p class="agy-ma-note">
            Google блокирует прямой ввод пароля внутри Antigravity (поскольку Electron запущен с флагом отладки <code>--remote-debugging-port</code>).
            Поэтому аккаунт привязывается безопасно через сессию твоего обычного браузера — один раз, дальше вход сохраняется автоматически.
          </p>
          <ol class="agy-ma-steps">
            <li>Открой <code>music.youtube.com</code> в обычном браузере (Chrome / Edge / Firefox), где ты уже вошёл в аккаунт.</li>
            <li>Нажми <code>F12</code> → вкладка <code>Network</code> (Сеть) → обнови страницу (<code>F5</code>).</li>
            <li>Кликни ПКМ по первому запросу <code>music.youtube.com</code> → <code>Copy</code> → <code>Copy as cURL (bash)</code> (также подходят <code>Copy as fetch</code>, заголовок <code>Cookie</code>, JSON или <code>cookies.txt</code>).</li>
            <li>Вставь скопированное ниже (<code>Ctrl+V</code>) и нажми <b>Привязать аккаунт</b>.</li>
          </ol>
          <textarea class="agy-ma-textarea" id="agy-ma-input" spellcheck="false" autocomplete="off" placeholder="Вставь сюда Copy as cURL (bash), Copy as fetch, строку Cookie: ... или cookies.txt"></textarea>
          <div class="agy-ma-status" id="agy-ma-status"></div>
          <div class="agy-ma-actions">
            <button type="button" class="agy-mh-tab" id="agy-ma-open-browser">${musicSvg('explore', 13)}<span>Открыть YTM в браузере</span></button>
            <div class="agy-mh-group">
              <button type="button" class="agy-mh-tab" id="agy-ma-cancel">Отмена</button>
              <button type="button" class="agy-mh-tab is-accent" id="agy-ma-submit">${musicSvg('user', 13)}<span>Привязать аккаунт</span></button>
            </div>
          </div>
        </div>
      `;
      document.body.appendChild(modal);

      modal.querySelector('#agy-ma-close').onclick = () => closeMusicAuthModal();
      modal.querySelector('#agy-ma-cancel').onclick = () => closeMusicAuthModal();
      modal.querySelector('#agy-ma-open-browser').onclick = () => {
        if (window.antigravityTokenBridge && typeof window.antigravityTokenBridge.musicOpenExternalYtm === 'function') {
          window.antigravityTokenBridge.musicOpenExternalYtm().catch(() => {});
        } else {
          window.open(YTM_HOME_URL, '_blank', 'noopener,noreferrer');
        }
      };
      modal.querySelector('#agy-ma-submit').onclick = async () => {
        const inp = modal.querySelector('#agy-ma-input');
        const st = modal.querySelector('#agy-ma-status');
        const submitBtn = modal.querySelector('#agy-ma-submit');
        const raw = inp ? inp.value.trim() : '';
        if (!raw) {
          if (st) { st.className = 'agy-ma-status is-err'; st.textContent = 'Сначала вставь скопированный запрос (Copy as cURL) или заголовок Cookie.'; }
          return;
        }
        if (!window.antigravityTokenBridge || typeof window.antigravityTokenBridge.musicImportCookies !== 'function') {
          if (st) { st.className = 'agy-ma-status is-err'; st.textContent = 'Обнови патч через Apply_AG_UI_Mods.bat, чтобы активировать импорт сессии.'; }
          return;
        }
        if (submitBtn) submitBtn.disabled = true;
        if (st) { st.className = 'agy-ma-status'; st.textContent = 'Импорт сессии в persist:ytmusic...'; }
        try {
          const res = await window.antigravityTokenBridge.musicImportCookies(raw);
          if (inp) inp.value = '';
          if (res && res.ok && res.signedIn) {
            musicSessionSignedIn = true;
            musicState.signedIn = true;
            if (st) { st.className = 'agy-ma-status is-ok'; st.textContent = `Аккаунт привязан (импортировано cookies: ${res.importedCount}). Перезагружаем YouTube Music...`; }
            updateHubAccountButton();
            updateHubBanner('');
            if (musicWebviewEl && typeof musicWebviewEl.reload === 'function') {
              try { musicWebviewEl.reload(); } catch (_) {}
            }
            setTimeout(() => {
              closeMusicAuthModal();
              pollMusicState();
            }, 650);
          } else {
            if (st) {
              st.className = 'agy-ma-status is-err';
              st.textContent = (res && res.error) ? res.error : 'Не удалось привязать аккаунт. Проверь скопированные данные.';
            }
          }
        } catch (err) {
          if (st) { st.className = 'agy-ma-status is-err'; st.textContent = `Ошибка: ${err && err.message ? err.message : err}`; }
        } finally {
          if (submitBtn) submitBtn.disabled = false;
        }
      };
    }
    return modal;
  }

  function openMusicAuthModal() {
    const modal = ensureMusicAuthModal();
    musicAuthModalOpen = true;
    modal.classList.add('is-open');
    const st = modal.querySelector('#agy-ma-status');
    const inp = modal.querySelector('#agy-ma-input');
    if (st) { st.className = 'agy-ma-status'; st.textContent = ''; }
    if (inp) { inp.value = ''; setTimeout(() => { try { inp.focus(); } catch (_) {} }, 40); }
  }

  function closeMusicAuthModal() {
    musicAuthModalOpen = false;
    const modal = document.getElementById('antigravity-music-auth-modal');
    if (modal) {
      modal.classList.remove('is-open');
      const inp = modal.querySelector('#agy-ma-input');
      if (inp) inp.value = '';
    }
  }

  async function handleMusicSignIn() {
    if (musicAuthBusy) return;
    openMusicAuthModal();
  }

  async function handleMusicSignOut() {
    if (!window.antigravityTokenBridge || typeof window.antigravityTokenBridge.musicSignOut !== 'function') return;
    try {
      await window.antigravityTokenBridge.musicSignOut();
      musicSessionSignedIn = false;
      musicState.signedIn = false;
      musicState.avatarUrl = '';
      if (musicWebviewEl && typeof musicWebviewEl.reload === 'function') {
        try { musicWebviewEl.reload(); } catch (_) {}
      }
      updateHubAccountButton();
    } catch (_) {}
  }

  function commitMusicSeek(targetSec) {
    const dur = musicState.duration || 0;
    const clamped = Math.max(0, dur > 0 ? Math.min(Number(targetSec) || 0, Math.max(0, dur - 0.25)) : (Number(targetSec) || 0));
    musicSeekTargetSec = clamped;
    musicSeekGuardUntil = performance.now() + 950;
    musicState.currentTime = clamped;
    musicState.polledAtMs = performance.now();
    musicClockBaseSec = clamped;
    musicClockBaseMs = musicState.polledAtMs;
    if (lyricsMode === 'synced') {
      lyricsActiveIdx = findActiveLyricIndex(clamped);
      lastKaraokeIslandKey = '';
      lastKaraokeModalKey = '';
    }
    updateMusicIslandUi();
    if (musicPopoverOpen) updateMusicPopoverDynamic();
    if (musicLyricsOpen) {
      updateLyricsModalControls();
      syncActiveLyricHighlight(true);
    }
    ytmAct('seek', clamped).then(() => {
      setTimeout(pollMusicState, 160);
      setTimeout(pollMusicState, 420);
    });
  }

  async function fetchLyricsForCurrentTrack(forceReload) {
    const title = (musicState.title || '').trim();
    const artist = (musicState.artist || '').trim();
    const videoId = (musicState.videoId || '').trim();
    const duration = Math.round(musicState.duration || 0);
    if (!title) return;
    const key = `${videoId}||${artist.toLowerCase()}||${title.toLowerCase()}`;
    if (!forceReload && key === lyricsTrackKey) return;

    if (lyricsRetryTimer) {
      clearTimeout(lyricsRetryTimer);
      lyricsRetryTimer = 0;
    }
    const reqSeq = ++lyricsRequestSeq;
    lyricsTrackKey = key;
    lyricsFetchedDuration = duration;
    lyricsFetchedArtist = artist;
    lyricsLoading = true;
    lyricsMode = 'none';
    lyricsLines = [];
    lyricsPlainLines = [];
    lyricsSource = '';
    lyricsActiveIdx = -1;
    lyricsUserScrolled = false;
    lastLyricsRenderSig = '';
    lastIslandDisplayKey = '';
    lastKaraokeIslandKey = '';
    lastKaraokeModalKey = '';
    renderLyricsModalContent();
    updateMusicIslandUi();
    updateMusicPopoverDynamic();

    let gotResult = false;
    if (window.antigravityTokenBridge && typeof window.antigravityTokenBridge.musicGetLyrics === 'function') {
      try {
        const res = await window.antigravityTokenBridge.musicGetLyrics({
          title,
          artist,
          album: musicState.album || '',
          duration
        });
        if (reqSeq !== lyricsRequestSeq || key !== lyricsTrackKey) return; // track changed mid-flight
        if (res && res.ok) {
          if (res.syncedLyrics) {
            const parsed = parseLrcLyrics(res.syncedLyrics);
            if (parsed.length > 0) {
              lyricsMode = 'synced';
              lyricsLines = parsed;
              lyricsSource = 'LRCLIB (синхр.)';
              gotResult = true;
            }
          }
          if (!gotResult && res.instrumental) {
            lyricsMode = 'instrumental';
            lyricsSource = 'LRCLIB';
            gotResult = true;
          }
          if (!gotResult && res.plainLyrics) {
            lyricsMode = 'plain';
            lyricsPlainLines = res.plainLyrics.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
            lyricsSource = 'LRCLIB';
            gotResult = true;
          }
        }
      } catch (_) {}
    }

    if (reqSeq !== lyricsRequestSeq || key !== lyricsTrackKey) return;
    if (!gotResult && musicState.nativeLyrics) {
      lyricsMode = 'plain';
      lyricsPlainLines = musicState.nativeLyrics.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
      lyricsSource = 'YouTube Music';
      gotResult = true;
    }

    lyricsLoading = false;
    lyricsActiveIdx = findActiveLyricIndex(getInterpolatedMusicTime());
    lastLyricsRenderSig = '';
    lastIslandDisplayKey = '';
    lastKaraokeIslandKey = '';
    lastKaraokeModalKey = '';
    renderLyricsModalContent();
    updateMusicIslandUi();
    updateMusicPopoverDynamic();
    ensureMusicSyncLoop();

    // If track metadata was still settling during a gapless switch and nothing was found yet, schedule one clean retry
    if (!gotResult && lyricsRetryCount < 2 && (!artist || duration <= 0)) {
      lyricsRetryCount++;
      lyricsRetryTimer = setTimeout(() => {
        lyricsRetryTimer = 0;
        if (reqSeq === lyricsRequestSeq && lyricsMode === 'none' && musicState.title) {
          void fetchLyricsForCurrentTrack(true);
        }
      }, 1200);
    }
  }

  function updateHubBanner(msg) {
    const b = document.getElementById('agy-mh-banner');
    if (!b) return;
    if (!msg) {
      b.classList.remove('is-visible');
      b.innerHTML = '';
      return;
    }
    b.classList.add('is-visible');
    b.innerHTML = `<span>${musicEsc(msg)}</span>`;
  }

  function updateHubAccountButton() {
    const btn = document.getElementById('agy-mh-auth-btn');
    const signOutBtn = document.getElementById('agy-mh-signout-btn');
    if (!btn) return;
    const hasLivePage = Boolean(musicWebviewReady && musicState.url && musicState.url.includes('music.youtube.com'));
    const isIn = hasLivePage ? Boolean(musicState.signedIn) : Boolean(musicState.signedIn || musicSessionSignedIn);
    if (musicAuthBusy) {
      btn.innerHTML = `${musicSvg('user', 13)}<span>Вход...</span>`;
      btn.classList.add('is-accent');
    } else if (isIn) {
      const av = musicState.avatarUrl
        ? `<img src="${musicEsc(musicState.avatarUrl)}" alt="" style="width:16px;height:16px;border-radius:50%;object-fit:cover;">`
        : musicSvg('user', 13);
      btn.innerHTML = `${av}<span>Аккаунт ✓</span>`;
      btn.classList.remove('is-accent');
      btn.title = 'Повторить вход или сменить Google-аккаунт';
    } else {
      btn.innerHTML = `${musicSvg('user', 13)}<span>Войти в Google</span>`;
      btn.classList.add('is-accent');
      btn.title = 'Привязать Google-аккаунт YouTube Music';
    }
    if (signOutBtn) {
      signOutBtn.style.display = isIn ? 'inline-flex' : 'none';
    }
  }

  function updateHubActiveTab() {
    const hub = document.getElementById('antigravity-music-hub-modal');
    if (!hub) return;
    const u = (musicState.url || '').toLowerCase();
    let activeKey = 'home';
    if (u.includes('list=lm')) activeKey = 'liked';
    else if (u.includes('/library')) activeKey = 'playlists';
    else if (u.includes('/explore')) activeKey = 'explore';
    else if (u.includes('/search')) activeKey = 'search';
    for (const el of hub.querySelectorAll('[data-ytm-nav]')) {
      const k = el.getAttribute('data-ytm-nav');
      el.classList.toggle('is-active', k === activeKey);
    }
  }

  function ensureMusicHubMounted(loadNow) {
    let hub = document.getElementById('antigravity-music-hub-modal');
    if (!hub) {
      hub = document.createElement('div');
      hub.id = 'antigravity-music-hub-modal';
      hub.setAttribute('role', 'dialog');
      hub.setAttribute('aria-label', 'YouTube Music — Плейлисты и медиатека');
      hub.innerHTML = `
        <div class="agy-mh-header">
          <div class="agy-mh-group">
            <span class="agy-mh-brand">${musicSvg('note', 14)}<span>YouTube Music</span></span>
            <button type="button" class="agy-mh-tab is-icon" id="agy-mh-back" title="Назад">${musicSvg('back', 14)}</button>
            <button type="button" class="agy-mh-tab is-icon" id="agy-mh-fwd" title="Вперёд">${musicSvg('forward', 14)}</button>
            <button type="button" class="agy-mh-tab is-icon" id="agy-mh-reload" title="Обновить">${musicSvg('refresh', 13)}</button>
            <button type="button" class="agy-mh-tab is-active" data-ytm-nav="home">${musicSvg('home', 13)}<span>Главная</span></button>
            <button type="button" class="agy-mh-tab" data-ytm-nav="playlists">${musicSvg('playlists', 13)}<span>Плейлисты</span></button>
            <button type="button" class="agy-mh-tab" data-ytm-nav="liked">${musicSvg('heart', 13)}<span>Любимые</span></button>
            <button type="button" class="agy-mh-tab" data-ytm-nav="explore">${musicSvg('explore', 13)}<span>Навигатор</span></button>
            <button type="button" class="agy-mh-tab" data-ytm-nav="search">${musicSvg('search', 13)}<span>Поиск</span></button>
          </div>
          <div class="agy-mh-group">
            <button type="button" class="agy-mh-tab" id="agy-mh-open-lyrics" title="Полноэкранный текст песни">${musicSvg('lyrics', 13)}<span>Текст</span></button>
            <button type="button" class="agy-mh-tab is-accent" id="agy-mh-auth-btn">${musicSvg('user', 13)}<span>Войти в Google</span></button>
            <button type="button" class="agy-mh-tab" id="agy-mh-signout-btn" style="display:none;" title="Выйти из аккаунта YouTube Music">Выйти</button>
            <button type="button" class="agy-mh-tab is-icon" id="agy-mh-close" title="Свернуть (музыка продолжит играть)">${musicSvg('close', 14)}</button>
          </div>
        </div>
        <div class="agy-mh-banner" id="agy-mh-banner"></div>
        <div class="agy-mh-webview-wrap" id="agy-mh-webview-wrap"></div>
      `;
      document.body.appendChild(hub);

      hub.querySelector('#agy-mh-back').onclick = () => {
        try { if (musicWebviewEl && musicWebviewEl.canGoBack()) musicWebviewEl.goBack(); } catch (_) {}
      };
      hub.querySelector('#agy-mh-fwd').onclick = () => {
        try { if (musicWebviewEl && musicWebviewEl.canGoForward()) musicWebviewEl.goForward(); } catch (_) {}
      };
      hub.querySelector('#agy-mh-reload').onclick = () => {
        try { if (musicWebviewEl) musicWebviewEl.reload(); } catch (_) {}
      };
      hub.querySelectorAll('[data-ytm-nav]').forEach((btn) => {
        btn.onclick = () => navigateYtm(btn.getAttribute('data-ytm-nav'));
      });
      hub.querySelector('#agy-mh-open-lyrics').onclick = () => {
        closeMusicHub();
        openMusicLyricsModal();
      };
      hub.querySelector('#agy-mh-auth-btn').onclick = () => { void handleMusicSignIn(); };
      hub.querySelector('#agy-mh-signout-btn').onclick = () => { void handleMusicSignOut(); };
      hub.querySelector('#agy-mh-close').onclick = () => closeMusicHub();
    }

    if (loadNow && !musicWebviewEl) {
      const wrap = hub.querySelector('#agy-mh-webview-wrap');
      if (wrap) {
        initMusicSessionOnce().then(() => {
          if (musicWebviewEl) return;
          if (!hasMusicBridge()) {
            updateHubBanner('Чтобы заработал вход в Google и синхронные тексты, обновите патч: запустите Apply_AG_UI_Mods.bat -Rebuild');
          }
          const wv = document.createElement('webview');
          wv.id = 'antigravity-ytm-webview';
          wv.setAttribute('partition', 'persist:ytmusic');
          wv.setAttribute('allowpopups', '');
          if (musicSessionUa) {
            wv.setAttribute('useragent', musicSessionUa);
          }
          const injectGuestEnhancements = () => {
            musicWebviewReady = true;
            ytmInsertedCssKey = '';
            void applyThemeToYtmWebview();
            try { wv.executeJavaScript(YTM_GUEST_BRIDGE_JS).catch(() => {}); } catch (_) {}
            pollMusicState();
          };
          wv.addEventListener('dom-ready', injectGuestEnhancements);
          wv.addEventListener('did-navigate-in-page', () => {
            try { wv.executeJavaScript(YTM_GUEST_BRIDGE_JS).catch(() => {}); } catch (_) {}
            setTimeout(pollMusicState, 180);
          });
          wv.addEventListener('did-navigate', () => {
            ytmInsertedCssKey = '';
            void applyThemeToYtmWebview();
            try { wv.executeJavaScript(YTM_GUEST_BRIDGE_JS).catch(() => {}); } catch (_) {}
            setTimeout(pollMusicState, 250);
          });
          wv.setAttribute('src', YTM_HOME_URL);
          wrap.appendChild(wv);
          musicWebviewEl = wv;
          startMusicPolling();
          updateHubAccountButton();
        });
      }
    }
    return hub;
  }

  function openMusicHub(initialSection) {
    closeMusicPopover();
    closeMusicLyricsModal();
    const hub = ensureMusicHubMounted(true);
    musicHubOpen = true;
    hub.classList.add('is-open');
    updateHubAccountButton();
    if (initialSection && musicWebviewReady) {
      navigateYtm(initialSection);
    }
  }

  function closeMusicHub() {
    musicHubOpen = false;
    const hub = document.getElementById('antigravity-music-hub-modal');
    if (hub) hub.classList.remove('is-open');
  }

  function ensureMusicIsland() {
    let island = document.getElementById('antigravity-music-island');
    if (!island) {
      island = document.createElement('div');
      island.id = 'antigravity-music-island';
      island.setAttribute('role', 'button');
      island.setAttribute('tabindex', '0');
      island.setAttribute('aria-label', 'YouTube Music — управление воспроизведением');
      island.innerHTML = `
        <button type="button" class="agy-mi-cover-btn" id="agy-mi-cover-btn" title="Воспроизведение / Пауза">
          <span id="agy-mi-cover-content">${musicSvg('note', 11)}</span>
          <span class="agy-mi-cover-overlay" id="agy-mi-cover-overlay">${musicSvg('play', 9)}</span>
        </button>
        <div class="agy-mi-text-wrap is-idle" id="agy-mi-text-wrap">
          <span class="agy-mi-text-inner" id="agy-mi-text-inner">YouTube Music</span>
        </div>
        <div class="agy-mi-eq" id="agy-mi-eq" aria-hidden="true">
          <span></span><span></span><span></span><span></span><span></span><span></span>
        </div>
      `;
      document.body.appendChild(island);

      const coverBtn = island.querySelector('#agy-mi-cover-btn');
      coverBtn.onclick = (e) => {
        if (e && e.stopPropagation) e.stopPropagation();
        if (!musicWebviewEl || !musicState.title) {
          openMusicHub('home');
        } else {
          ytmAct('playPause').then(() => setTimeout(pollMusicState, 120));
        }
      };

      island.onclick = (e) => {
        if (e && e.stopPropagation) e.stopPropagation();
        if (!musicWebviewEl) {
          openMusicHub('home');
          return;
        }
        toggleMusicPopover();
      };
      island.ondblclick = (e) => {
        if (e && e.stopPropagation) e.stopPropagation();
        if (musicState.title) openMusicLyricsModal();
        else openMusicHub('home');
      };
      island.onkeydown = (e) => {
        if (e && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          island.click();
        }
      };
    }
    return island;
  }

  let lastKaraokeIslandKey = '';
  let lastKaraokeModalKey = '';

  function getActiveLyricWordInfo(text, idx, timeSec) {
    const clean = String(text || '').trim();
    const isMarkerOnly = !clean || clean === '♪' || /^[•·.\s…♪♫-]+$/.test(clean);
    const tokens = clean.match(/\S+|\s+/g) || [];
    const wordPositions = [];
    const wordWeights = [];
    let totalWeight = 0;
    let totalChars = 0;
    for (let i = 0; i < tokens.length; i++) {
      if (/\S/.test(tokens[i])) {
        wordPositions.push(i);
        const len = tokens[i].replace(/[^\p{L}\p{N}]/gu, '').length || tokens[i].length;
        const w = 1.5 + Math.min(12, len);
        wordWeights.push(w);
        totalWeight += w;
        totalChars += len;
      }
    }
    const wordCount = wordPositions.length;
    if (isMarkerOnly || wordCount === 0 || idx < 0 || !lyricsLines[idx]) {
      return {
        tokens,
        wordPositions,
        activeWordIdx: -1,
        wordProgress: 0,
        progress: 0,
        isLineFinished: true,
        isInstrumentalBreak: true
      };
    }
    const startT = lyricsLines[idx].time;
    const hasNext = Boolean(lyricsLines[idx + 1] && typeof lyricsLines[idx + 1].time === 'number');
    const nextT = hasNext
      ? lyricsLines[idx + 1].time
      : (startT + Math.max(2.2, wordCount * 0.42));
    const rawGap = Math.max(0.55, nextT - startT);
    // Natural human vocal span — NEVER linearly stretched across 10..40s instrumental breaks!
    const estVocal = Math.max(0.92, wordCount * 0.27 + totalChars * 0.055);
    let dur;
    if (rawGap <= estVocal * 1.45 + 0.85) {
      // Normal line-to-line vocal flow
      dur = Math.max(0.60, Math.min(rawGap * 0.92, Math.max(estVocal * 0.72, rawGap * 0.84)));
    } else {
      // Long instrumental pause follows this line: keep singing pace natural & cap tightly
      dur = Math.max(0.75, Math.min(rawGap * 0.82, estVocal * 1.22 + 0.40));
    }
    const adjT = timeSec + lyricsOffsetSec + 0.16;
    const elapsed = adjT - startT;
    const progress = Math.max(0, Math.min(1, elapsed / dur));
    const isLineFinished = elapsed >= dur;
    const remainingToNext = nextT - adjT;
    const isInstrumentalBreak = Boolean(
      (hasNext && elapsed > dur + 1.15 && remainingToNext > 1.55)
      || (!hasNext && elapsed > dur + 2.2)
    );

    const targetW = progress * totalWeight;
    let acc = 0;
    let activeWordIdx = wordCount - 1;
    let wordProgress = 1;
    for (let i = 0; i < wordCount; i++) {
      const nextAcc = acc + wordWeights[i];
      if (targetW <= nextAcc || i === wordCount - 1) {
        activeWordIdx = i;
        wordProgress = Math.max(0, Math.min(1, (targetW - acc) / Math.max(0.01, wordWeights[i])));
        break;
      }
      acc = nextAcc;
    }
    return { tokens, wordPositions, activeWordIdx, wordProgress, progress, isLineFinished, isInstrumentalBreak };
  }

  function buildKaraokeWordsHtml(text, idx, timeSec) {
    const info = getActiveLyricWordInfo(text, idx, timeSec);
    if (!info.tokens.length || info.activeWordIdx < 0) return musicEsc(text);
    let wCursor = 0;
    return info.tokens.map((tok) => {
      if (!/\S/.test(tok)) return tok;
      const cls = (info.isLineFinished || wCursor < info.activeWordIdx)
        ? 'agy-kw is-sung'
        : (wCursor === info.activeWordIdx ? 'agy-kw is-now' : 'agy-kw is-next');
      const out = `<span class="${cls}" data-widx="${wCursor}">${musicEsc(tok)}</span>`;
      wCursor++;
      return out;
    }).join('');
  }

  // In-place whole-word karaoke updater — highlights each full word cleanly on beat without letter-by-letter sweep
  function syncKaraokeWordsInPlace(container, text, idx, timeSec, autoPanWrap) {
    if (!container) return false;
    const spans = container.querySelectorAll ? container.querySelectorAll('.agy-kw[data-widx]') : [];
    const info = getActiveLyricWordInfo(text, idx, timeSec);
    if (!spans.length || spans.length !== info.wordPositions.length) {
      container.innerHTML = buildKaraokeWordsHtml(text, idx, timeSec);
    } else {
      for (let i = 0; i < spans.length; i++) {
        const sp = spans[i];
        const isSung = info.isLineFinished || i < info.activeWordIdx;
        const isNow = !info.isLineFinished && i === info.activeWordIdx;
        const isNext = !info.isLineFinished && i > info.activeWordIdx;
        if (sp.classList.contains('is-sung') !== isSung) sp.classList.toggle('is-sung', isSung);
        if (sp.classList.contains('is-now') !== isNow) sp.classList.toggle('is-now', isNow);
        if (sp.classList.contains('is-next') !== isNext) sp.classList.toggle('is-next', isNext);
      }
    }
    // Smooth horizontal auto-pan inside Dynamic Island when a lyric line is wider than the pill
    if (autoPanWrap && container.style) {
      try {
        const wrapW = autoPanWrap.clientWidth - 20;
        const innerW = container.scrollWidth;
        if (wrapW > 40 && innerW > wrapW + 4) {
          const activeSp = container.querySelector('.agy-kw.is-now') || container.querySelector('.agy-kw.is-sung:last-of-type');
          const centerX = activeSp ? (activeSp.offsetLeft + activeSp.offsetWidth * 0.5) : (innerW * info.progress);
          const maxShift = Math.max(0, innerW - wrapW);
          const shift = Math.max(0, Math.min(maxShift, centerX - wrapW * 0.42));
          container.style.transform = `translate3d(${(-shift).toFixed(1)}px, 0, 0)`;
        } else {
          container.style.transform = 'translate3d(0, 0, 0)';
        }
      } catch (_) {}
    }
    return true;
  }

  function updateMusicIslandUi() {
    const island = ensureMusicIsland();
    if (!island) return;
    const isPlaying = Boolean(musicState.title && !musicState.paused);
    island.classList.toggle('is-playing', isPlaying);
    island.classList.toggle('is-open', musicPopoverOpen);

    const eq = island.querySelector('#agy-mi-eq');
    if (eq) eq.classList.toggle('is-playing', isPlaying);

    const coverContent = island.querySelector('#agy-mi-cover-content');
    const coverOverlay = island.querySelector('#agy-mi-cover-overlay');
    if (coverContent) {
      const nextArtKey = musicState.artwork || 'none';
      if (coverContent.dataset.artKey !== nextArtKey) {
        coverContent.dataset.artKey = nextArtKey;
        coverContent.innerHTML = musicState.artwork
          ? `<img src="${musicEsc(musicState.artwork)}" alt="">`
          : musicSvg('note', 11);
      }
    }
    if (coverOverlay) {
      const nextPlayKey = isPlaying ? '1' : '0';
      if (!coverOverlay.dataset || coverOverlay.dataset.playKey !== nextPlayKey) {
        if (coverOverlay.dataset) coverOverlay.dataset.playKey = nextPlayKey;
        coverOverlay.innerHTML = isPlaying ? musicSvg('pause', 9) : musicSvg('play', 9);
      }
    }

    const textWrap = island.querySelector('#agy-mi-text-wrap');
    let displayText = 'YouTube Music';
    let isLyricLine = false;
    let isIdle = true;

    const nowTime = getInterpolatedMusicTime();
    let activeWordInfo = null;
    if (musicState.title) {
      isIdle = false;
      if (lyricsMode === 'synced' && lyricsActiveIdx >= 0 && lyricsLines[lyricsActiveIdx] && lyricsLines[lyricsActiveIdx].text && lyricsLines[lyricsActiveIdx].text !== '♪') {
        activeWordInfo = getActiveLyricWordInfo(lyricsLines[lyricsActiveIdx].text, lyricsActiveIdx, nowTime);
        if (!activeWordInfo.isInstrumentalBreak) {
          displayText = lyricsLines[lyricsActiveIdx].text;
          isLyricLine = true;
        } else {
          displayText = musicState.artist ? `${musicState.title} — ${musicState.artist}` : musicState.title;
        }
      } else {
        displayText = musicState.artist ? `${musicState.title} — ${musicState.artist}` : musicState.title;
      }
    }

    const displayKey = `${isLyricLine ? 'L' : (isIdle ? 'I' : 'T')}:${displayText}`;
    if (textWrap) {
      if (isLyricLine && activeWordInfo) {
        const kKey = `${lyricsActiveIdx}:${activeWordInfo.activeWordIdx}:${activeWordInfo.isLineFinished ? 'F' : 'A'}`;
        if (displayKey !== lastIslandDisplayKey) {
          lastIslandDisplayKey = displayKey;
          lastKaraokeIslandKey = kKey;
          textWrap.classList.toggle('is-lyric', true);
          textWrap.classList.toggle('is-idle', false);
          textWrap.innerHTML = `<span class="agy-mi-text-inner" title="${musicEsc(displayText)}">${buildKaraokeWordsHtml(displayText, lyricsActiveIdx, nowTime)}</span>`;
          const inner = textWrap.querySelector('.agy-mi-text-inner');
          syncKaraokeWordsInPlace(inner, displayText, lyricsActiveIdx, nowTime, textWrap);
        } else if (kKey !== lastKaraokeIslandKey) {
          lastKaraokeIslandKey = kKey;
          const inner = textWrap.querySelector('.agy-mi-text-inner');
          if (inner) syncKaraokeWordsInPlace(inner, displayText, lyricsActiveIdx, nowTime, textWrap);
        }
      } else if (displayKey !== lastIslandDisplayKey) {
        lastIslandDisplayKey = displayKey;
        lastKaraokeIslandKey = '';
        textWrap.classList.toggle('is-lyric', false);
        textWrap.classList.toggle('is-idle', isIdle);
        textWrap.innerHTML = `<span class="agy-mi-text-inner" title="${musicEsc(displayText)}">${musicEsc(displayText)}</span>`;
      }
    }

    // Also update sidebar button badge
    const sbBtn = document.getElementById('antigravity-music-sidebar-btn');
    if (sbBtn) {
      sbBtn.classList.toggle('is-playing', isPlaying);
      const sbEq = sbBtn.querySelector('.agy-mi-eq');
      if (sbEq) sbEq.classList.toggle('is-playing', isPlaying);
      const sbSub = sbBtn.querySelector('.agy-msb-sub');
      if (sbSub) {
        sbSub.textContent = musicState.title ? musicState.title : 'YouTube Music';
      }
    }
  }

  function ensureMusicPopover() {
    let pop = document.getElementById('antigravity-music-popover');
    if (!pop) {
      pop = document.createElement('div');
      pop.id = 'antigravity-music-popover';
      pop.setAttribute('role', 'dialog');
      pop.setAttribute('aria-label', 'Мини-плеер YouTube Music');
      pop.onclick = (e) => { if (e && e.stopPropagation) e.stopPropagation(); };
      const vizBars = Array.from({ length: 16 }, (_, i) => {
        const dur = (0.55 + ((i * 19) % 35) / 100).toFixed(2);
        const del = (((i * 7) % 24) / 100).toFixed(2);
        return `<span style="animation-duration:${dur}s;animation-delay:${del}s;"></span>`;
      }).join('');
      pop.innerHTML = `
        <div class="agy-mp-cover-stage" id="agy-mp-cover-stage" title="Нажмите, чтобы открыть плеер и текст на весь экран">
          <div id="agy-mp-cover-slot" style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;"></div>
          <div class="agy-mp-cover-hover">
            <span class="agy-mp-expand-orb">${musicSvg('expand', 18)}</span>
          </div>
          <button type="button" class="agy-mp-cover-like" id="agy-mp-like" title="Нравится">${musicSvg('heart', 14)}</button>
        </div>
        <div class="agy-mp-viz-strip" id="agy-mp-viz-strip">${vizBars}</div>
        <div class="agy-mp-lyric-preview" id="agy-mp-lyric-preview" title="Открыть текст песни на весь экран">♪ Выберите трек в YouTube Music</div>
        <div class="agy-mp-meta-row">
          <div class="agy-mp-title" id="agy-mp-title">Нет активного трека</div>
          <div class="agy-mp-sub-row">
            <div class="agy-mp-artist" id="agy-mp-artist">Откройте плейлисты</div>
            <button type="button" class="agy-mp-source-link" id="agy-mp-open-playlists" title="Открыть плейлисты YouTube Music">YouTube Music</button>
          </div>
        </div>
        <div class="agy-mp-progress-wrap" style="margin:6px 0 8px;">
          <input type="range" class="agy-mp-range" id="agy-mp-seek" min="0" max="100" value="0" step="0.5" aria-label="Позиция трека">
          <div class="agy-mp-times"><span id="agy-mp-cur">0:00</span><span id="agy-mp-dur">0:00</span></div>
        </div>
        <div class="agy-mp-controls" style="margin-bottom:2px;gap:22px;">
          <button type="button" class="agy-mp-ctrl-btn" id="agy-mp-prev" title="Предыдущий">${musicSvg('prev', 18)}</button>
          <button type="button" class="agy-mp-ctrl-btn is-primary" id="agy-mp-play" title="Воспроизведение / Пауза">${musicSvg('play', 22)}</button>
          <button type="button" class="agy-mp-ctrl-btn" id="agy-mp-next" title="Следующий">${musicSvg('next', 18)}</button>
        </div>
      `;
      document.body.appendChild(pop);

      pop.querySelector('#agy-mp-cover-stage').onclick = () => {
        if (musicState.title) openMusicLyricsModal();
        else openMusicHub('playlists');
      };
      pop.querySelector('#agy-mp-lyric-preview').onclick = () => {
        if (musicState.title) openMusicLyricsModal();
        else openMusicHub('playlists');
      };
      pop.querySelector('#agy-mp-open-playlists').onclick = () => openMusicHub('playlists');
      pop.querySelector('#agy-mp-play').onclick = () => {
        if (!musicState.title) { openMusicHub('home'); return; }
        ytmAct('playPause').then(() => setTimeout(pollMusicState, 120));
      };
      pop.querySelector('#agy-mp-prev').onclick = () => ytmAct('prev').then(() => setTimeout(pollMusicState, 220));
      pop.querySelector('#agy-mp-next').onclick = () => ytmAct('next').then(() => setTimeout(pollMusicState, 220));
      pop.querySelector('#agy-mp-like').onclick = (e) => {
        if (e && e.stopPropagation) e.stopPropagation();
        ytmAct('like').then(() => setTimeout(pollMusicState, 200));
      };

      const seekEl = pop.querySelector('#agy-mp-seek');
      seekEl.onpointerdown = () => { musicSeekDragging = true; };
      seekEl.oninput = () => {
        musicSeekDragging = true;
        const curEl = pop.querySelector('#agy-mp-cur');
        if (curEl) curEl.textContent = formatMusicTime(seekEl.value);
        const mx = Number(seekEl.max) || 100;
        const pct = mx > 0 ? Math.max(0, Math.min(100, (Number(seekEl.value) / mx) * 100)) : 0;
        seekEl.style.setProperty('--agy-seek-pct', `${pct.toFixed(1)}%`);
      };
      seekEl.onchange = () => {
        const target = Number(seekEl.value);
        musicSeekDragging = false;
        commitMusicSeek(target);
      };
      seekEl.onpointerup = () => { setTimeout(() => { musicSeekDragging = false; }, 60); };
      seekEl.onpointercancel = () => { musicSeekDragging = false; };
    }
    return pop;
  }

  function updateMusicPopoverDynamic() {
    const pop = document.getElementById('antigravity-music-popover');
    if (!pop || !musicPopoverOpen) return;

    const isPlaying = Boolean(musicState.title && !musicState.paused);
    const sig = `${musicState.title}|${musicState.artist}|${musicState.artwork}`;
    if (sig !== lastPopoverTrackSig) {
      lastPopoverTrackSig = sig;
      const slot = pop.querySelector('#agy-mp-cover-slot');
      if (slot) {
        slot.innerHTML = musicState.artwork
          ? `<img class="agy-mp-cover-img" src="${musicEsc(musicState.artwork)}" alt="">`
          : `<div class="agy-mp-cover-placeholder">${musicSvg('note', 32)}</div>`;
      }
      const tEl = pop.querySelector('#agy-mp-title');
      const aEl = pop.querySelector('#agy-mp-artist');
      if (tEl) tEl.textContent = musicState.title || 'Нет активного трека';
      if (aEl) aEl.textContent = musicState.artist || 'Откройте плейлисты';
    }

    const viz = pop.querySelector('#agy-mp-viz-strip');
    if (viz) {
      viz.classList.toggle('is-playing', isPlaying);
      viz.style.display = musicState.title ? 'flex' : 'none';
    }

    const cur = getInterpolatedMusicTime();
    const lyrPrev = pop.querySelector('#agy-mp-lyric-preview');
    if (lyrPrev) {
      const clearLyrDataset = () => {
        if (lyrPrev.dataset) {
          lyrPrev.dataset.lineIdx = '';
          lyrPrev.dataset.lineText = '';
        }
      };
      let showBox = true;
      if (!musicState.title) {
        clearLyrDataset();
        lyrPrev.textContent = 'Нажмите, чтобы открыть плейлисты';
      } else if (lyricsLoading) {
        clearLyrDataset();
        lyrPrev.textContent = 'Поиск текста...';
      } else if (lyricsMode === 'synced' && lyricsLines.length > 0) {
        const lineObj = (lyricsActiveIdx >= 0 && lyricsLines[lyricsActiveIdx]) ? lyricsLines[lyricsActiveIdx] : null;
        const wInfo = lineObj ? getActiveLyricWordInfo(lineObj.text, lyricsActiveIdx, cur) : null;
        if (lineObj && wInfo && !wInfo.isInstrumentalBreak) {
          const lyrText = lineObj.text;
          if (lyrPrev.dataset.lineIdx !== String(lyricsActiveIdx) || lyrPrev.dataset.lineText !== lyrText) {
            lyrPrev.dataset.lineIdx = String(lyricsActiveIdx);
            lyrPrev.dataset.lineText = lyrText;
            lyrPrev.innerHTML = buildKaraokeWordsHtml(lyrText, lyricsActiveIdx, cur);
          } else {
            syncKaraokeWordsInPlace(lyrPrev, lyrText, lyricsActiveIdx, cur, null);
          }
        } else {
          // Intro before vocals or mid-song instrumental break: pulsing dots instead of stale/premature lyrics
          if (lyrPrev.dataset.lineIdx !== 'inst') {
            lyrPrev.dataset.lineIdx = 'inst';
            lyrPrev.dataset.lineText = '';
            lyrPrev.innerHTML = '<span class="agy-mp-inst-dots" aria-label="Инструментальная пауза"><span></span><span></span><span></span></span>';
          }
        }
      } else if (lyricsMode === 'instrumental') {
        clearLyrDataset();
        lyrPrev.textContent = '♪ Инструментальный трек';
      } else if (lyricsMode === 'plain' && lyricsPlainLines.length > 0) {
        clearLyrDataset();
        lyrPrev.textContent = lyricsPlainLines[0];
      } else {
        clearLyrDataset();
        lyrPrev.textContent = '';
        showBox = false;
      }
      lyrPrev.style.display = showBox ? '-webkit-box' : 'none';
    }

    const playBtn = pop.querySelector('#agy-mp-play');
    if (playBtn) playBtn.innerHTML = isPlaying ? musicSvg('pause', 22) : musicSvg('play', 22);

    const likeBtn = pop.querySelector('#agy-mp-like');
    if (likeBtn) {
      const liked = musicState.liked === 'LIKE';
      likeBtn.classList.toggle('is-active', liked);
      likeBtn.innerHTML = liked ? musicSvg('heartFilled', 14) : musicSvg('heart', 14);
    }

    const dur = musicState.duration || 0;
    const seekEl = pop.querySelector('#agy-mp-seek');
    if (seekEl && !musicSeekDragging) {
      seekEl.max = String(dur > 0 ? dur : 100);
      seekEl.value = String(dur > 0 ? Math.min(cur, dur) : 0);
      const pct = dur > 0 ? Math.max(0, Math.min(100, (cur / dur) * 100)) : 0;
      seekEl.style.setProperty('--agy-seek-pct', `${pct.toFixed(1)}%`);
    }
    const curEl = pop.querySelector('#agy-mp-cur');
    const durEl = pop.querySelector('#agy-mp-dur');
    if (curEl && !musicSeekDragging) curEl.textContent = formatMusicTime(cur);
    if (durEl) durEl.textContent = formatMusicTime(dur);
  }

  function toggleMusicPopover() {
    if (musicPopoverOpen) closeMusicPopover();
    else openMusicPopover();
  }

  function openMusicPopover() {
    const pop = ensureMusicPopover();
    musicPopoverOpen = true;
    pop.style.display = 'block';
    lastPopoverTrackSig = '';
    updateMusicPopoverDynamic();
    updateMusicIslandUi();
    ensureMusicSyncLoop();
  }

  function closeMusicPopover() {
    musicPopoverOpen = false;
    const pop = document.getElementById('antigravity-music-popover');
    if (pop) pop.style.display = 'none';
    updateMusicIslandUi();
  }

  function ensureMusicLyricsModal() {
    let modal = document.getElementById('antigravity-music-lyrics-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'antigravity-music-lyrics-modal';
      modal.setAttribute('role', 'dialog');
      modal.setAttribute('aria-label', 'Текст песни и плеер');
      modal.innerHTML = `
        <div class="agy-ml-bg-blur" id="agy-ml-bg-blur"></div>
        <div class="agy-ml-bg-vignette"></div>
        <div class="agy-ml-topbar">
          <div class="agy-mh-group">
            <span class="agy-mono" id="agy-ml-source-badge" style="font-size:11px;color:rgba(248,224,192,0.48);">YouTube Music</span>
          </div>
          <button type="button" class="agy-ml-collapse-btn" id="agy-ml-collapse" title="Свернуть (Esc)">${musicSvg('chevronDown', 16)}</button>
          <div class="agy-mh-group agy-ml-topbar-right">
            <button type="button" class="agy-mh-tab" id="agy-ml-off-minus" title="Сдвиг текста −0.5 сек">−0.5s</button>
            <span class="agy-mono" id="agy-ml-off-val" style="font-size:11px;min-width:36px;text-align:center;color:rgba(248,224,192,0.82);">0.0s</span>
            <button type="button" class="agy-mh-tab" id="agy-ml-off-plus" title="Сдвиг текста +0.5 сек">+0.5s</button>
            <button type="button" class="agy-mh-tab is-icon" id="agy-ml-reload-lyrics" title="Обновить текст">${musicSvg('refresh', 13)}</button>
            <button type="button" class="agy-mh-tab" id="agy-ml-open-hub">${musicSvg('playlists', 13)}<span>Плейлисты</span></button>
            <button type="button" class="agy-mh-tab is-icon" id="agy-ml-close" title="Закрыть (Esc)">${musicSvg('close', 14)}</button>
          </div>
        </div>
        <div class="agy-ml-body">
          <div class="agy-ml-left">
            <div id="agy-ml-art-slot"></div>
            <div style="display:flex;align-items:center;justify-content:center;gap:10px;width:100%;">
              <div style="min-width:0;flex:1;">
                <div class="agy-ml-track-title" id="agy-ml-title">Нет активного трека</div>
                <div class="agy-ml-track-artist" id="agy-ml-artist">Откройте плейлисты YouTube Music</div>
              </div>
              <button type="button" class="agy-mp-ctrl-btn" id="agy-ml-like" title="Нравится">${musicSvg('heart', 15)}</button>
            </div>
            <div class="agy-mp-progress-wrap" style="width:100%;margin-top:16px;">
              <input type="range" class="agy-mp-range" id="agy-ml-seek" min="0" max="100" value="0" step="0.5" aria-label="Позиция трека">
              <div class="agy-mp-times"><span id="agy-ml-cur">0:00</span><span id="agy-ml-dur">0:00</span></div>
            </div>
            <div class="agy-mp-controls" style="margin-top:6px;">
              <button type="button" class="agy-mp-ctrl-btn" id="agy-ml-shuffle" title="Перемешать">${musicSvg('shuffle', 15)}</button>
              <button type="button" class="agy-mp-ctrl-btn" id="agy-ml-prev" title="Предыдущий">${musicSvg('prev', 16)}</button>
              <button type="button" class="agy-mp-ctrl-btn is-primary" id="agy-ml-play" style="width:46px;height:46px;" title="Воспроизведение / Пауза">${musicSvg('play', 18)}</button>
              <button type="button" class="agy-mp-ctrl-btn" id="agy-ml-next" title="Следующий">${musicSvg('next', 16)}</button>
              <button type="button" class="agy-mp-ctrl-btn" id="agy-ml-repeat" title="Повтор">${musicSvg('repeat', 15)}</button>
            </div>
            <div class="agy-mp-vol-row" style="width:100%;margin-top:4px;">
              <button type="button" class="agy-mp-ctrl-btn" id="agy-ml-mute" style="width:28px;height:28px;" title="Звук">${musicSvg('volume', 14)}</button>
              <input type="range" class="agy-mp-range" id="agy-ml-vol" min="0" max="100" value="100" step="1" aria-label="Громкость" style="flex:1;">
              <span class="agy-mono" id="agy-ml-vol-val" style="font-size:11px;min-width:32px;text-align:right;color:var(--agy-text-muted);">100%</span>
            </div>
          </div>
          <div class="agy-ml-right">
            <div class="agy-ml-lyrics-scroll" id="agy-ml-lyrics-scroll"></div>
            <button type="button" class="agy-ml-sync-pill" id="agy-ml-sync-pill" style="display:none;">${musicSvg('refresh', 13)}<span>Синхронизация</span></button>
          </div>
        </div>
      `;
      document.body.appendChild(modal);

      modal.querySelector('#agy-ml-collapse').onclick = () => closeMusicLyricsModal();
      modal.querySelector('#agy-ml-close').onclick = () => closeMusicLyricsModal();
      modal.querySelector('#agy-ml-open-hub').onclick = () => openMusicHub('playlists');
      modal.querySelector('#agy-ml-reload-lyrics').onclick = () => { void fetchLyricsForCurrentTrack(true); };
      modal.querySelector('#agy-ml-off-minus').onclick = () => {
        lyricsOffsetSec = Math.round((lyricsOffsetSec - 0.5) * 10) / 10;
        updateLyricsOffsetDisplay();
      };
      modal.querySelector('#agy-ml-off-plus').onclick = () => {
        lyricsOffsetSec = Math.round((lyricsOffsetSec + 0.5) * 10) / 10;
        updateLyricsOffsetDisplay();
      };

      modal.querySelector('#agy-ml-play').onclick = () => ytmAct('playPause').then(() => setTimeout(pollMusicState, 120));
      modal.querySelector('#agy-ml-prev').onclick = () => ytmAct('prev').then(() => setTimeout(pollMusicState, 220));
      modal.querySelector('#agy-ml-next').onclick = () => ytmAct('next').then(() => setTimeout(pollMusicState, 220));
      modal.querySelector('#agy-ml-like').onclick = () => ytmAct('like').then(() => setTimeout(pollMusicState, 200));
      modal.querySelector('#agy-ml-shuffle').onclick = () => ytmAct('shuffle').then(() => setTimeout(pollMusicState, 200));
      modal.querySelector('#agy-ml-repeat').onclick = () => ytmAct('repeat').then(() => setTimeout(pollMusicState, 200));
      modal.querySelector('#agy-ml-mute').onclick = () => ytmAct('mute').then(() => setTimeout(pollMusicState, 140));

      const seekEl = modal.querySelector('#agy-ml-seek');
      seekEl.onpointerdown = () => { musicSeekDragging = true; };
      seekEl.oninput = () => {
        musicSeekDragging = true;
        const curEl = modal.querySelector('#agy-ml-cur');
        if (curEl) curEl.textContent = formatMusicTime(seekEl.value);
        const mx = Number(seekEl.max) || 100;
        const pct = mx > 0 ? Math.max(0, Math.min(100, (Number(seekEl.value) / mx) * 100)) : 0;
        seekEl.style.setProperty('--agy-seek-pct', `${pct.toFixed(1)}%`);
      };
      seekEl.onchange = () => {
        const target = Number(seekEl.value);
        musicSeekDragging = false;
        commitMusicSeek(target);
      };
      seekEl.onpointerup = () => { setTimeout(() => { musicSeekDragging = false; }, 60); };
      seekEl.onpointercancel = () => { musicSeekDragging = false; };

      const volEl = modal.querySelector('#agy-ml-vol');
      volEl.onpointerdown = () => { musicVolumeDragging = true; };
      volEl.oninput = () => {
        const vVal = modal.querySelector('#agy-ml-vol-val');
        if (vVal) vVal.textContent = `${volEl.value}%`;
        ytmAct('volume', Number(volEl.value));
      };
      volEl.onchange = () => { musicVolumeDragging = false; };
      volEl.onpointerup = () => { musicVolumeDragging = false; };

      const scroller = modal.querySelector('#agy-ml-lyrics-scroll');
      const onManualScroll = () => {
        if (performance.now() < lyricsAutoScrollGuardUntil) return;
        if (lyricsMode !== 'synced') return;
        lyricsUserScrolled = true;
        const pill = modal.querySelector('#agy-ml-sync-pill');
        if (pill) pill.style.display = 'inline-flex';
      };
      scroller.addEventListener('wheel', onManualScroll, { passive: true });
      scroller.addEventListener('touchmove', onManualScroll, { passive: true });

      modal.querySelector('#agy-ml-sync-pill').onclick = () => {
        lyricsUserScrolled = false;
        const pill = modal.querySelector('#agy-ml-sync-pill');
        if (pill) pill.style.display = 'none';
        scrollActiveLyricIntoView(true);
      };
    }
    return modal;
  }

  function updateLyricsOffsetDisplay() {
    const el = document.getElementById('agy-ml-off-val');
    if (el) el.textContent = `${lyricsOffsetSec > 0 ? '+' : ''}${lyricsOffsetSec.toFixed(1)}s`;
    if (lyricsMode === 'synced') {
      lyricsActiveIdx = findActiveLyricIndex(getInterpolatedMusicTime());
      lastKaraokeIslandKey = '';
      lastKaraokeModalKey = '';
      updateMusicIslandUi();
      if (musicPopoverOpen) updateMusicPopoverDynamic();
    }
    syncActiveLyricHighlight(true, true);
  }

  function scrollActiveLyricIntoView(smooth) {
    if (!musicLyricsOpen || lyricsMode !== 'synced' || lyricsActiveIdx < 0) return;
    const scroller = document.getElementById('agy-ml-lyrics-scroll');
    if (!scroller) return;
    const activeEl = scroller.querySelector(`.agy-ml-line[data-idx="${lyricsActiveIdx}"]`);
    if (!activeEl) return;
    lyricsAutoScrollGuardUntil = performance.now() + 700;
    const targetTop = Math.max(0, activeEl.offsetTop - scroller.clientHeight * 0.40 + activeEl.clientHeight * 0.5);
    try {
      scroller.scrollTo({ top: targetTop, behavior: smooth ? 'smooth' : 'auto' });
    } catch (_) {
      scroller.scrollTop = targetTop;
    }
  }

  function syncActiveLyricHighlight(forceScroll, lineChanged) {
    if (!musicLyricsOpen || lyricsMode !== 'synced') return;
    const scroller = document.getElementById('antigravity-music-lyrics-modal')
      ? document.getElementById('agy-ml-lyrics-scroll')
      : null;
    if (!scroller) return;
    const rows = scroller.querySelectorAll('.agy-ml-line[data-idx]');
    const nowTime = getInterpolatedMusicTime();
    let didActivateNewRow = false;
    for (let i = 0; i < rows.length; i++) {
      const r = rows[i];
      const isAct = i === lyricsActiveIdx;
      const wasAct = r.classList.contains('is-active');
      if (isAct !== wasAct) r.classList.toggle('is-active', isAct);
      const isPast = lyricsActiveIdx >= 0 && i < lyricsActiveIdx;
      const isFuture = lyricsActiveIdx >= 0 && i > lyricsActiveIdx;
      if (r.classList.contains('is-past') !== isPast) r.classList.toggle('is-past', isPast);
      if (r.classList.contains('is-future') !== isFuture) r.classList.toggle('is-future', isFuture);
      if (isAct && lyricsLines[i]) {
        if (!wasAct) didActivateNewRow = true;
        const wInfo = getActiveLyricWordInfo(lyricsLines[i].text, i, nowTime);
        const mk = `${i}:${wInfo.activeWordIdx}:${wInfo.isLineFinished ? 'F' : 'A'}`;
        if (mk !== lastKaraokeModalKey || !wasAct) {
          lastKaraokeModalKey = mk;
          syncKaraokeWordsInPlace(r, lyricsLines[i].text, i, nowTime, null);
        }
      } else if (wasAct && lyricsLines[i]) {
        r.textContent = lyricsLines[i].text;
      }
    }
    if ((lineChanged || didActivateNewRow || forceScroll) && (!lyricsUserScrolled || forceScroll)) {
      scrollActiveLyricIntoView(true);
    }
  }

  function renderLyricsModalContent() {
    const modal = document.getElementById('antigravity-music-lyrics-modal');
    if (!modal || !musicLyricsOpen) return;

    const badge = modal.querySelector('#agy-ml-source-badge');
    if (badge) {
      badge.textContent = lyricsSource
        ? `Текст: ${lyricsSource}${lyricsMode === 'plain' ? ' · без таймкодов' : ''}`
        : 'YouTube Music';
    }

    const scroller = modal.querySelector('#agy-ml-lyrics-scroll');
    const syncPill = modal.querySelector('#agy-ml-sync-pill');
    if (!scroller) return;

    const sig = `${lyricsTrackKey}|${lyricsLoading}|${lyricsMode}|${lyricsLines.length}|${lyricsPlainLines.length}`;
    if (sig === lastLyricsRenderSig) {
      syncActiveLyricHighlight(false);
      return;
    }
    lastLyricsRenderSig = sig;
    if (syncPill) syncPill.style.display = (lyricsMode === 'synced' && lyricsUserScrolled) ? 'inline-flex' : 'none';

    if (!musicState.title) {
      scroller.innerHTML = `<div class="agy-ml-empty">${musicSvg('note', 34)}<div>Включите трек в YouTube Music, чтобы увидеть синхронный текст</div></div>`;
      return;
    }
    if (lyricsLoading) {
      scroller.innerHTML = `<div class="agy-ml-empty"><div class="agy-ml-spinner"></div><div>Поиск синхронного текста для «${musicEsc(musicState.title)}»...</div></div>`;
      return;
    }
    if (lyricsMode === 'synced' && lyricsLines.length > 0) {
      scroller.innerHTML = lyricsLines
        .map((ln, idx) => `<button type="button" class="agy-ml-line" data-idx="${idx}" data-time="${ln.time.toFixed(2)}">${musicEsc(ln.text)}</button>`)
        .join('');
      scroller.querySelectorAll('.agy-ml-line[data-idx]').forEach((btn) => {
        btn.onclick = () => {
          const targetSec = Math.max(0, Number(btn.getAttribute('data-time')) - lyricsOffsetSec);
          lyricsUserScrolled = false;
          if (syncPill) syncPill.style.display = 'none';
          commitMusicSeek(targetSec);
        };
      });
      syncActiveLyricHighlight(true);
      return;
    }
    if (lyricsMode === 'instrumental') {
      scroller.innerHTML = `<div class="agy-ml-empty">${musicSvg('note', 34)}<div>Инструментальный трек (без вокала)</div></div>`;
      return;
    }
    if (lyricsMode === 'plain' && lyricsPlainLines.length > 0) {
      scroller.innerHTML = lyricsPlainLines
        .map((ln) => `<div class="agy-ml-line is-plain">${musicEsc(ln)}</div>`)
        .join('');
      return;
    }
    scroller.innerHTML = `<div class="agy-ml-empty">
      ${musicSvg('lyrics', 30)}
      <div>Текст для «${musicEsc(musicState.title)}» не найден</div>
      <button type="button" class="agy-mh-tab" id="agy-ml-retry-btn">${musicSvg('refresh', 13)}<span>Повторить поиск</span></button>
    </div>`;
    const retryBtn = scroller.querySelector('#agy-ml-retry-btn');
    if (retryBtn) retryBtn.onclick = () => { void fetchLyricsForCurrentTrack(true); };
  }

  function updateLyricsModalControls() {
    const modal = document.getElementById('antigravity-music-lyrics-modal');
    if (!modal || !musicLyricsOpen) return;

    const isPlaying = Boolean(musicState.title && !musicState.paused);
    const bgBlur = modal.querySelector('#agy-ml-bg-blur');
    const artSlot = modal.querySelector('#agy-ml-art-slot');
    if (bgBlur) bgBlur.style.backgroundImage = musicState.artwork ? `url("${musicState.artwork}")` : 'none';
    if (artSlot && artSlot.dataset.art !== (musicState.artwork || '')) {
      artSlot.dataset.art = musicState.artwork || '';
      artSlot.innerHTML = musicState.artwork
        ? `<img class="agy-ml-art" src="${musicEsc(musicState.artwork)}" alt="">`
        : `<div class="agy-ml-art-placeholder">${musicSvg('note', 52)}</div>`;
    }
    const tEl = modal.querySelector('#agy-ml-title');
    const aEl = modal.querySelector('#agy-ml-artist');
    if (tEl) tEl.textContent = musicState.title || 'Нет активного трека';
    if (aEl) aEl.textContent = musicState.artist || 'YouTube Music';

    const playBtn = modal.querySelector('#agy-ml-play');
    if (playBtn) playBtn.innerHTML = isPlaying ? musicSvg('pause', 18) : musicSvg('play', 18);
    const likeBtn = modal.querySelector('#agy-ml-like');
    if (likeBtn) {
      const liked = musicState.liked === 'LIKE';
      likeBtn.classList.toggle('is-active', liked);
      likeBtn.innerHTML = liked ? musicSvg('heartFilled', 15) : musicSvg('heart', 15);
    }
    const shBtn = modal.querySelector('#agy-ml-shuffle');
    if (shBtn) shBtn.classList.toggle('is-active', Boolean(musicState.shuffle));
    const repBtn = modal.querySelector('#agy-ml-repeat');
    if (repBtn) repBtn.classList.toggle('is-active', musicState.repeat === 'ALL' || musicState.repeat === 'ONE');

    const cur = getInterpolatedMusicTime();
    const dur = musicState.duration || 0;
    const seekEl = modal.querySelector('#agy-ml-seek');
    if (seekEl && !musicSeekDragging) {
      seekEl.max = String(dur > 0 ? dur : 100);
      seekEl.value = String(dur > 0 ? Math.min(cur, dur) : 0);
      const pct = dur > 0 ? Math.max(0, Math.min(100, (cur / dur) * 100)) : 0;
      seekEl.style.setProperty('--agy-seek-pct', `${pct.toFixed(1)}%`);
    }
    const curEl = modal.querySelector('#agy-ml-cur');
    const durEl = modal.querySelector('#agy-ml-dur');
    if (curEl && !musicSeekDragging) curEl.textContent = formatMusicTime(cur);
    if (durEl) durEl.textContent = formatMusicTime(dur);

    const muteBtn = modal.querySelector('#agy-ml-mute');
    if (muteBtn) muteBtn.innerHTML = (musicState.muted || musicState.volume === 0) ? musicSvg('mute', 14) : musicSvg('volume', 14);
    const volEl = modal.querySelector('#agy-ml-vol');
    const volVal = modal.querySelector('#agy-ml-vol-val');
    if (volEl && !musicVolumeDragging) volEl.value = String(musicState.muted ? 0 : musicState.volume);
    if (volVal && !musicVolumeDragging) volVal.textContent = `${musicState.muted ? 0 : musicState.volume}%`;
  }

  function openMusicLyricsModal() {
    closeMusicPopover();
    closeMusicHub();
    const modal = ensureMusicLyricsModal();
    musicLyricsOpen = true;
    lyricsUserScrolled = false;
    lastLyricsRenderSig = '';
    modal.classList.add('is-open');
    updateLyricsModalControls();
    renderLyricsModalContent();
    ensureMusicSyncLoop();
  }

  function closeMusicLyricsModal() {
    musicLyricsOpen = false;
    const modal = document.getElementById('antigravity-music-lyrics-modal');
    if (modal) modal.classList.remove('is-open');
  }

  function ensureMusicSyncLoop() {
    const needLoop = Boolean(
      !document.hidden &&
      musicState.title &&
      !musicState.paused &&
      (lyricsMode === 'synced' || musicPopoverOpen || musicLyricsOpen)
    );
    if (!needLoop) {
      if (musicSyncRaf) {
        cancelAnimationFrame(musicSyncRaf);
        musicSyncRaf = 0;
      }
      return;
    }
    if (musicSyncRaf) return;
    let lastControlsTick = 0;
    const step = (ts) => {
      musicSyncRaf = 0;
      if (document.hidden || musicState.paused || !musicState.title) return;
      const t = getInterpolatedMusicTime();
      if (lyricsMode === 'synced') {
        const nextIdx = findActiveLyricIndex(t);
        if (nextIdx !== lyricsActiveIdx) {
          lyricsActiveIdx = nextIdx;
          lastKaraokeIslandKey = '';
          lastKaraokeModalKey = '';
          updateMusicIslandUi();
          if (musicPopoverOpen) updateMusicPopoverDynamic();
          if (musicLyricsOpen) syncActiveLyricHighlight(false, true);
        } else if (lyricsActiveIdx >= 0) {
          // 60fps silky in-place karaoke sweep
          updateMusicIslandUi();
          if (musicPopoverOpen) {
            const popLyr = document.getElementById('agy-mp-lyric-preview');
            const lineObj = lyricsLines[lyricsActiveIdx];
            if (popLyr && lineObj) {
              const wInfo = getActiveLyricWordInfo(lineObj.text, lyricsActiveIdx, t);
              if (wInfo.isInstrumentalBreak) {
                if (popLyr.dataset.lineIdx !== 'inst') updateMusicPopoverDynamic();
              } else if (popLyr.dataset.lineIdx === String(lyricsActiveIdx)) {
                syncKaraokeWordsInPlace(popLyr, lineObj.text, lyricsActiveIdx, t, null);
              } else {
                updateMusicPopoverDynamic();
              }
            }
          }
          if (musicLyricsOpen) syncActiveLyricHighlight(false, false);
        }
      }
      // Update seek bar & clock text at ~7 Hz (no need for 60fps range input writes)
      if (ts - lastControlsTick >= 140) {
        lastControlsTick = ts;
        if (musicPopoverOpen) updateMusicPopoverDynamic();
        if (musicLyricsOpen) updateLyricsModalControls();
      }
      if (!document.hidden && !musicState.paused && (lyricsMode === 'synced' || musicPopoverOpen || musicLyricsOpen)) {
        musicSyncRaf = requestAnimationFrame(step);
      }
    };
    musicSyncRaf = requestAnimationFrame(step);
  }

  let musicPollInFlight = false;
  async function pollMusicState() {
    if (musicPollInFlight || !musicWebviewEl || !musicWebviewReady) return;
    musicPollInFlight = true;
    try {
      const reqStartMs = performance.now();
      const next = await musicWebviewEl.executeJavaScript('window.__agyYtmApi ? window.__agyYtmApi.getState() : null');
      const reqEndMs = performance.now();
      // Estimate true timestamp midpoint of IPC round-trip so lyrics never lag behind audio!
      const estSampleMs = reqStartMs + Math.min(80, (reqEndMs - reqStartMs) * 0.5);
      if (next && typeof next === 'object') {
        const prevTrack = `${musicState.videoId || ''}||${musicState.artist}||${musicState.title}`;
        const prevSignedIn = musicState.signedIn;
        const prevPaused = musicState.paused;
        const nextTrackCand = `${next.videoId || ''}||${next.artist || ''}||${next.title || ''}`;
        const sameTrack = nextTrackCand === prevTrack;

        // Avoid visual jump-back during brief window while YTM applies seekTo
        const nowMs = performance.now();
        const rawCur = Number(next.currentTime) || 0;
        if (sameTrack && nowMs < musicSeekGuardUntil && Math.abs(rawCur - musicSeekTargetSec) > 3) {
          next.currentTime = musicState.currentTime;
        } else if (sameTrack && nowMs < musicSeekGuardUntil) {
          musicSeekGuardUntil = 0;
        }

        // Phase-locked monotonic clock: absorbs IPC round-trip jitter without backward word stutters
        const nextCur = Number(next.currentTime) || 0;
        if (!sameTrack || next.paused || prevPaused || !musicClockBaseMs) {
          musicClockBaseSec = nextCur;
          musicClockBaseMs = estSampleMs;
        } else {
          const dtBase = Math.max(0, (estSampleMs - musicClockBaseMs) / 1000);
          const predSec = musicClockBaseSec + Math.min(dtBase, 1.5);
          const drift = nextCur - predSec;
          if (Math.abs(drift) > 0.55) {
            // Real seek, buffer stall, or track restart — snap immediately
            musicClockBaseSec = nextCur;
            musicClockBaseMs = estSampleMs;
          } else if (drift < 0 && drift > -0.25) {
            // Tiny negative IPC jitter — keep monotonic clock instead of jumping backwards
            musicClockBaseSec = predSec;
            musicClockBaseMs = estSampleMs;
          } else {
            // Smoothly blend 30% of small drift
            musicClockBaseSec = predSec + drift * 0.30;
            musicClockBaseMs = estSampleMs;
          }
        }

        musicState = Object.assign({}, musicState, next, { polledAtMs: estSampleMs });
        if (next.signedIn) musicSessionSignedIn = true;
        const nextTrack = `${musicState.videoId || ''}||${musicState.artist}||${musicState.title}`;

        if (nextTrack !== prevTrack && musicState.title) {
          musicSeekGuardUntil = 0;
          lyricsOffsetSec = 0;
          lyricsRetryCount = 0;
          lastIslandDisplayKey = '';
          lastKaraokeIslandKey = '';
          lastKaraokeModalKey = '';
          lastPopoverTrackSig = '';
          const offEl = document.getElementById('agy-ml-off-val');
          if (offEl) offEl.textContent = '0.0s';
          void fetchLyricsForCurrentTrack(false);
        } else if (
          lyricsMode === 'none' &&
          !lyricsLoading &&
          musicState.title &&
          lyricsRetryCount < 2 &&
          ((musicState.artist && !lyricsFetchedArtist) || (Math.round(musicState.duration || 0) > 0 && Math.abs(Math.round(musicState.duration || 0) - lyricsFetchedDuration) > 5))
        ) {
          lyricsRetryCount++;
          void fetchLyricsForCurrentTrack(true);
        } else if (lyricsMode === 'none' && !lyricsLoading && musicState.nativeLyrics) {
          lyricsMode = 'plain';
          lyricsPlainLines = musicState.nativeLyrics.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
          lyricsSource = 'YouTube Music';
          lastLyricsRenderSig = '';
          renderLyricsModalContent();
        }

        if (lyricsMode === 'synced') {
          const idx = findActiveLyricIndex(getInterpolatedMusicTime());
          if (idx !== lyricsActiveIdx) {
            lyricsActiveIdx = idx;
            lastKaraokeIslandKey = '';
            lastKaraokeModalKey = '';
            syncActiveLyricHighlight(false, true);
          }
        }

        updateMusicIslandUi();
        if (musicPopoverOpen) updateMusicPopoverDynamic();
        if (musicLyricsOpen) updateLyricsModalControls();
        if (musicHubOpen) {
          updateHubActiveTab();
          if (prevSignedIn !== musicState.signedIn) updateHubAccountButton();
        }
        ensureMusicSyncLoop();
      }
    } catch (_) {
    } finally {
      musicPollInFlight = false;
    }
  }

  function startMusicPolling() {
    if (musicPollTimer) clearInterval(musicPollTimer);
    let tick = 0;
    musicPollTimer = setInterval(() => {
      tick++;
      const isPlaying = Boolean(musicState.title && !musicState.paused);
      if (isPlaying || musicState.title || musicHubOpen || musicPopoverOpen || musicLyricsOpen || (tick % 4 === 0)) {
        void pollMusicState();
      }
    }, 350);
  }

  let stylesModalOpen = false;

  function paletteSvg(size = 13) {
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex-shrink:0;display:inline-block;vertical-align:middle;"><circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/></svg>`;
  }

  async function selectThemePreset(themeId) {
    const preset = THEME_REGISTRY.find((t) => t.id === themeId) || THEME_REGISTRY[0];
    if (!preset) return;
    fxPrefs.activeThemeId = preset.id;
    applyDynamicPalette(preset.palette);
    applyLgGlassVars();
    saveFxPrefs();

    const inChat = Boolean(getConversationIdFromLocation());
    applyScrimStyle(inChat);
    void applyThemeToYtmWebview();

    // Switch wallpaper set cleanly to the active theme's curated scenes (instant crossfade, no AG restart!)
    await refreshWallpaperList(true);
    const pinned = getThemePinFile(inChat);
    let targetIdx = (pinned && wallpaperFiles.includes(pinned)) ? wallpaperFiles.indexOf(pinned) : -1;
    if (targetIdx < 0) {
      const defFile = inChat ? preset.defaultChatWp : preset.defaultHomeWp;
      if (defFile && wallpaperFiles.includes(defFile)) {
        targetIdx = wallpaperFiles.indexOf(defFile);
      } else {
        targetIdx = 0;
      }
    }
    if (wallpaperFiles.length > 0) {
      wallpaperIndex = Math.max(0, targetIdx);
      await showWallpaperAt(wallpaperIndex, { immediate: false, preserveTimer: true });
      updateWallpaperCtrlLabel(wallpaperFiles[wallpaperIndex]);
    }
    await ensureHomeWallpaper();
    void ensureTokenBar();
    updateSwarmCornerButton(lastStatsData);
    const curBox = findInputBox();
    if (curBox) {
      syncInputSurfaceTheme(curBox);
    }
    const sbBtn = document.getElementById('antigravity-styles-sidebar-btn');
    if (sbBtn) sbBtn.title = `Стили интерфейса (${preset.name})`;
    renderStylesModal();
  }

  function ensureStylesModal() {
    let modal = document.getElementById('antigravity-styles-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'antigravity-styles-modal';
      modal.setAttribute('role', 'dialog');
      modal.setAttribute('aria-label', 'Стили интерфейса Antigravity');
      modal.onclick = (e) => {
        if (e && e.target === modal) closeStylesModal();
      };
      modal.innerHTML = `<div class="agy-st-card" id="agy-st-card"></div>`;
      document.body.appendChild(modal);
    }
    return modal;
  }

  function renderStylesModal() {
    const modal = document.getElementById('antigravity-styles-modal');
    if (!modal || !stylesModalOpen) return;
    const card = modal.querySelector('#agy-st-card');
    if (!card) return;

    const activePreset = getActiveThemePreset();
    const isLg = isLiquidGlassTheme();
    const curGreeting = normalizeGreetingMode(fxPrefs.greetingMode);
    const curScrim = (typeof fxPrefs.scrimOpacity === 'number' && !Number.isNaN(fxPrefs.scrimOpacity)) ? fxPrefs.scrimOpacity : 100;

    const greetingOpts = [
      { key: 'top', label: 'Выше' },
      { key: 'center', label: 'Центр' },
      { key: 'bottom', label: 'Ниже' },
      { key: 'hidden', label: 'Скрыть' }
    ];
    const greetingHtml = greetingOpts.map((opt) =>
      `<button type="button" class="agy-mh-tab${curGreeting === opt.key ? ' is-active' : ''}" data-st-greeting="${opt.key}" style="height:24px;padding:0 9px;font-size:11px;">${opt.label}</button>`
    ).join('');

    const themeCardsHtml = THEME_REGISTRY.map((t) => {
      const isActive = t.id === activePreset.id;
      const swatchesHtml = (t.swatches || []).map((c) => `<span class="agy-st-swatch" style="background:${musicEsc(c)};"></span>`).join('');
      return `
        <button type="button" class="agy-st-theme-btn${isActive ? ' is-active' : ''}" data-theme-id="${musicEsc(t.id)}">
          <div class="agy-st-theme-preview" style="background:${musicEsc(t.previewBg)};">
            <div class="agy-st-swatches">${swatchesHtml}</div>
            ${isActive ? '<span class="agy-st-active-pill">Активен</span>' : ''}
          </div>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;">
            <span style="font-size:13.5px;font-weight:700;color:#f8fbff;">${musicEsc(t.name)}</span>
            <span class="agy-mono" style="font-size:10px;color:var(--agy-text-muted);">${musicEsc(t.badge || '')}</span>
          </div>
          <div style="font-size:11px;line-height:1.35;color:var(--agy-text-muted);">${musicEsc(t.subtitle || '')}</div>
        </button>
      `;
    }).join('');

    const wpCounterLabel = wallpaperFiles.length > 0
      ? `${Math.min(wallpaperIndex + 1, wallpaperFiles.length)}/${wallpaperFiles.length}`
      : '0';

    let settingsBodyHtml = '';
    if (isLg) {
      const curWpFile = wallpaperFiles[wallpaperIndex] || '';
      const lgScrim = (typeof fxPrefs.lgScrimOpacity === 'number' && !Number.isNaN(fxPrefs.lgScrimOpacity)) ? fxPrefs.lgScrimOpacity : 10;
      const lgAlpha = (typeof fxPrefs.lgGlassAlpha === 'number' && !Number.isNaN(fxPrefs.lgGlassAlpha)) ? fxPrefs.lgGlassAlpha : 16;
      const lgMsg = (typeof fxPrefs.lgMessageOpacity === 'number' && !Number.isNaN(fxPrefs.lgMessageOpacity)) ? fxPrefs.lgMessageOpacity : 85;
      const lgBlur = (typeof fxPrefs.lgGlassBlur === 'number' && !Number.isNaN(fxPrefs.lgGlassBlur)) ? fxPrefs.lgGlassBlur : 14;
      const lgScale = (typeof fxPrefs.lgBgScale === 'number' && !Number.isNaN(fxPrefs.lgBgScale)) ? fxPrefs.lgBgScale : 100;
      const lgOx = (typeof fxPrefs.lgBgOffsetX === 'number' && !Number.isNaN(fxPrefs.lgBgOffsetX)) ? fxPrefs.lgBgOffsetX : 0;
      const lgOy = (typeof fxPrefs.lgBgOffsetY === 'number' && !Number.isNaN(fxPrefs.lgBgOffsetY)) ? fxPrefs.lgBgOffsetY : 0;
      const curPMode = (typeof fxPrefs.lgParticleMode === 'string' && fxPrefs.lgParticleMode) ? fxPrefs.lgParticleMode : 'auto';

      const availablePresets = LG_SCENE_PRESETS.filter((p) => wallpaperFiles.includes(p.file));
      const presetsToShow = availablePresets.length > 0 ? availablePresets : LG_SCENE_PRESETS;
      const presetsHtml = presetsToShow.map((sc) => {
        const isOn = curWpFile === sc.file;
        return `
          <button type="button" class="agy-lg-preset-btn${isOn ? ' is-active' : ''}" data-lg-scene="${musicEsc(sc.file)}">
            <span class="agy-lg-preset-orb" style="background:${musicEsc(sc.orbBg)};--agy-orb-dot:${musicEsc(sc.accent)};"></span>
            <span style="min-width:0;flex:1;">
              <div class="agy-lg-preset-name" style="color:${isOn ? '#ffffff' : musicEsc(sc.accent)};">${musicEsc(sc.name)}</div>
              <div class="agy-lg-preset-desc">${musicEsc(sc.desc)}</div>
            </span>
          </button>
        `;
      }).join('');

      const pModeOpts = [
        { key: 'auto', label: 'Авто' },
        { key: 'snow', label: 'Снег' },
        { key: 'bubbles', label: 'Пузыри' },
        { key: 'rain', label: 'Дождь' },
        { key: 'bokeh', label: 'Блики' }
      ];
      const pModeHtml = pModeOpts.map((opt) =>
        `<button type="button" class="agy-mh-tab${curPMode === opt.key ? ' is-active' : ''}" data-lg-pmode="${opt.key}" style="height:24px;padding:0 9px;font-size:11px;">${opt.label}</button>`
      ).join('');

      const lgSwitchDefs = [
        { key: 'lgParticles', label: 'Живые частицы (снег / пузыри / дождь)' },
        { key: 'lgSnowdrift', label: 'Сугроб на панели ввода (зима)' },
        { key: 'parallax', label: 'Живая камера + параллакс' }
      ];
      const switchesHtml = lgSwitchDefs.map((sw) => {
        const on = Boolean(fxPrefs[sw.key]);
        return `
          <button type="button" class="agy-lg-switch-row${on ? ' is-on' : ''}" data-st-fx="${sw.key}" aria-pressed="${on ? 'true' : 'false'}">
            <span>${sw.label}</span>
            <span class="agy-lg-switch" aria-hidden="true"></span>
          </button>
        `;
      }).join('');

      const pctOf = (v, mn, mx) => mx > mn ? Math.max(0, Math.min(100, ((v - mn) / (mx - mn)) * 100)).toFixed(1) : '0';

      settingsBodyHtml = `
        <div class="agy-st-section-lbl">Темы и пресеты (${presetsToShow.length})</div>
        <div class="agy-lg-preset-grid">${presetsHtml}</div>
        <div class="agy-st-section-lbl">Настройки стекла и фона</div>
        <div class="agy-st-panel-box">
          <div class="agy-lg-slider-block">
            <div class="agy-lg-slider-head">
              <span>Затемнение фона</span>
              <span class="agy-lg-val-badge" id="agy-lg-scrim-val">${lgScrim}%</span>
            </div>
            <input type="range" class="agy-wp-slider" id="agy-lg-scrim" min="0" max="100" step="2" value="${lgScrim}" style="--agy-slider-pct:${pctOf(lgScrim, 0, 100)}%;" aria-label="Затемнение фона">
          </div>
          <div class="agy-lg-slider-block">
            <div class="agy-lg-slider-head">
              <span>Прозрачность стекла (панели и инпут)</span>
              <span class="agy-lg-val-badge" id="agy-lg-alpha-val">${lgAlpha}%</span>
            </div>
            <input type="range" class="agy-wp-slider" id="agy-lg-alpha" min="0" max="100" step="2" value="${lgAlpha}" style="--agy-slider-pct:${pctOf(lgAlpha, 0, 100)}%;" aria-label="Прозрачность стекла">
          </div>
          <div class="agy-lg-slider-block">
            <div class="agy-lg-slider-head">
              <span>Прозрачность сообщений</span>
              <span class="agy-lg-val-badge" id="agy-lg-msg-val">${lgMsg}%</span>
            </div>
            <input type="range" class="agy-wp-slider" id="agy-lg-msg" min="20" max="100" step="5" value="${lgMsg}" style="--agy-slider-pct:${pctOf(lgMsg, 20, 100)}%;" aria-label="Прозрачность сообщений">
          </div>
          <div class="agy-lg-slider-block">
            <div class="agy-lg-slider-head">
              <span>Размытие стекла (Blur)</span>
              <span class="agy-lg-val-badge" id="agy-lg-blur-val">${lgBlur}px</span>
            </div>
            <input type="range" class="agy-wp-slider" id="agy-lg-blur" min="0" max="36" step="1" value="${lgBlur}" style="--agy-slider-pct:${pctOf(lgBlur, 0, 36)}%;" aria-label="Размытие стекла">
          </div>
          <div class="agy-lg-slider-block">
            <div class="agy-lg-slider-head">
              <span>Масштаб фона</span>
              <span class="agy-lg-val-badge" id="agy-lg-scale-val">${lgScale}%</span>
            </div>
            <input type="range" class="agy-wp-slider" id="agy-lg-scale" min="100" max="150" step="2" value="${lgScale}" style="--agy-slider-pct:${pctOf(lgScale, 100, 150)}%;" aria-label="Масштаб фона">
          </div>
          <div class="agy-lg-slider-block">
            <div class="agy-lg-slider-head">
              <span>Сдвиг фона X / Y</span>
              <span class="agy-lg-val-badge" id="agy-lg-offset-val">${lgOx}% / ${lgOy}%</span>
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
              <input type="range" class="agy-wp-slider" id="agy-lg-ox" min="-50" max="50" step="2" value="${lgOx}" style="--agy-slider-pct:${pctOf(lgOx, -50, 50)}%;" aria-label="Сдвиг фона X">
              <input type="range" class="agy-wp-slider" id="agy-lg-oy" min="-50" max="50" step="2" value="${lgOy}" style="--agy-slider-pct:${pctOf(lgOy, -50, 50)}%;" aria-label="Сдвиг фона Y">
            </div>
          </div>
          <div class="agy-st-row" style="padding-top:4px;border-top:1px solid rgba(255,255,255,0.07);">
            <span style="color:var(--agy-text-muted);">Эффект частиц</span>
            <div class="agy-st-chips">${pModeHtml}</div>
          </div>
          <div class="agy-st-row">
            <span style="color:var(--agy-text-muted);">Приветствие</span>
            <div class="agy-st-chips">${greetingHtml}</div>
          </div>
          <div style="border-top:1px solid rgba(255,255,255,0.07);padding-top:4px;">${switchesHtml}</div>
        </div>
      `;
    } else {
      const fxItems = [
        { key: 'particles', label: 'Частицы' },
        { key: 'crt', label: 'CRT и глитч (Home)' },
        { key: 'parallax', label: 'Живая камера + параллакс' },
        { key: 'spotlight', label: 'Тёплый спотлайт' },
        { key: 'vhsSwitch', label: 'VHS-переключение' }
      ];
      const fxHtml = fxItems.map((item) => {
        const on = Boolean(fxPrefs[item.key]);
        return `
          <button type="button" class="agy-st-fx-btn${on ? ' is-on' : ''}" data-st-fx="${item.key}" aria-pressed="${on ? 'true' : 'false'}">
            <span>${item.label}</span>
            <span class="agy-st-fx-tag">${on ? 'ON' : 'OFF'}</span>
          </button>
        `;
      }).join('');
      settingsBodyHtml = `
        <div class="agy-st-section-lbl">Настройки стиля ${musicEsc(activePreset.name)}</div>
        <div class="agy-st-panel-box">
          <div class="agy-st-row">
            <span style="color:var(--agy-text-muted);">Приветствие</span>
            <div class="agy-st-chips">${greetingHtml}</div>
          </div>
          <div class="agy-st-row">
            <span style="color:var(--agy-text-muted);">Затемнение фона</span>
            <div style="display:flex;align-items:center;gap:8px;flex:1;max-width:230px;">
              <input type="range" class="agy-wp-slider" id="agy-st-scrim" min="0" max="100" step="5" value="${curScrim}" style="--agy-slider-pct:${curScrim}%;" aria-label="Затемнение фона">
              <span class="agy-mono" id="agy-st-scrim-val" style="font-size:11px;min-width:34px;text-align:right;color:var(--agy-text-muted);">${curScrim}%</span>
            </div>
          </div>
          <div class="agy-st-fx-grid">${fxHtml}</div>
        </div>
      `;
    }

    card.innerHTML = `
      <div class="agy-st-head">
        <div class="agy-st-title">
          ${paletteSvg(16)}
          <span>Стили интерфейса</span>
          <span class="agy-st-active-pill">${musicEsc(activePreset.name)}</span>
        </div>
        <button type="button" class="agy-mh-tab is-icon" id="agy-st-close" title="Закрыть (Esc)">${musicSvg('close', 14)}</button>
      </div>
      <div class="agy-st-section-lbl">Темы оформления (${THEME_REGISTRY.length})</div>
      <div class="agy-st-grid">
        ${themeCardsHtml}
      </div>
      ${settingsBodyHtml}
      <div class="agy-st-foot">
        <div class="agy-mh-group">
          <button type="button" class="agy-mh-tab" id="agy-st-open-wp">${agyIcon('pin', 12)}<span>Обои (${wpCounterLabel})</span></button>
          <button type="button" class="agy-mh-tab" id="agy-st-open-wp-dir">${agyIcon('folder', 12)}<span>Папка</span></button>
        </div>
        <button type="button" class="agy-mh-tab is-accent" id="agy-st-done">Готово</button>
      </div>
    `;

    card.querySelector('#agy-st-close').onclick = () => closeStylesModal();
    const doneBtn = card.querySelector('#agy-st-done');
    if (doneBtn) doneBtn.onclick = () => closeStylesModal();
    card.querySelectorAll('[data-theme-id]').forEach((btn) => {
      btn.onclick = () => selectThemePreset(btn.getAttribute('data-theme-id'));
    });
    card.querySelectorAll('[data-st-greeting]').forEach((btn) => {
      btn.onclick = () => {
        fxPrefs.greetingMode = normalizeGreetingMode(btn.getAttribute('data-st-greeting'));
        saveFxPrefs();
        const curBox = findInputBox();
        const curStage = curBox ? findMainStage(curBox) : null;
        ensureHomeGreetingTheme(curStage, curBox, Boolean(getConversationIdFromLocation()));
        renderStylesModal();
      };
    });
    card.querySelectorAll('[data-st-fx]').forEach((btn) => {
      btn.onclick = () => {
        const key = btn.getAttribute('data-st-fx');
        if (!key) return;
        fxPrefs[key] = !fxPrefs[key];
        saveFxPrefs();
        ensureHomeWallpaper();
        const curBox = findInputBox();
        if (curBox) {
          const surf = curBox.querySelector && curBox.querySelector('.agy-milk-input-surface');
          syncLgComposerSnowdrift(surf || curBox);
        }
        renderStylesModal();
      };
    });

    if (isLg) {
      card.querySelectorAll('[data-lg-scene]').forEach((btn) => {
        btn.onclick = async () => {
          const file = btn.getAttribute('data-lg-scene');
          if (!file) return;
          await refreshWallpaperList(false);
          const idx = wallpaperFiles.indexOf(file);
          if (idx >= 0) {
            // Update active Liquid Glass pin if currently pinned so the chosen scene sticks
            const liveInChat = Boolean(getConversationIdFromLocation());
            if (getThemePinFile(liveInChat)) setThemePinFile(liveInChat, file);
            fxPrefs.lgParticleMode = 'auto';
            saveFxPrefs();
            await showWallpaperAt(idx, { immediate: false, preserveTimer: true });
            const layer = document.getElementById('antigravity-wallpaper-layer');
            syncHomeAtmosphereFx(!isAppInactive(), !liveInChat && !isAppInactive(), layer);
            renderStylesModal();
          }
        };
      });
      card.querySelectorAll('[data-lg-pmode]').forEach((btn) => {
        btn.onclick = () => {
          const mode = btn.getAttribute('data-lg-pmode') || 'auto';
          fxPrefs.lgParticleMode = mode;
          fxPrefs.lgParticles = true;
          saveFxPrefs();
          const curBox = findInputBox();
          if (curBox) {
            const surf = curBox.querySelector && curBox.querySelector('.agy-milk-input-surface');
            syncLgComposerSnowdrift(surf || curBox);
          }
          const layer = document.getElementById('antigravity-wallpaper-layer');
          syncHomeAtmosphereFx(!isAppInactive(), !Boolean(getConversationIdFromLocation()) && !isAppInactive(), layer);
          renderStylesModal();
        };
      });

      const wireLgRange = (elId, valId, prefKey, min, max, unit, onLive) => {
        const el = card.querySelector(elId);
        const vEl = valId ? card.querySelector(valId) : null;
        if (!el) return;
        el.oninput = () => {
          const nextV = Math.max(min, Math.min(max, parseInt(el.value, 10) || 0));
          fxPrefs[prefKey] = nextV;
          const pct = max > min ? ((nextV - min) / (max - min)) * 100 : 0;
          el.style.setProperty('--agy-slider-pct', `${pct.toFixed(1)}%`);
          if (vEl) vEl.textContent = `${nextV}${unit}`;
          if (onLive) onLive(nextV);
        };
        el.onchange = () => saveFxPrefs();
      };

      wireLgRange('#agy-lg-scrim', '#agy-lg-scrim-val', 'lgScrimOpacity', 0, 100, '%', () => {
        applyScrimStyle(Boolean(getConversationIdFromLocation()));
      });
      wireLgRange('#agy-lg-alpha', '#agy-lg-alpha-val', 'lgGlassAlpha', 0, 100, '%', () => {
        applyLgGlassVars();
      });
      wireLgRange('#agy-lg-msg', '#agy-lg-msg-val', 'lgMessageOpacity', 20, 100, '%', () => {
        applyLgGlassVars();
        applyScrimStyle(Boolean(getConversationIdFromLocation()));
      });
      wireLgRange('#agy-lg-blur', '#agy-lg-blur-val', 'lgGlassBlur', 0, 36, 'px', () => {
        applyLgGlassVars();
      });
      wireLgRange('#agy-lg-scale', '#agy-lg-scale-val', 'lgBgScale', 100, 150, '%', () => {
        applyLgGlassVars();
        const layer = document.getElementById('antigravity-wallpaper-layer');
        syncHomeAtmosphereFx(!isAppInactive(), !Boolean(getConversationIdFromLocation()) && !isAppInactive(), layer);
      });
      const syncOffsetBadge = () => {
        const badge = card.querySelector('#agy-lg-offset-val');
        if (badge) badge.textContent = `${fxPrefs.lgBgOffsetX || 0}% / ${fxPrefs.lgBgOffsetY || 0}%`;
        applyLgGlassVars();
        const layer = document.getElementById('antigravity-wallpaper-layer');
        syncHomeAtmosphereFx(!isAppInactive(), !Boolean(getConversationIdFromLocation()) && !isAppInactive(), layer);
      };
      wireLgRange('#agy-lg-ox', null, 'lgBgOffsetX', -50, 50, '%', syncOffsetBadge);
      wireLgRange('#agy-lg-oy', null, 'lgBgOffsetY', -50, 50, '%', syncOffsetBadge);
    } else {
      const scrimEl = card.querySelector('#agy-st-scrim');
      const scrimVal = card.querySelector('#agy-st-scrim-val');
      if (scrimEl) {
        scrimEl.oninput = () => {
          const nextVal = Math.max(0, Math.min(100, parseInt(scrimEl.value, 10) || 0));
          fxPrefs.scrimOpacity = nextVal;
          scrimEl.style.setProperty('--agy-slider-pct', `${nextVal}%`);
          if (scrimVal) scrimVal.textContent = `${nextVal}%`;
          applyScrimStyle(Boolean(getConversationIdFromLocation()));
        };
        scrimEl.onchange = () => saveFxPrefs();
      }
    }

    card.querySelector('#agy-st-open-wp').onclick = () => {
      closeStylesModal();
      const curBox = findInputBox();
      const curStage = curBox ? findMainStage(curBox) : null;
      if (curStage) openWallpaperMenu(curStage, false);
    };
    card.querySelector('#agy-st-open-wp-dir').onclick = () => {
      if (window.antigravityTokenBridge && typeof window.antigravityTokenBridge.openWallpapersDir === 'function') {
        window.antigravityTokenBridge.openWallpapersDir().catch(() => {});
      }
    };
  }

  function openStylesModal() {
    closeMusicPopover();
    closeMusicHub();
    closeMusicLyricsModal();
    const modal = ensureStylesModal();
    stylesModalOpen = true;
    modal.classList.add('is-open');
    const sbBtn = document.getElementById('antigravity-styles-sidebar-btn');
    if (sbBtn) sbBtn.classList.add('is-open');
    renderStylesModal();
  }

  function closeStylesModal() {
    stylesModalOpen = false;
    const modal = document.getElementById('antigravity-styles-modal');
    if (modal) modal.classList.remove('is-open');
    const sbBtn = document.getElementById('antigravity-styles-sidebar-btn');
    if (sbBtn) sbBtn.classList.remove('is-open');
  }

  function findSidebarSettingsButton(sidebarEl) {
    if (!sidebarEl || typeof sidebarEl.querySelectorAll !== 'function') return null;
    let best = null;
    let bestBottom = -1;
    const candidates = sidebarEl.querySelectorAll('button, a, [role="button"]');
    for (const el of candidates) {
      if (!el || isModOwnedNode(el)) continue;
      if (el.closest && el.closest('#antigravity-music-sidebar-btn, #antigravity-styles-sidebar-btn')) continue;
      const aria = (el.getAttribute && (el.getAttribute('aria-label') || el.getAttribute('title') || '')) || '';
      const href = (el.getAttribute && el.getAttribute('href')) || '';
      const txt = (el.textContent || '').replace(/\s+/g, ' ').trim().toLowerCase();
      const isSettings = (
        txt === 'settings' ||
        txt === 'настройки' ||
        /settings|настройк/i.test(aria) ||
        /settings/i.test(href)
      );
      if (!isSettings) continue;
      const rect = typeof el.getBoundingClientRect === 'function' ? el.getBoundingClientRect() : null;
      if (!rect || rect.width < 20 || rect.height < 14) continue;
      if (rect.bottom >= bestBottom) {
        bestBottom = rect.bottom;
        best = el;
      }
    }
    return best;
  }

  function ensureMusicSidebarButton(sidebarEl) {
    if (!sidebarEl || !sidebarEl.isConnected) return;

    const settingsBtn = findSidebarSettingsButton(sidebarEl);

    // 1. Mount "Styles" button directly next to "Settings" on the bottom row
    let stylesBtn = document.getElementById('antigravity-styles-sidebar-btn');
    if (!stylesBtn) {
      stylesBtn = document.createElement('button');
      stylesBtn.id = 'antigravity-styles-sidebar-btn';
      stylesBtn.type = 'button';
      stylesBtn.setAttribute('aria-label', 'Открыть стили интерфейса');
      stylesBtn.title = 'Стили интерфейса (MilkUI)';
      stylesBtn.innerHTML = `${paletteSvg(13)}<span>Styles</span>`;
      stylesBtn.onclick = (e) => {
        if (e && e.stopPropagation) e.stopPropagation();
        if (stylesModalOpen) closeStylesModal();
        else openStylesModal();
      };
    }

    if (settingsBtn && settingsBtn.parentElement && sidebarEl.contains(settingsBtn)) {
      const settingsRow = settingsBtn.parentElement;
      const srRect = typeof settingsRow.getBoundingClientRect === 'function' ? settingsRow.getBoundingClientRect() : null;
      const isCompactFooterRow = Boolean(settingsRow && settingsRow !== sidebarEl && srRect && srRect.height > 0 && srRect.height <= 72);
      if (isCompactFooterRow) {
        settingsRow.classList.add('agy-milk-sidebar-footer-row');
        settingsBtn.classList.add('agy-milk-sidebar-settings-btn');
        if (stylesBtn.parentElement !== settingsRow) {
          settingsRow.appendChild(stylesBtn);
        }
      } else if (stylesBtn.parentElement !== settingsRow) {
        stylesBtn.style.width = 'calc(100% - 16px)';
        stylesBtn.style.margin = '4px 8px 6px';
        settingsRow.insertBefore(stylesBtn, settingsBtn);
      }
    }

    // 2. Mount "Музыка" button pinned cleanly right above the Settings/Styles footer
    let musicBtn = document.getElementById('antigravity-music-sidebar-btn');
    if (!musicBtn) {
      musicBtn = document.createElement('button');
      musicBtn.id = 'antigravity-music-sidebar-btn';
      musicBtn.type = 'button';
      musicBtn.setAttribute('aria-label', 'Открыть YouTube Music');
      musicBtn.innerHTML = `
        <span class="agy-msb-left">
          ${musicSvg('note', 14)}
          <span style="display:flex;flex-direction:column;align-items:flex-start;min-width:0;line-height:1.2;">
            <span>Музыка</span>
            <span class="agy-msb-sub">YouTube Music</span>
          </span>
        </span>
        <span class="agy-mi-eq" aria-hidden="true"><span></span><span></span><span></span></span>
      `;
      musicBtn.onclick = (e) => {
        if (e && e.stopPropagation) e.stopPropagation();
        if (musicHubOpen) closeMusicHub();
        else openMusicHub('home');
      };
    }

    if (!musicBtn.parentElement || !sidebarEl.contains(musicBtn)) {
      try {
        if (settingsBtn && sidebarEl.contains(settingsBtn)) {
          let footerBar = settingsBtn.parentElement || settingsBtn;
          while (footerBar && footerBar.parentElement && footerBar.parentElement !== sidebarEl) {
            const pr = footerBar.parentElement.getBoundingClientRect ? footerBar.parentElement.getBoundingClientRect() : null;
            if (!pr || pr.height > 76) break;
            footerBar = footerBar.parentElement;
          }
          if (footerBar && footerBar.parentElement && sidebarEl.contains(footerBar)) {
            footerBar.parentElement.insertBefore(musicBtn, footerBar);
          } else {
            sidebarEl.appendChild(musicBtn);
          }
        } else {
          sidebarEl.appendChild(musicBtn);
        }
      } catch (_) {
        try { sidebarEl.appendChild(musicBtn); } catch (__) {}
      }
    }
    updateMusicIslandUi();
  }

  function initMilkMusicSystem() {
    ensureMusicIsland();
    if (milkSidebarEl) ensureMusicSidebarButton(milkSidebarEl);

    if (!musicOutsideClickHandler) {
      musicOutsideClickHandler = (e) => {
        if (!musicPopoverOpen) return;
        const t = e && e.target;
        const pop = document.getElementById('antigravity-music-popover');
        const isl = document.getElementById('antigravity-music-island');
        const insidePop = Boolean(t && pop && pop.contains && pop.contains(t));
        const insideIsl = Boolean(t && isl && isl.contains && isl.contains(t));
        if (!insidePop && !insideIsl) {
          closeMusicPopover();
        }
      };
      document.addEventListener('mousedown', musicOutsideClickHandler, true);
    }

    if (!musicKeydownHandler) {
      musicKeydownHandler = (e) => {
        if (!e || e.key !== 'Escape') return;
        if (stylesModalOpen) {
          e.preventDefault();
          e.stopPropagation();
          closeStylesModal();
        } else if (musicAuthModalOpen) {
          e.preventDefault();
          e.stopPropagation();
          closeMusicAuthModal();
        } else if (musicLyricsOpen) {
          e.preventDefault();
          e.stopPropagation();
          closeMusicLyricsModal();
        } else if (musicPopoverOpen) {
          e.preventDefault();
          e.stopPropagation();
          closeMusicPopover();
        } else if (musicHubOpen) {
          e.preventDefault();
          e.stopPropagation();
          closeMusicHub();
        }
      };
      document.addEventListener('keydown', musicKeydownHandler, true);
    }

    window.__antigravity_music_cleanup = () => {
      if (musicPollTimer) { clearInterval(musicPollTimer); musicPollTimer = null; }
      if (musicSyncRaf) { cancelAnimationFrame(musicSyncRaf); musicSyncRaf = 0; }
      if (lyricsRetryTimer) { clearTimeout(lyricsRetryTimer); lyricsRetryTimer = 0; }
      if (musicOutsideClickHandler) {
        document.removeEventListener('mousedown', musicOutsideClickHandler, true);
        musicOutsideClickHandler = null;
      }
      if (musicKeydownHandler) {
        document.removeEventListener('keydown', musicKeydownHandler, true);
        musicKeydownHandler = null;
      }
      musicWebviewEl = null;
      musicWebviewReady = false;
    };
  }

  function initAll() {
    isWindowBlurred = typeof document.hasFocus === 'function' ? !document.hasFocus() : false;
    window.__antigravity_visibility_handler = () => {
      if (document.hidden) {
        stopHomeAtmosphereFx(false, false);
        ensureMusicSyncLoop();
      } else {
        ensureTokenBar();
        ensureHomeWallpaper();
        ensureMusicSyncLoop();
      }
    };
    window.__antigravity_blur_handler = () => {
      if (typeof document.hasFocus === 'function' && document.hasFocus()) return;
      isWindowBlurred = true;
      const layer = document.getElementById('antigravity-wallpaper-layer');
      if (layer && layer.classList) layer.classList.add('agy-wp-sleeping');
      stopHomeAtmosphereFx(false, !document.hidden);
    };
    window.__antigravity_focus_handler = () => {
      isWindowBlurred = false;
      const layer = document.getElementById('antigravity-wallpaper-layer');
      if (layer && layer.classList) layer.classList.remove('agy-wp-sleeping');
      if (!document.hidden) {
        ensureTokenBar();
        ensureHomeWallpaper();
      }
    };
    document.addEventListener('visibilitychange', window.__antigravity_visibility_handler);
    window.addEventListener('blur', window.__antigravity_blur_handler);
    window.addEventListener('focus', window.__antigravity_focus_handler);
    window.__antigravity_stats_interval = setInterval(() => {
      ensureTokenBar();
      const curBox = findInputBox();
      ensureOverviewPanelTheme(curBox ? findMainStage(curBox) : null, curBox);
    }, 1000);
    window.__antigravity_wallpaper_timer = setInterval(ensureHomeWallpaper, 3000);
    if (typeof MutationObserver === 'function' && document.body) {
      try {
        const obs = new MutationObserver((mutations) => {
          let added = false;
          let holeChanged = false;
          for (let i = 0; i < mutations.length; i++) {
            const m = mutations[i];
            if (m.type === 'attributes' && m.attributeName === 'data-browser-hole') {
              holeChanged = true;
              continue;
            }
            if (m.removedNodes && m.removedNodes.length > 0) {
              for (let j = 0; j < m.removedNodes.length; j++) {
                const rn = m.removedNodes[j];
                if (rn && rn.nodeType === 1 && ((rn.hasAttribute && rn.hasAttribute('data-browser-hole')) || (rn.querySelector && rn.querySelector('[data-browser-hole]')))) {
                  holeChanged = true;
                  break;
                }
              }
            }
            if (m.addedNodes && m.addedNodes.length > 0) {
              for (let j = 0; j < m.addedNodes.length; j++) {
                const n = m.addedNodes[j];
                if (n && n.nodeType === 1 && !isModOwnedNode(n)) {
                  if ((n.hasAttribute && n.hasAttribute('data-browser-hole')) || (n.querySelector && n.querySelector('[data-browser-hole]'))) {
                    holeChanged = true;
                  }
                  added = true;
                  break;
                }
              }
            }
          }
          if (holeChanged) {
            syncBrowserHoleCutout();
          }
          if (!added && !holeChanged) return;
          if (added && isLiquidGlassTheme() && typeof requestAnimationFrame === 'function') {
            requestAnimationFrame(syncLgFloatingPopovers);
          }
          if (window.__antigravity_overview_debounce) clearTimeout(window.__antigravity_overview_debounce);
          window.__antigravity_overview_debounce = setTimeout(() => {
            window.__antigravity_overview_debounce = 0;
            const curBox = findInputBox();
            const curStage = curBox ? findMainStage(curBox) : null;
            ensureOverviewPanelTheme(curStage, curBox);
            if (curStage) syncSidePanelTheme(curStage);
            syncBrowserHoleCutout();
            syncWindowControlButtons();
            if (curBox) syncComposerSendButtons(curBox);
            if (isLiquidGlassTheme() && curStage) {
              syncLgFloatingPopovers();
              let needsLgResync = Boolean(curStage.classList && !curStage.classList.contains('agy-lg-transparent-shell'));
              if (!needsLgResync) {
                for (const n of lgTransparentAncestors) {
                  if (n && n.isConnected && n.classList && !n.classList.contains('agy-lg-transparent-shell')) {
                    needsLgResync = true;
                    break;
                  }
                }
              }
              if (needsLgResync) {
                syncLgTransparentAncestors(curStage, milkSidebarEl, milkHeaderEls);
                if (curBox) clearLargeOpaqueBackdrops(curStage, curBox);
              }
              if (Array.isArray(milkBackdropNodes) && milkBackdropNodes.length > 0) {
                for (let k = 0; k < milkBackdropNodes.length; k++) {
                  if (milkBackdropNodes[k] && milkBackdropNodes[k].isConnected) {
                    syncLgUserPromptBubbles(milkBackdropNodes[k]);
                  }
                }
              }
            } else if (!isLiquidGlassTheme() && Array.isArray(milkBackdropNodes) && milkBackdropNodes.length > 0) {
              for (let k = 0; k < milkBackdropNodes.length; k++) {
                if (milkBackdropNodes[k] && milkBackdropNodes[k].isConnected) {
                  normalizeMilkCodeBlocks(milkBackdropNodes[k]);
                }
              }
            }
          }, 60);
        });
        obs.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-browser-hole'] });
        window.__antigravity_overview_observer = obs;
      } catch (_) {}
    }
    ensureTokenBar();
    ensureHomeWallpaper();
    const initBox = findInputBox();
    ensureOverviewPanelTheme(initBox ? findMainStage(initBox) : null, initBox);
    initMilkMusicSystem();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAll);
  } else {
    initAll();
  }
})();
