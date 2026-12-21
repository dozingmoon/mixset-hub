import { SHOWS, GENRES } from './data/shows.js';

const AUDIO_CACHE = 'mixset-audio-v1';
const LS_FAVS = 'mixset_favs_v1';
const LS_RSS_CACHE = 'mixset_rss_cache_v1';
const LS_OFFLINE_META = 'mixset_offline_meta_v1';
const LS_RESUME = 'mixset_resume_v1';
const LS_CUSTOM_TL = 'mixset_custom_tl_v1';
const LS_PROXY = 'mixset_cors_proxy_v1';

// State
const state = {
  view: 'all',
  genre: 'all',
  search: '',
  selectedShowId: null,
  favorites: new Set(JSON.parse(localStorage.getItem(LS_FAVS) || '[]')),
  offlineMeta: JSON.parse(localStorage.getItem(LS_OFFLINE_META) || '{}'),
  resumeMap: JSON.parse(localStorage.getItem(LS_RESUME) || '{}'),
  customTracklists: JSON.parse(localStorage.getItem(LS_CUSTOM_TL) || '{}'),
  currentTrack: null, // { id, title, showId, showName, audioUrl, artwork, description }
  speedIndex: 0,
  speeds: [1.0, 1.25, 1.5, 0.8],
  sleepTimerId: null,
  sleepMinutes: 0
};

// DOM Elements
const audioEl = document.getElementById('audio-el');
const showsGrid = document.getElementById('shows-grid');
const detailView = document.getElementById('detail-view');
const offlineView = document.getElementById('offline-view');
const viewTitle = document.getElementById('view-title');
const viewSubtitle = document.getElementById('view-subtitle');
const searchInput = document.getElementById('search-input');
const tlDrawer = document.getElementById('tracklist-drawer');

// Register Service Worker
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}

// Init
function init() {
  renderGenres();
  updateCounts();
  bindEvents();
  updateNetworkStatus();
  renderMain();
  document.getElementById('cors-proxy-input').value = localStorage.getItem(LS_PROXY) || '';
}

function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.add('hidden'), 3200);
}

function updateNetworkStatus() {
  const badge = document.getElementById('net-status');
  const online = navigator.onLine;
  badge.textContent = online ? '● 線上' : '● 離線模式';
  badge.classList.toggle('offline', !online);
}

function updateCounts() {
  document.getElementById('count-all').textContent = SHOWS.length;
  document.getElementById('count-rss').textContent = SHOWS.filter((s) => !!s.rss).length;
  document.getElementById('count-spotify').textContent = SHOWS.filter((s) => s.mode === 'spotify' || s.mode === 'hybrid').length;
  document.getElementById('count-offline').textContent = Object.keys(state.offlineMeta).length;
  document.getElementById('count-fav').textContent = state.favorites.size;
}

function renderGenres() {
  const desktopList = document.getElementById('genre-list');
  const mobileList = document.getElementById('mobile-genres');
  desktopList.innerHTML = '';
  mobileList.innerHTML = '';

  GENRES.forEach((g) => {
    const btn = document.createElement('button');
    btn.className = `nav-btn ${state.genre === g.id ? 'active' : ''}`;
    btn.dataset.genre = g.id;
    btn.innerHTML = `<span class="genre-dot" style="background:${g.color}"></span> ${g.label}`;
    btn.onclick = () => selectGenre(g.id);
    desktopList.appendChild(btn);

    const chip = document.createElement('button');
    chip.className = `chip ${state.genre === g.id ? 'active' : ''}`;
    chip.dataset.genre = g.id;
    chip.textContent = g.label;
    chip.onclick = () => selectGenre(g.id);
    mobileList.appendChild(chip);
  });
}

function selectView(view) {
  state.view = view;
  state.selectedShowId = null;
  document.querySelectorAll('[data-view]').forEach((el) => {
    el.classList.toggle('active', el.dataset.view === view);
  });
  renderMain();
}

function selectGenre(genre) {
  state.genre = genre;
  state.selectedShowId = null;
  if (state.view === 'offline') state.view = 'all';
  document.querySelectorAll('[data-genre]').forEach((el) => {
    el.classList.toggle('active', el.dataset.genre === genre);
  });
  renderMain();
}

function getFilteredShows() {
  const q = state.search.trim().toLowerCase();
  return SHOWS.filter((s) => {
    if (state.view === 'rss' && !s.rss) return false;
    if (state.view === 'spotify' && s.mode !== 'spotify' && s.mode !== 'hybrid') return false;
    if (state.view === 'favorites' && !state.favorites.has(s.id)) return false;
    if (state.genre !== 'all' && s.genre !== state.genre) return false;
    if (q) {
      const hay = `${s.name} ${s.host} ${s.description} ${s.genre}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

function modeBadge(show) {
  if (show.mode === 'rss') return '<span class="badge badge-rss">📡 原生 RSS (背景+離線)</span>';
  if (show.mode === 'hybrid') return '<span class="badge badge-hybrid">⚡ RSS + Spotify 雙源</span>';
  if (show.mode === 'spotify') return '<span class="badge badge-spotify">💚 Spotify 優先</span>';
  return '<span class="badge badge-external">🌐 SoundCloud / YouTube</span>';
}

function artHtml(show, cls = 'show-art') {
  if (show.artwork) {
    return `<img src="${show.artwork}" alt="${escapeHtml(show.name)}" class="${cls}" loading="lazy" />`;
  }
  const label = show.badge || show.name.slice(0, 2).toUpperCase();
  return `<div class="${cls}">${escapeHtml(label)}</div>`;
}

function renderMain() {
  if (state.selectedShowId) {
    showsGrid.classList.add('hidden');
    offlineView.classList.add('hidden');
    detailView.classList.remove('hidden');
    document.querySelector('.section-header').classList.add('hidden');
    renderShowDetail(state.selectedShowId);
    return;
  }

  detailView.classList.add('hidden');
  document.querySelector('.section-header').classList.remove('hidden');

  if (state.view === 'offline') {
    showsGrid.classList.add('hidden');
    offlineView.classList.remove('hidden');
    viewTitle.textContent = '⬇️ 已下載離線音訊';
    viewSubtitle.textContent = '以下集數已存入本機快取，無網路時也可直接鎖屏背景播放。';
    renderOfflineList();
    return;
  }

  offlineView.classList.add('hidden');
  showsGrid.classList.remove('hidden');

  const titles = {
    all: '全部節目',
    rss: '原生 RSS 節目（支援背景播放與離線快取）',
    spotify: 'Spotify 優先（官方分軌歌單 / 商業合輯）',
    favorites: '我的最愛'
  };
  viewTitle.textContent = titles[state.view] || '全部節目';
  const list = getFilteredShows();
  viewSubtitle.textContent = `共顯示 ${list.length} 個節目。點擊卡片展開最新集數、離線下載與曲目表。`;

  if (!list.length) {
    showsGrid.innerHTML = `<div class="muted" style="padding:24px 0;">沒有符合條件的節目，試試清除搜尋關鍵字或切換分類。</div>`;
    return;
  }

  showsGrid.innerHTML = list.map((s) => `
    <article class="show-card" data-show-id="${s.id}">
      <button class="fav-btn ${state.favorites.has(s.id) ? 'active' : ''}" data-fav-id="${s.id}" title="加入最愛">
        ${state.favorites.has(s.id) ? '★' : '☆'}
      </button>
      <div class="card-top">
        ${artHtml(s, 'show-art')}
        <div class="card-info">
          <div class="card-title">${escapeHtml(s.name)}</div>
          <div class="card-host">${escapeHtml(s.host)}</div>
          <div class="card-badges">
            ${modeBadge(s)}
            <span class="badge badge-meta">${escapeHtml(s.frequency)}</span>
          </div>
        </div>
      </div>
      <div class="card-desc">${escapeHtml(s.description)}</div>
    </article>
  `).join('');

  showsGrid.querySelectorAll('.show-card').forEach((card) => {
    card.addEventListener('click', (e) => {
      if (e.target.closest('.fav-btn')) return;
      state.selectedShowId = card.dataset.showId;
      renderMain();
    });
  });

  showsGrid.querySelectorAll('.fav-btn').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleFavorite(btn.dataset.favId);
    });
  });
}

function toggleFavorite(id) {
  if (state.favorites.has(id)) state.favorites.delete(id);
  else state.favorites.add(id);
  localStorage.setItem(LS_FAVS, JSON.stringify([...state.favorites]));
  updateCounts();
  renderMain();
}

// ===== SHOW DETAIL =====
function renderShowDetail(showId) {
  const show = SHOWS.find((s) => s.id === showId);
  if (!show) return;

  document.getElementById('detail-header').innerHTML = `
    <div class="detail-hero">
      ${artHtml(show, 'detail-art')}
      <div class="detail-meta">
        <h2>${escapeHtml(show.name)}</h2>
        <div class="muted">${escapeHtml(show.host)} · ${escapeHtml(show.frequency)} · ${escapeHtml(show.duration)}</div>
        <div class="card-badges" style="margin-top:8px;">${modeBadge(show)}</div>
        <p>${escapeHtml(show.description)}</p>
      </div>
    </div>
  `;

  // Links bar
  const links = [];
  if (show.links.spotify) {
    links.push(`<a class="ext-link spotify" href="${show.links.spotify}" target="_blank" rel="noopener">💚 在 Spotify 開啟（推薦手機離線）</a>`);
  }
  if (show.links.soundcloud) {
    links.push(`<a class="ext-link soundcloud" href="${show.links.soundcloud}" target="_blank" rel="noopener">☁️ SoundCloud</a>`);
  }
  if (show.links.youtube) {
    links.push(`<a class="ext-link youtube" href="${show.links.youtube}" target="_blank" rel="noopener">▶️ YouTube</a>`);
  }
  if (show.links.youtubeArchive) {
    links.push(`<a class="ext-link youtube" href="${show.links.youtubeArchive}" target="_blank" rel="noopener">📼 YouTube 完整存檔</a>`);
  }
  if (show.links.mixcloud) {
    links.push(`<a class="ext-link" href="${show.links.mixcloud}" target="_blank" rel="noopener">🎛️ Mixcloud</a>`);
  }
  if (show.links.liveRadio) {
    links.push(`<a class="ext-link" href="${show.links.liveRadio}" target="_blank" rel="noopener">📻 BBC Radio 1 直播</a>`);
  }
  if (show.links.applePodcasts) {
    links.push(`<a class="ext-link" href="${show.links.applePodcasts}" target="_blank" rel="noopener">🎙️ Apple Podcasts</a>`);
  }
  if (show.links.website) {
    links.push(`<a class="ext-link" href="${show.links.website}" target="_blank" rel="noopener">🌐 官方來源</a>`);
  }

  const tl1001 = `https://www.1001tracklists.com/search/result.php?main_search=${encodeURIComponent(show.tracklistQuery)}`;
  const mixesdb = `https://www.mixesdb.com/w/index.php?search=${encodeURIComponent(show.tracklistQuery)}`;
  links.push(`<a class="ext-link tl" href="${tl1001}" target="_blank" rel="noopener">📑 1001Tracklists</a>`);
  links.push(`<a class="ext-link tl" href="${mixesdb}" target="_blank" rel="noopener">📚 MixesDB</a>`);

  document.getElementById('detail-links').innerHTML = `<div class="links-bar">${links.join('')}</div>`;

  // Embed Box (Desktop preview)
  const embedContainer = document.getElementById('detail-embed');
  if (show.embed) {
    const height = show.embed.type === 'spotify' ? 352 : 315;
    embedContainer.innerHTML = `
      <div class="embed-box">
        <div class="embed-head">
          <div>
            <strong>🖥️ 頁內嵌入播放器（${show.embed.type === 'spotify' ? 'Spotify' : 'YouTube'}）</strong>
            <div class="muted">桌機可直接試聽；iOS/Android 若需鎖屏背景播放或離線下載，建議點擊上方 Spotify 按鈕開啟。</div>
          </div>
          <button class="btn-secondary" id="btn-toggle-embed">展開播放器</button>
        </div>
        <div class="embed-frame-wrap hidden" id="embed-frame-wrap"></div>
      </div>
    `;
    document.getElementById('btn-toggle-embed').onclick = (e) => {
      const wrap = document.getElementById('embed-frame-wrap');
      if (wrap.classList.contains('hidden')) {
        wrap.innerHTML = `<iframe src="${show.embed.url}" height="${height}" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy"></iframe>`;
        wrap.classList.remove('hidden');
        e.target.textContent = '收合播放器';
      } else {
        wrap.innerHTML = '';
        wrap.classList.add('hidden');
        e.target.textContent = '展開播放器';
      }
    };
  } else {
    embedContainer.innerHTML = '';
  }

  // RSS Episodes Section
  const epContainer = document.getElementById('detail-episodes');
  if (show.rss) {
    epContainer.innerHTML = `
      <div class="episodes-head">
        <h3>📡 原生音訊集數（支援鎖屏背景播放＋離線快取）</h3>
        <button class="btn-secondary" id="btn-refresh-rss">🔄 重新整理</button>
      </div>
      <div class="episode-list" id="rss-ep-list">
        <div class="muted">正在載入最新集數...</div>
      </div>
    `;
    document.getElementById('btn-refresh-rss').onclick = () => loadShowEpisodes(show, true);
    loadShowEpisodes(show, false);
  } else {
    epContainer.innerHTML = `
      <div class="embed-box">
        <strong>ℹ️ 此節目目前無公開完整 RSS MP3 來源</strong>
        <p class="muted" style="margin-top:6px;">
          因版權限制，此節目主要發行於 Spotify、SoundCloud、Mixcloud 或 YouTube。請直接使用上方平台按鈕開啟收聽，並搭配 1001Tracklists / MixesDB 查閱曲目表。
        </p>
      </div>
    `;
  }
}

// ===== SMART MULTI-STRATEGY RSS FETCHER =====
async function fetchRssEpisodes(show, forceRefresh = false) {
  const cacheAll = JSON.parse(localStorage.getItem(LS_RSS_CACHE) || '{}');
  const cached = cacheAll[show.id];
  const SIX_HOURS = 6 * 3600 * 1000;
  if (!forceRefresh && cached && (Date.now() - cached.ts < SIX_HOURS)) {
    return cached.items;
  }

  const customProxy = (localStorage.getItem(LS_PROXY) || '').trim();
  const strategies = [];

  if (customProxy) {
    strategies.push(async () => parseRssXml(await fetchText(customProxy + encodeURIComponent(show.rss))));
  }
  // 1. Direct fetch (works when feed has CORS)
  strategies.push(async () => parseRssXml(await fetchText(show.rss)));
  // 2. rss2json public API
  strategies.push(async () => {
    const r = await fetch(`https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(show.rss)}`);
    if (!r.ok) throw new Error('rss2json fail');
    const data = await r.json();
    if (data.status !== 'ok') throw new Error('rss2json status');
    return (data.items || [])
      .filter((it) => it.enclosure && it.enclosure.link)
      .map((it) => ({
        id: it.guid || it.enclosure.link,
        title: it.title || '未命名集數',
        date: it.pubDate || '',
        duration: it.enclosure.duration || '',
        audioUrl: it.enclosure.link,
        description: stripHtml(it.description || it.content || '')
      }));
  });
  // 3. allorigins raw proxy
  strategies.push(async () => parseRssXml(await fetchText(`https://api.allorigins.win/raw?url=${encodeURIComponent(show.rss)}`)));

  let items = null;
  for (const fn of strategies) {
    try {
      const res = await fn();
      if (res && res.length > 0) {
        items = res;
        break;
      }
    } catch {
      // try next strategy
    }
  }

  if (!items) {
    if (cached && cached.items) return cached.items;
    throw new Error('無法讀取 RSS（可能受 CORS 或網路限制）');
  }

  if (show.rssFilter) {
    const f = show.rssFilter.toLowerCase();
    const filtered = items.filter((it) => it.title.toLowerCase().includes(f));
    if (filtered.length > 0) items = filtered;
  }

  items = items.slice(0, 30);
  cacheAll[show.id] = { ts: Date.now(), items };
  try {
    localStorage.setItem(LS_RSS_CACHE, JSON.stringify(cacheAll));
  } catch {
    // storage quota fallback
  }
  return items;
}

async function fetchText(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.text();
}

function parseRssXml(xmlText) {
  const doc = new DOMParser().parseFromString(xmlText, 'text/xml');
  const nodes = [...doc.querySelectorAll('item')];
  return nodes.map((item) => {
    const enc = item.querySelector('enclosure');
    const audioUrl = enc ? enc.getAttribute('url') : '';
    const title = item.querySelector('title')?.textContent?.trim() || '未命名集數';
    const pubDate = item.querySelector('pubDate')?.textContent?.trim() || '';
    const guid = item.querySelector('guid')?.textContent?.trim() || audioUrl;
    const desc =
      item.querySelector('content\\:encoded')?.textContent ||
      item.querySelector('description')?.textContent ||
      '';
    const dur = item.getElementsByTagNameNS('*', 'duration')[0]?.textContent || '';
    return {
      id: guid || audioUrl,
      title,
      date: pubDate,
      duration: dur,
      audioUrl,
      description: stripHtml(desc)
    };
  }).filter((x) => !!x.audioUrl);
}

async function loadShowEpisodes(show, forceRefresh) {
  const listEl = document.getElementById('rss-ep-list');
  if (!listEl) return;
  listEl.innerHTML = `<div class="muted">正在讀取最新 RSS 集數...</div>`;

  try {
    const episodes = await fetchRssEpisodes(show, forceRefresh);
    renderEpisodeCards(listEl, episodes, show);
  } catch (err) {
    listEl.innerHTML = `
      <div class="embed-box">
        <strong>⚠️ 暫時無法直接抓取此 RSS Feed</strong>
        <p class="muted" style="margin-top:6px;">
          原因：${escapeHtml(err.message)}。你可以點上方 Spotify / SoundCloud / Apple Podcasts 收聽，或在右上角「⚙️ 設定」填入自訂 CORS Proxy。
        </p>
      </div>
    `;
  }
}

function renderEpisodeCards(container, episodes, show) {
  if (!episodes.length) {
    container.innerHTML = `<div class="muted">目前沒有可播放的集數。</div>`;
    return;
  }

  container.innerHTML = episodes.map((ep, idx) => {
    const isPlaying = state.currentTrack && state.currentTrack.audioUrl === ep.audioUrl;
    const isCached = !!state.offlineMeta[ep.audioUrl];
    const savedPos = state.resumeMap[ep.audioUrl];
    const dateStr = formatDate(ep.date);

    return `
      <div class="ep-card ${isPlaying ? 'playing' : ''}" data-idx="${idx}">
        <button class="ep-play-btn" data-action="play" title="播放">
          ${isPlaying && !audioEl.paused ? '⏸' : '▶'}
        </button>
        <div class="ep-info">
          <div class="ep-title">${escapeHtml(ep.title)}</div>
          <div class="ep-sub">
            ${dateStr ? `<span>📅 ${dateStr}</span>` : ''}
            ${ep.duration ? `<span>⏱ ${escapeHtml(String(ep.duration))}</span>` : ''}
            ${savedPos > 15 ? `<span>🔖 上次聽到 ${formatTime(savedPos)}</span>` : ''}
            ${isCached ? `<span style="color:#34d399;">✓ 已離線快取</span>` : ''}
          </div>
        </div>
        <div class="ep-actions">
          <button class="mini-btn" data-action="tl" title="曲目表">📑 曲目表</button>
          <button class="mini-btn ${isCached ? 'cached' : ''}" data-action="download">
            ${isCached ? '✓ 已下載' : '⬇️ 離線'}
          </button>
        </div>
      </div>
    `;
  }).join('');

  container.querySelectorAll('.ep-card').forEach((card) => {
    const ep = episodes[Number(card.dataset.idx)];
    card.querySelector('[data-action="play"]').onclick = () => {
      playTrack({
        id: ep.id,
        title: ep.title,
        showId: show.id,
        showName: show.name,
        audioUrl: ep.audioUrl,
        artwork: show.artwork,
        description: ep.description,
        tracklistQuery: `${show.tracklistQuery} ${ep.title}`
      });
    };
    card.querySelector('[data-action="tl"]').onclick = () => {
      openTracklistFor({
        id: ep.id,
        title: ep.title,
        showId: show.id,
        showName: show.name,
        audioUrl: ep.audioUrl,
        description: ep.description,
        tracklistQuery: `${show.tracklistQuery} ${ep.title}`
      });
    };
    card.querySelector('[data-action="download"]').onclick = async (e) => {
      const btn = e.currentTarget;
      if (state.offlineMeta[ep.audioUrl]) {
        await removeOfflineEpisode(ep.audioUrl);
        renderEpisodeCards(container, episodes, show);
      } else {
        await downloadEpisodeOffline(ep, show, btn);
        renderEpisodeCards(container, episodes, show);
      }
    };
  });
}

// ===== OFFLINE CACHE MANAGER =====
async function downloadEpisodeOffline(ep, show, btn) {
  if (!('caches' in window)) {
    showToast('此瀏覽器不支援 Cache API 離線快取');
    return;
  }
  btn.textContent = '⏳ 下載中...';
  btn.disabled = true;

  const customProxy = (localStorage.getItem(LS_PROXY) || '').trim();
  const urlsToTry = [ep.audioUrl];
  if (customProxy) urlsToTry.push(customProxy + encodeURIComponent(ep.audioUrl));

  try {
    let response = null;
    for (const u of urlsToTry) {
      try {
        const res = await fetch(u);
        if (res.ok) {
          response = res;
          break;
        }
      } catch {
        // try fallback
      }
    }

    if (!response) {
      // Fallback: opaque response (no-cors) still works for <audio> playback in many browsers!
      const noCorsRes = await fetch(ep.audioUrl, { mode: 'no-cors' });
      response = noCorsRes;
    }

    const cache = await caches.open(AUDIO_CACHE);
    await cache.put(ep.audioUrl, response);

    state.offlineMeta[ep.audioUrl] = {
      id: ep.id,
      title: ep.title,
      showId: show.id,
      showName: show.name,
      audioUrl: ep.audioUrl,
      artwork: show.artwork,
      description: ep.description,
      tracklistQuery: `${show.tracklistQuery} ${ep.title}`,
      savedAt: Date.now()
    };
    localStorage.setItem(LS_OFFLINE_META, JSON.stringify(state.offlineMeta));
    updateCounts();
    showToast(`已下載離線：${ep.title}`);
  } catch (err) {
    showToast('下載失敗（來源未開放跨域或網路中斷）');
  } finally {
    btn.disabled = false;
  }
}

async function removeOfflineEpisode(audioUrl) {
  if ('caches' in window) {
    const cache = await caches.open(AUDIO_CACHE);
    await cache.delete(audioUrl);
  }
  delete state.offlineMeta[audioUrl];
  localStorage.setItem(LS_OFFLINE_META, JSON.stringify(state.offlineMeta));
  updateCounts();
  showToast('已移除離線快取');
}

async function renderOfflineList() {
  const listEl = document.getElementById('offline-list');
  const statsEl = document.getElementById('offline-stats');
  const items = Object.values(state.offlineMeta).sort((a, b) => b.savedAt - a.savedAt);

  if (navigator.storage && navigator.storage.estimate) {
    const est = await navigator.storage.estimate();
    const usedMB = ((est.usage || 0) / (1024 * 1024)).toFixed(1);
    statsEl.textContent = `已快取 ${items.length} 集 · 預估佔用空間約 ${usedMB} MB`;
  } else {
    statsEl.textContent = `已快取 ${items.length} 集`;
  }

  if (!items.length) {
    listEl.innerHTML = `<div class="muted" style="padding:12px 0;">尚無已下載集數。進入任一 RSS 節目並點擊「⬇️ 離線」即可快取。</div>`;
    return;
  }

  listEl.innerHTML = items.map((ep, i) => `
    <div class="ep-card" data-oi="${i}">
      <button class="ep-play-btn" data-action="play">▶</button>
      <div class="ep-info">
        <div class="ep-title">${escapeHtml(ep.title)}</div>
        <div class="ep-sub"><span>🎙️ ${escapeHtml(ep.showName)}</span><span>✓ 可離線播放</span></div>
      </div>
      <div class="ep-actions">
        <button class="mini-btn" data-action="tl">📑 曲目表</button>
        <button class="mini-btn danger" data-action="del">🗑️ 刪除</button>
      </div>
    </div>
  `).join('');

  listEl.querySelectorAll('.ep-card').forEach((card) => {
    const ep = items[Number(card.dataset.oi)];
    card.querySelector('[data-action="play"]').onclick = () => playTrack(ep);
    card.querySelector('[data-action="tl"]').onclick = () => openTracklistFor(ep);
    card.querySelector('[data-action="del"]').onclick = async () => {
      await removeOfflineEpisode(ep.audioUrl);
      renderOfflineList();
    };
  });
}

// ===== AUDIO PLAYER + MEDIA SESSION API =====
function playTrack(track) {
  const same = state.currentTrack && state.currentTrack.audioUrl === track.audioUrl;
  if (same) {
    if (audioEl.paused) audioEl.play();
    else audioEl.pause();
    return;
  }

  state.currentTrack = track;
  audioEl.src = track.audioUrl;
  audioEl.playbackRate = state.speeds[state.speedIndex];

  // Resume saved position
  const saved = state.resumeMap[track.audioUrl];
  audioEl.onloadedmetadata = () => {
    if (saved && saved > 10 && saved < audioEl.duration - 20) {
      audioEl.currentTime = saved;
    }
  };

  audioEl.play().catch(() => {
    showToast('無法播放此音訊（請檢查網路或嘗試外部平台開啟）');
  });

  document.getElementById('player-title').textContent = track.title;
  document.getElementById('player-show').textContent = track.showName;
  const artBox = document.getElementById('player-art');
  artBox.innerHTML = track.artwork ? `<img src="${track.artwork}" alt="" />` : '🎧';

  updateMediaSession(track);
  if (!tlDrawer.classList.contains('hidden')) {
    renderTracklistContent(track);
  }
}

function updateMediaSession(track) {
  if (!('mediaSession' in navigator)) return;
  navigator.mediaSession.metadata = new MediaMetadata({
    title: track.title,
    artist: track.showName,
    album: 'MixSet Hub',
    artwork: track.artwork ? [{ src: track.artwork, sizes: '600x600', type: 'image/jpeg' }] : []
  });
  navigator.mediaSession.setActionHandler('play', () => audioEl.play());
  navigator.mediaSession.setActionHandler('pause', () => audioEl.pause());
  navigator.mediaSession.setActionHandler('seekbackward', () => {
    audioEl.currentTime = Math.max(0, audioEl.currentTime - 15);
  });
  navigator.mediaSession.setActionHandler('seekforward', () => {
    audioEl.currentTime = Math.min(audioEl.duration || 0, audioEl.currentTime + 30);
  });
  navigator.mediaSession.setActionHandler('seekto', (details) => {
    if (details.seekTime != null) audioEl.currentTime = details.seekTime;
  });
}

// ===== INTERACTIVE TRACKLIST DRAWER =====
function openTracklistFor(track) {
  tlDrawer.classList.remove('hidden');
  renderTracklistContent(track);
}

function renderTracklistContent(track) {
  const target = track || state.currentTrack;
  const sub = document.getElementById('tl-subtitle');
  const linksEl = document.getElementById('tl-quick-links');
  const parsedEl = document.getElementById('tl-parsed');
  const customInput = document.getElementById('tl-custom-input');

  if (!target) {
    sub.textContent = '目前尚未選擇集數';
    linksEl.innerHTML = `
      <a class="ext-link tl" href="https://www.1001tracklists.com/" target="_blank" rel="noopener">📑 1001Tracklists 首頁</a>
      <a class="ext-link tl" href="https://www.mixesdb.com/w/Main_Page?show=charts" target="_blank" rel="noopener">📚 MixesDB 首頁</a>
    `;
    parsedEl.textContent = '開始播放任一集數，或點擊集數旁的「📑 曲目表」即可在此對照。';
    customInput.value = '';
    return;
  }

  tlDrawer.dataset.activeKey = target.audioUrl || target.id;
  sub.textContent = `${target.showName} — ${target.title}`;

  const q = target.tracklistQuery || `${target.showName} ${target.title}`;
  linksEl.innerHTML = `
    <a class="ext-link tl" href="https://www.1001tracklists.com/search/result.php?main_search=${encodeURIComponent(q)}" target="_blank" rel="noopener">📑 在 1001Tracklists 查此集</a>
    <a class="ext-link tl" href="https://www.mixesdb.com/w/index.php?search=${encodeURIComponent(q)}" target="_blank" rel="noopener">📚 在 MixesDB 查此集</a>
  `;

  const customText = state.customTracklists[tlDrawer.dataset.activeKey] || '';
  customInput.value = customText;

  const combined = customText
    ? `【個人儲存曲目表】\n${customText}\n\n${target.description ? '【節目原始簡介】\n' + target.description : ''}`
    : (target.description || '此集 RSS 簡介未附曲目表。你可以點上方按鈕前往 1001Tracklists / MixesDB 複製後貼到下方！');

  parsedEl.innerHTML = linkifyTimestamps(escapeHtml(combined));
  parsedEl.querySelectorAll('.ts-chip').forEach((btn) => {
    btn.onclick = () => {
      const sec = Number(btn.dataset.sec);
      if (state.currentTrack && state.currentTrack.audioUrl === target.audioUrl) {
        audioEl.currentTime = sec;
        if (audioEl.paused) audioEl.play();
        showToast(`已跳轉至 ${btn.textContent}`);
      } else {
        showToast('請先播放此集，即可點擊時間戳跳轉');
      }
    };
  });
}

function linkifyTimestamps(safeText) {
  // Match HH:MM:SS or MM:SS (optionally wrapped in brackets)
  return safeText.replace(/\[?(\d{1,2}:\d{2}(?::\d{2})?)\]?/g, (match, timeStr) => {
    const parts = timeStr.split(':').map(Number);
    let sec = 0;
    if (parts.length === 3) sec = parts[0] * 3600 + parts[1] * 60 + parts[2];
    else sec = parts[0] * 60 + parts[1];
    return `<button class="ts-chip" data-sec="${sec}" title="跳轉至 ${timeStr}">${timeStr}</button>`;
  });
}

// ===== OPML EXPORTER =====
function exportOpml() {
  const rssShows = SHOWS.filter((s) => !!s.rss);
  const uniqueFeeds = new Map();
  rssShows.forEach((s) => {
    if (!uniqueFeeds.has(s.rss)) uniqueFeeds.set(s.rss, s);
  });

  const outlines = [...uniqueFeeds.values()]
    .map((s) => `      <outline type="rss" text="${escapeXml(s.name)}" title="${escapeXml(s.name)}" xmlUrl="${escapeXml(s.rss)}" />`)
    .join('\n');

  const opml = `<?xml version="1.0" encoding="UTF-8"?>
<opml version="2.0">
  <head>
    <title>MixSet Hub - Electronic Mix Podcasts</title>
  </head>
  <body>
    <outline text="MixSet Hub Electronic Radio Shows">
${outlines}
    </outline>
  </body>
</opml>`;

  const blob = new Blob([opml], { type: 'text/xml;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'mixset-hub-podcasts.opml';
  a.click();
  URL.revokeObjectURL(a.href);
  showToast(`已匯出 ${uniqueFeeds.size} 個 RSS 訂閱至 OPML 檔`);
}

// ===== EVENTS =====
function bindEvents() {
  window.addEventListener('online', updateNetworkStatus);
  window.addEventListener('offline', updateNetworkStatus);

  document.querySelectorAll('[data-view]').forEach((btn) => {
    btn.addEventListener('click', () => selectView(btn.dataset.view));
  });

  searchInput.addEventListener('input', (e) => {
    state.search = e.target.value;
    state.selectedShowId = null;
    if (state.view === 'offline') state.view = 'all';
    renderMain();
  });

  document.getElementById('btn-back-grid').onclick = () => {
    state.selectedShowId = null;
    renderMain();
  };

  // Player controls
  const playBtn = document.getElementById('btn-play-pause');
  const seekBar = document.getElementById('seek-bar');

  playBtn.onclick = () => {
    if (!audioEl.src) {
      showToast('請先從支援 RSS 的節目中選擇一集播放');
      return;
    }
    if (audioEl.paused) audioEl.play();
    else audioEl.pause();
  };

  document.getElementById('btn-back-15').onclick = () => {
    if (audioEl.src) audioEl.currentTime = Math.max(0, audioEl.currentTime - 15);
  };
  document.getElementById('btn-fwd-30').onclick = () => {
    if (audioEl.src) audioEl.currentTime = Math.min(audioEl.duration || 0, audioEl.currentTime + 30);
  };

  audioEl.addEventListener('play', () => { playBtn.textContent = '⏸'; });
  audioEl.addEventListener('pause', () => { playBtn.textContent = '▶'; });

  let lastSave = 0;
  audioEl.addEventListener('timeupdate', () => {
    const cur = audioEl.currentTime || 0;
    const dur = audioEl.duration || 0;
    document.getElementById('time-current').textContent = formatTime(cur);
    document.getElementById('time-duration').textContent = formatTime(dur);
    if (dur > 0) seekBar.value = (cur / dur) * 100;

    if (state.currentTrack && Date.now() - lastSave > 5000) {
      lastSave = Date.now();
      state.resumeMap[state.currentTrack.audioUrl] = cur;
      localStorage.setItem(LS_RESUME, JSON.stringify(state.resumeMap));
    }
  });

  seekBar.addEventListener('input', () => {
    if (audioEl.duration) {
      audioEl.currentTime = (seekBar.value / 100) * audioEl.duration;
    }
  });

  // Speed toggle
  document.getElementById('btn-speed').onclick = (e) => {
    state.speedIndex = (state.speedIndex + 1) % state.speeds.length;
    const sp = state.speeds[state.speedIndex];
    audioEl.playbackRate = sp;
    e.target.textContent = `${sp.toFixed(sp % 1 === 0 ? 1 : 2)}x`;
  };

  // Sleep timer
  const sleepSteps = [0, 15, 30, 60];
  document.getElementById('btn-sleep').onclick = (e) => {
    const nextIdx = (sleepSteps.indexOf(state.sleepMinutes) + 1) % sleepSteps.length;
    state.sleepMinutes = sleepSteps[nextIdx];
    clearTimeout(state.sleepTimerId);
    if (state.sleepMinutes === 0) {
      e.target.textContent = '💤 關';
      showToast('睡眠定時器已關閉');
    } else {
      e.target.textContent = `💤 ${state.sleepMinutes}m`;
      showToast(`將於 ${state.sleepMinutes} 分鐘後自動暫停`);
      state.sleepTimerId = setTimeout(() => {
        audioEl.pause();
        state.sleepMinutes = 0;
        e.target.textContent = '💤 關';
        showToast('睡眠定時時間到，已暫停播放');
      }, state.sleepMinutes * 60 * 1000);
    }
  };

  // Tracklist drawer
  document.getElementById('btn-open-tl').onclick = () => {
    if (tlDrawer.classList.contains('hidden')) openTracklistFor(state.currentTrack);
    else tlDrawer.classList.add('hidden');
  };
  document.getElementById('btn-close-tl').onclick = () => tlDrawer.classList.add('hidden');

  document.getElementById('btn-save-tl').onclick = () => {
    const key = tlDrawer.dataset.activeKey;
    if (!key) return showToast('請先選擇一集節目');
    state.customTracklists[key] = document.getElementById('tl-custom-input').value.trim();
    localStorage.setItem(LS_CUSTOM_TL, JSON.stringify(state.customTracklists));
    renderTracklistContent(state.currentTrack);
    showToast('曲目表已儲存並啟用時間戳跳轉');
  };

  document.getElementById('btn-clear-tl').onclick = () => {
    const key = tlDrawer.dataset.activeKey;
    if (!key) return;
    delete state.customTracklists[key];
    localStorage.setItem(LS_CUSTOM_TL, JSON.stringify(state.customTracklists));
    document.getElementById('tl-custom-input').value = '';
    renderTracklistContent(state.currentTrack);
  };

  // Offline clear all
  document.getElementById('btn-clear-offline').onclick = async () => {
    if ('caches' in window) await caches.delete(AUDIO_CACHE);
    state.offlineMeta = {};
    localStorage.setItem(LS_OFFLINE_META, '{}');
    updateCounts();
    renderOfflineList();
    showToast('已清空所有離線音訊快取');
  };

  // OPML & Settings
  document.getElementById('btn-export-opml').onclick = exportOpml;
  document.getElementById('btn-modal-opml').onclick = exportOpml;

  const modal = document.getElementById('settings-modal');
  const openModal = () => modal.classList.remove('hidden');
  document.getElementById('btn-open-settings').onclick = openModal;
  document.getElementById('btn-mobile-settings').onclick = openModal;
  document.getElementById('btn-close-settings').onclick = () => modal.classList.add('hidden');
  modal.addEventListener('click', (e) => { if (e.target === modal) modal.classList.add('hidden'); });

  document.getElementById('btn-save-proxy').onclick = () => {
    const val = document.getElementById('cors-proxy-input').value.trim();
    localStorage.setItem(LS_PROXY, val);
    showToast(val ? '已儲存自訂 CORS Proxy' : '已恢復預設多重備援模式');
  };

  document.getElementById('btn-clear-rss-cache').onclick = () => {
    localStorage.removeItem(LS_RSS_CACHE);
    showToast('已清除 RSS 集數快取，重新進入節目即可抓取最新集數');
  };
}

// ===== UTILS =====
function formatTime(sec) {
  if (!sec || !isFinite(sec)) return '00:00';
  const s = Math.floor(sec);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = s % 60;
  const mm = String(m).padStart(2, '0');
  const rr = String(r).padStart(2, '0');
  return h > 0 ? `${h}:${mm}:${rr}` : `${mm}:${rr}`;
}

function formatDate(str) {
  if (!str) return '';
  const d = new Date(str);
  if (isNaN(d.getTime())) return str.slice(0, 16);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function stripHtml(html) {
  const div = document.createElement('div');
  div.innerHTML = html.replace(/<br\s*\/?>/gi, '\n').replace(/<\/p>/gi, '\n');
  return (div.textContent || div.innerText || '').replace(/\n{3,}/g, '\n\n').trim();
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function escapeXml(str) {
  return escapeHtml(str).replace(/'/g, '&apos;');
}

init();
