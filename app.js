import { SHOWS, GENRES } from './data/shows.js';

const AUDIO_CACHE = 'mixset-audio-v1';
const LS_FAVS = 'mixset_favs_v1';
const LS_RSS_CACHE = 'mixset_rss_cache_v1';
const LS_OFFLINE_META = 'mixset_offline_meta_v1';
const LS_RESUME = 'mixset_resume_v1';
const LS_CUSTOM_TL = 'mixset_custom_tl_v1';
const LS_PROXY = 'mixset_cors_proxy_v1';

// Crisp monochrome inline SVG icons
const ICONS = {
  play: '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 3 20 12 6 21 6 3"></polygon></svg>',
  pause: '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"></rect><rect x="14" y="4" width="4" height="16"></rect></svg>',
  star: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>',
  starFill: '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>'
};

const GENRE_SHORT = {
  all: '全部',
  melodic: 'Melodic / Prog',
  trance: 'Trance',
  dark: 'Dark / Techno',
  house: 'UK / Tech House',
  archive: 'Classic Archive'
};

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
  currentTrack: null,
  latestItems: [],
  latestLoaded: false,
  latestCollapsed: false,
  speedIndex: 0,
  speeds: [1.0, 1.25, 1.5, 0.8],
  sleepTimerId: null,
  sleepMinutes: 0
};

// DOM Elements
const audioEl = document.getElementById('audio-el');
const showsListWrap = document.getElementById('shows-list-wrap');
const showsGrid = document.getElementById('shows-grid');
const detailView = document.getElementById('detail-view');
const offlineView = document.getElementById('offline-view');
const viewTitle = document.getElementById('view-title');
const viewCount = document.getElementById('view-count');
const searchInput = document.getElementById('search-input');
const tlDrawer = document.getElementById('tracklist-drawer');
const latestSection = document.getElementById('latest-section');
const latestList = document.getElementById('latest-list');
const latestStatus = document.getElementById('latest-status');

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}

function init() {
  renderGenres();
  updateCounts();
  bindEvents();
  updateNetworkStatus();
  renderMain();
  document.getElementById('cors-proxy-input').value = localStorage.getItem(LS_PROXY) || '';
  loadLatestEpisodes(false);
}

function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.add('hidden'), 2600);
}

function updateNetworkStatus() {
  const badge = document.getElementById('net-status');
  const online = navigator.onLine;
  badge.textContent = online ? '線上' : '離線';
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
    const label = GENRE_SHORT[g.id] || g.label;
    const count = g.id === 'all' ? SHOWS.length : SHOWS.filter((s) => s.genre === g.id).length;

    const btn = document.createElement('button');
    btn.className = `nav-btn ${state.genre === g.id ? 'active' : ''}`;
    btn.dataset.genre = g.id;
    btn.innerHTML = `<span>${escapeHtml(label)}</span><span class="count">${count}</span>`;
    btn.onclick = () => selectGenre(g.id);
    desktopList.appendChild(btn);

    const chip = document.createElement('button');
    chip.className = `chip ${state.genre === g.id ? 'active' : ''}`;
    chip.dataset.genre = g.id;
    chip.textContent = label;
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
      const hay = `${s.name} ${s.host} ${s.genre}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

function sourceTag(show) {
  if (show.mode === 'rss') return '<span class="tag tag-rss">RSS</span>';
  if (show.mode === 'hybrid') return '<span class="tag tag-hybrid">RSS + Spotify</span>';
  if (show.mode === 'spotify') return '<span class="tag tag-spotify">Spotify</span>';
  return '<span class="tag tag-external">SC / YT</span>';
}

function artHtml(show, cls = 'show-art') {
  if (show.artwork) {
    return `<img src="${show.artwork}" alt="${escapeHtml(show.name)}" class="${cls}" loading="lazy" />`;
  }
  const label = show.badge || show.name.slice(0, 2).toUpperCase();
  return `<div class="${cls}">${escapeHtml(label)}</div>`;
}

function renderMain() {
  const showLatest =
    !state.selectedShowId &&
    !state.search.trim() &&
    state.genre === 'all' &&
    (state.view === 'all' || state.view === 'rss');
  latestSection.classList.toggle('hidden', !showLatest);

  if (state.selectedShowId) {
    showsListWrap.classList.add('hidden');
    offlineView.classList.add('hidden');
    detailView.classList.remove('hidden');
    document.querySelector('.section-header').classList.add('hidden');
    renderShowDetail(state.selectedShowId);
    return;
  }

  detailView.classList.add('hidden');
  document.querySelector('.section-header').classList.remove('hidden');

  if (state.view === 'offline') {
    showsListWrap.classList.add('hidden');
    offlineView.classList.remove('hidden');
    viewTitle.textContent = '已下載';
    viewCount.textContent = Object.keys(state.offlineMeta).length;
    renderOfflineList();
    return;
  }

  offlineView.classList.add('hidden');
  showsListWrap.classList.remove('hidden');

  const titles = {
    all: '全部',
    rss: 'RSS 直連',
    spotify: 'Spotify',
    favorites: '收藏'
  };
  viewTitle.textContent = state.genre !== 'all' ? (GENRE_SHORT[state.genre] || '全部') : (titles[state.view] || '全部');

  const list = getFilteredShows();
  viewCount.textContent = list.length;

  if (!list.length) {
    showsGrid.innerHTML = `<div class="muted" style="padding:20px 8px;">無符合項目</div>`;
    return;
  }

  showsGrid.innerHTML = list.map((s, idx) => `
    <div class="show-row" data-show-id="${s.id}">
      <div class="col-idx">${idx + 1}</div>
      <div class="row-main">
        ${artHtml(s, 'show-art')}
        <div class="row-text">
          <div class="row-title">${escapeHtml(s.name)}</div>
          <div class="row-host">${escapeHtml(s.host)}</div>
          <div class="row-mobile-meta">
            ${sourceTag(s)}
            <span class="muted">${escapeHtml(s.frequency)}</span>
          </div>
        </div>
      </div>
      <div class="col-source">${sourceTag(s)}</div>
      <div class="col-freq">${escapeHtml(s.frequency)}</div>
      <button class="fav-btn ${state.favorites.has(s.id) ? 'active' : ''}" data-fav-id="${s.id}" aria-label="收藏">
        ${state.favorites.has(s.id) ? ICONS.starFill : ICONS.star}
      </button>
    </div>
  `).join('');

  showsGrid.querySelectorAll('.show-row').forEach((row) => {
    row.addEventListener('click', (e) => {
      if (e.target.closest('.fav-btn')) return;
      state.selectedShowId = row.dataset.showId;
      renderMain();
      document.getElementById('content-area').scrollTop = 0;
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
        <div class="detail-sub">
          <span>${escapeHtml(show.host)}</span>
          <span>${escapeHtml(show.frequency)}</span>
          <span>${escapeHtml(show.duration)}</span>
          ${sourceTag(show)}
        </div>
      </div>
    </div>
  `;

  const links = [];
  if (show.links.spotify) {
    links.push(`<a class="ext-link spotify" href="${show.links.spotify}" target="_blank" rel="noopener">Spotify</a>`);
  }
  if (show.links.soundcloud) {
    links.push(`<a class="ext-link soundcloud" href="${show.links.soundcloud}" target="_blank" rel="noopener">SoundCloud</a>`);
  }
  if (show.links.youtube) {
    links.push(`<a class="ext-link youtube" href="${show.links.youtube}" target="_blank" rel="noopener">YouTube</a>`);
  }
  if (show.links.youtubeArchive) {
    links.push(`<a class="ext-link youtube" href="${show.links.youtubeArchive}" target="_blank" rel="noopener">YouTube 存檔</a>`);
  }
  if (show.links.mixcloud) {
    links.push(`<a class="ext-link" href="${show.links.mixcloud}" target="_blank" rel="noopener">Mixcloud</a>`);
  }
  if (show.links.liveRadio) {
    links.push(`<a class="ext-link" href="${show.links.liveRadio}" target="_blank" rel="noopener">Radio 1 直播</a>`);
  }
  if (show.links.applePodcasts) {
    links.push(`<a class="ext-link" href="${show.links.applePodcasts}" target="_blank" rel="noopener">Apple Podcasts</a>`);
  }
  if (show.links.website) {
    links.push(`<a class="ext-link" href="${show.links.website}" target="_blank" rel="noopener">官網</a>`);
  }

  const tl1001 = `https://www.1001tracklists.com/search/result.php?main_search=${encodeURIComponent(show.tracklistQuery)}`;
  const mixesdb = `https://www.mixesdb.com/w/index.php?search=${encodeURIComponent(show.tracklistQuery)}`;
  links.push(`<a class="ext-link tl" href="${tl1001}" target="_blank" rel="noopener">1001TL</a>`);
  links.push(`<a class="ext-link tl" href="${mixesdb}" target="_blank" rel="noopener">MixesDB</a>`);

  document.getElementById('detail-links').innerHTML = `<div class="links-bar">${links.join('')}</div>`;

  const embedContainer = document.getElementById('detail-embed');
  if (show.embed) {
    const height = show.embed.type === 'spotify' ? 352 : 315;
    const autoOpen = show.mode === 'spotify';
    embedContainer.innerHTML = `
      <div class="embed-box">
        <div class="embed-head">
          <strong>${show.embed.type === 'spotify' ? 'Spotify 播放清單' : 'YouTube 播放器'}</strong>
          <button class="btn-secondary" id="btn-toggle-embed">${autoOpen ? '收合' : '展開'}</button>
        </div>
        <div class="embed-frame-wrap ${autoOpen ? '' : 'hidden'}" id="embed-frame-wrap">
          ${autoOpen ? `<iframe src="${show.embed.url}" height="${height}" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy"></iframe>` : ''}
        </div>
      </div>
    `;
    document.getElementById('btn-toggle-embed').onclick = (e) => {
      const wrap = document.getElementById('embed-frame-wrap');
      if (wrap.classList.contains('hidden')) {
        wrap.innerHTML = `<iframe src="${show.embed.url}" height="${height}" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy"></iframe>`;
        wrap.classList.remove('hidden');
        e.target.textContent = '收合';
      } else {
        wrap.innerHTML = '';
        wrap.classList.add('hidden');
        e.target.textContent = '展開';
      }
    };
  } else {
    embedContainer.innerHTML = '';
  }

  const epContainer = document.getElementById('detail-episodes');
  if (show.rss) {
    epContainer.innerHTML = `
      <div class="episodes-head">
        <h3>RSS 集數</h3>
        <button class="mini-btn" id="btn-refresh-rss">重新整理</button>
      </div>
      <div class="episode-list" id="rss-ep-list">
        <div class="muted" style="padding:14px 4px;">載入中...</div>
      </div>
    `;
    document.getElementById('btn-refresh-rss').onclick = () => loadShowEpisodes(show, true);
    loadShowEpisodes(show, false);
  } else {
    epContainer.innerHTML = `<div class="muted" style="padding:8px 0;">無公開 RSS，請由上方平台開啟。</div>`;
  }
}

// ===== LATEST EPISODES FEED =====
async function loadLatestEpisodes(forceRefresh = false) {
  const rssShows = SHOWS.filter((s) => !!s.rss && s.id !== 'tatw');
  latestStatus.textContent = forceRefresh ? '更新中...' : '同步中...';
  if (!state.latestItems.length) {
    latestList.innerHTML = `<div class="muted" style="padding:12px 4px;">讀取最新集數中...</div>`;
  }

  const collected = [];
  let done = 0;
  const CONCURRENCY = 4;
  let cursor = 0;

  async function worker() {
    while (cursor < rssShows.length) {
      const show = rssShows[cursor++];
      try {
        const items = await fetchRssEpisodes(show, forceRefresh);
        if (items && items.length > 0) {
          const ep = items[0];
          const ts = new Date(ep.date).getTime();
          if (!isNaN(ts)) {
            collected.push({
              showId: show.id,
              showName: show.name,
              artwork: show.artwork,
              tracklistQuery: `${show.tracklistQuery} ${ep.title}`,
              id: ep.id,
              title: ep.title,
              date: ep.date,
              ts,
              duration: ep.duration,
              audioUrl: ep.audioUrl,
              description: ep.description
            });
          }
        }
      } catch {
        // skip unreachable feeds silently
      }
      done += 1;
      latestStatus.textContent = `${done}/${rssShows.length}`;
      if (collected.length > 0) {
        state.latestItems = collected.slice().sort((a, b) => b.ts - a.ts);
        renderLatestList();
      }
    }
  }

  await Promise.all(Array.from({ length: Math.min(CONCURRENCY, rssShows.length) }, worker));
  state.latestLoaded = true;
  state.latestItems = collected.sort((a, b) => b.ts - a.ts);
  latestStatus.textContent = state.latestItems.length ? `${state.latestItems.length} 檔` : '暫無資料';
  renderLatestList();
}

function renderLatestList() {
  if (state.latestCollapsed) {
    latestList.classList.add('hidden');
    return;
  }
  latestList.classList.remove('hidden');

  const top = state.latestItems.slice(0, 8);
  if (!top.length) {
    latestList.innerHTML = state.latestLoaded
      ? `<div class="muted" style="padding:12px 4px;">無法取得 RSS，請點「更新」或於設定加入 CORS Proxy。</div>`
      : `<div class="muted" style="padding:12px 4px;">讀取最新集數中...</div>`;
    return;
  }

  latestList.innerHTML = top.map((ep, i) => {
    const isPlaying = state.currentTrack && state.currentTrack.audioUrl === ep.audioUrl;
    const { weekday, shortDate, rel, isToday } = formatWeekdayInfo(ep.date);
    return `
      <div class="latest-row ${isPlaying ? 'playing' : ''}" data-li="${i}">
        <button class="latest-play-btn" data-action="play" aria-label="播放">
          ${isPlaying && !audioEl.paused ? ICONS.pause : ICONS.play}
        </button>
        <div class="latest-date">
          <span class="day-badge ${isToday ? 'today' : ''}">${weekday}</span>
          <span class="latest-date-text">${shortDate}</span>
        </div>
        <div class="latest-info" data-action="open-show">
          <div class="latest-title">${escapeHtml(ep.title)}</div>
          <div class="latest-show">${escapeHtml(ep.showName)}${rel ? ` · ${rel}` : ''}</div>
        </div>
        <div class="latest-actions">
          <button class="mini-btn" data-action="tl">曲目表</button>
        </div>
      </div>
    `;
  }).join('');

  latestList.querySelectorAll('.latest-row').forEach((row) => {
    const ep = top[Number(row.dataset.li)];
    row.querySelector('[data-action="play"]').onclick = () => {
      playTrack(ep);
      renderLatestList();
    };
    row.querySelector('[data-action="open-show"]').onclick = () => {
      state.selectedShowId = ep.showId;
      renderMain();
      document.getElementById('content-area').scrollTop = 0;
    };
    row.querySelector('[data-action="tl"]').onclick = () => openTracklistFor(ep);
  });
}

function formatWeekdayInfo(str) {
  const days = ['週日', '週一', '週二', '週三', '週四', '週五', '週六'];
  const d = new Date(str);
  if (isNaN(d.getTime())) return { weekday: '—', shortDate: '', rel: '', isToday: false };
  const weekday = days[d.getDay()];
  const shortDate = `${d.getMonth() + 1}/${d.getDate()}`;
  const now = new Date();
  const startToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startThat = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const diffDays = Math.round((startToday - startThat) / 86400000);
  let rel = '';
  if (diffDays === 0) rel = '今天';
  else if (diffDays === 1) rel = '昨天';
  else if (diffDays > 1 && diffDays < 30) rel = `${diffDays} 天前`;
  return { weekday, shortDate, rel, isToday: diffDays === 0 };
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
  strategies.push(async () => parseRssXml(await fetchText(show.rss)));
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
      // try next
    }
  }

  if (!items) {
    if (cached && cached.items) return cached.items;
    throw new Error('RSS 載入失敗');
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
  } catch {}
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
  listEl.innerHTML = `<div class="muted" style="padding:14px 4px;">載入中...</div>`;

  try {
    const episodes = await fetchRssEpisodes(show, forceRefresh);
    renderEpisodeRows(listEl, episodes, show);
  } catch (err) {
    listEl.innerHTML = `<div class="muted" style="padding:14px 4px;">${escapeHtml(err.message)}，請改用上方外部連結或在設定加入 CORS Proxy。</div>`;
  }
}

function renderEpisodeRows(container, episodes, show) {
  if (!episodes.length) {
    container.innerHTML = `<div class="muted" style="padding:14px 4px;">無集數</div>`;
    return;
  }

  container.innerHTML = episodes.map((ep, idx) => {
    const isPlaying = state.currentTrack && state.currentTrack.audioUrl === ep.audioUrl;
    const isCached = !!state.offlineMeta[ep.audioUrl];
    const savedPos = state.resumeMap[ep.audioUrl];
    const dateStr = formatDate(ep.date);

    return `
      <div class="ep-row ${isPlaying ? 'playing' : ''}" data-idx="${idx}">
        <button class="ep-play-btn" data-action="play" aria-label="播放">
          ${isPlaying && !audioEl.paused ? ICONS.pause : ICONS.play}
        </button>
        <div class="ep-info">
          <div class="ep-title">${escapeHtml(ep.title)}</div>
          <div class="ep-sub">
            ${dateStr ? `<span>${dateStr}</span>` : ''}
            ${ep.duration ? `<span>${escapeHtml(String(ep.duration))}</span>` : ''}
            ${savedPos > 15 ? `<span>續播 ${formatTime(savedPos)}</span>` : ''}
          </div>
        </div>
        <div class="ep-actions">
          <button class="mini-btn" data-action="tl">曲目表</button>
          <button class="mini-btn ${isCached ? 'cached' : ''}" data-action="download">
            ${isCached ? '已存' : '下載'}
          </button>
        </div>
      </div>
    `;
  }).join('');

  container.querySelectorAll('.ep-row').forEach((row) => {
    const ep = episodes[Number(row.dataset.idx)];
    row.querySelector('[data-action="play"]').onclick = () => {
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
      renderEpisodeRows(container, episodes, show);
    };
    row.querySelector('[data-action="tl"]').onclick = () => {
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
    row.querySelector('[data-action="download"]').onclick = async (e) => {
      const btn = e.currentTarget;
      if (state.offlineMeta[ep.audioUrl]) {
        await removeOfflineEpisode(ep.audioUrl);
        renderEpisodeRows(container, episodes, show);
      } else {
        await downloadEpisodeOffline(ep, show, btn);
        renderEpisodeRows(container, episodes, show);
      }
    };
  });
}

// ===== OFFLINE CACHE MANAGER =====
async function downloadEpisodeOffline(ep, show, btn) {
  if (!('caches' in window)) {
    showToast('不支援離線快取');
    return;
  }
  btn.textContent = '下載中';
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
      } catch {}
    }

    if (!response) {
      response = await fetch(ep.audioUrl, { mode: 'no-cors' });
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
    showToast('已下載');
  } catch {
    showToast('下載失敗');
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
  showToast('已刪除快取');
}

async function renderOfflineList() {
  const listEl = document.getElementById('offline-list');
  const statsEl = document.getElementById('offline-stats');
  const items = Object.values(state.offlineMeta).sort((a, b) => b.savedAt - a.savedAt);

  if (navigator.storage && navigator.storage.estimate) {
    const est = await navigator.storage.estimate();
    const usedMB = ((est.usage || 0) / (1024 * 1024)).toFixed(1);
    statsEl.textContent = `${items.length} 集 · ${usedMB} MB`;
  } else {
    statsEl.textContent = `${items.length} 集`;
  }

  if (!items.length) {
    listEl.innerHTML = `<div class="muted" style="padding:14px 4px;">無已下載集數</div>`;
    return;
  }

  listEl.innerHTML = items.map((ep, i) => `
    <div class="ep-row" data-oi="${i}">
      <button class="ep-play-btn" data-action="play" aria-label="播放">${ICONS.play}</button>
      <div class="ep-info">
        <div class="ep-title">${escapeHtml(ep.title)}</div>
        <div class="ep-sub"><span>${escapeHtml(ep.showName)}</span></div>
      </div>
      <div class="ep-actions">
        <button class="mini-btn" data-action="tl">曲目表</button>
        <button class="mini-btn danger" data-action="del">刪除</button>
      </div>
    </div>
  `).join('');

  listEl.querySelectorAll('.ep-row').forEach((row) => {
    const ep = items[Number(row.dataset.oi)];
    row.querySelector('[data-action="play"]').onclick = () => playTrack(ep);
    row.querySelector('[data-action="tl"]').onclick = () => openTracklistFor(ep);
    row.querySelector('[data-action="del"]').onclick = async () => {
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

  const saved = state.resumeMap[track.audioUrl];
  audioEl.onloadedmetadata = () => {
    if (saved && saved > 10 && saved < audioEl.duration - 20) {
      audioEl.currentTime = saved;
    }
  };

  audioEl.play().catch(() => {
    showToast('無法播放此音訊');
  });

  document.getElementById('player-title').textContent = track.title;
  document.getElementById('player-show').textContent = track.showName;
  const artBox = document.getElementById('player-art');
  artBox.innerHTML = track.artwork ? `<img src="${track.artwork}" alt="" />` : '';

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
    sub.textContent = '未選擇集數';
    linksEl.innerHTML = `
      <a class="ext-link tl" href="https://www.1001tracklists.com/" target="_blank" rel="noopener">1001TL</a>
      <a class="ext-link tl" href="https://www.mixesdb.com/w/Main_Page?show=charts" target="_blank" rel="noopener">MixesDB</a>
    `;
    parsedEl.textContent = '無資料';
    customInput.value = '';
    return;
  }

  tlDrawer.dataset.activeKey = target.audioUrl || target.id;
  sub.textContent = target.title;

  const q = target.tracklistQuery || `${target.showName} ${target.title}`;
  linksEl.innerHTML = `
    <a class="ext-link tl" href="https://www.1001tracklists.com/search/result.php?main_search=${encodeURIComponent(q)}" target="_blank" rel="noopener">1001TL</a>
    <a class="ext-link tl" href="https://www.mixesdb.com/w/index.php?search=${encodeURIComponent(q)}" target="_blank" rel="noopener">MixesDB</a>
  `;

  const customText = state.customTracklists[tlDrawer.dataset.activeKey] || '';
  customInput.value = customText;

  const combined = customText
    ? `${customText}\n\n${target.description || ''}`.trim()
    : (target.description || '無曲目表');

  parsedEl.innerHTML = linkifyTimestamps(escapeHtml(combined));
  parsedEl.querySelectorAll('.ts-chip').forEach((btn) => {
    btn.onclick = () => {
      const sec = Number(btn.dataset.sec);
      if (state.currentTrack && state.currentTrack.audioUrl === target.audioUrl) {
        audioEl.currentTime = sec;
        if (audioEl.paused) audioEl.play();
      } else {
        showToast('請先播放此集');
      }
    };
  });
}

function linkifyTimestamps(safeText) {
  return safeText.replace(/\[?(\d{1,2}:\d{2}(?::\d{2})?)\]?/g, (match, timeStr) => {
    const parts = timeStr.split(':').map(Number);
    const sec = parts.length === 3
      ? parts[0] * 3600 + parts[1] * 60 + parts[2]
      : parts[0] * 60 + parts[1];
    return `<button class="ts-chip" data-sec="${sec}">${timeStr}</button>`;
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
    <title>MixSet Hub</title>
  </head>
  <body>
    <outline text="MixSet Hub">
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
  showToast(`已匯出 ${uniqueFeeds.size} 個 RSS`);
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

  const playBtn = document.getElementById('btn-play-pause');
  const seekBar = document.getElementById('seek-bar');

  playBtn.onclick = () => {
    if (!audioEl.src) {
      showToast('請先選擇集數');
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

  audioEl.addEventListener('play', () => { playBtn.innerHTML = ICONS.pause; });
  audioEl.addEventListener('pause', () => { playBtn.innerHTML = ICONS.play; });

  let lastSave = 0;
  audioEl.addEventListener('timeupdate', () => {
    const cur = audioEl.currentTime || 0;
    const dur = audioEl.duration || 0;
    document.getElementById('time-current').textContent = formatTime(cur);
    document.getElementById('time-duration').textContent = formatTime(dur);
    if (dur > 0) {
      const pct = (cur / dur) * 100;
      seekBar.value = pct;
      seekBar.style.background = `linear-gradient(to right, var(--accent) ${pct}%, var(--border) ${pct}%)`;
    }

    if (state.currentTrack && Date.now() - lastSave > 5000) {
      lastSave = Date.now();
      state.resumeMap[state.currentTrack.audioUrl] = cur;
      localStorage.setItem(LS_RESUME, JSON.stringify(state.resumeMap));
    }
  });

  seekBar.addEventListener('input', () => {
    const pct = Number(seekBar.value);
    seekBar.style.background = `linear-gradient(to right, var(--accent) ${pct}%, var(--border) ${pct}%)`;
    if (audioEl.duration) {
      audioEl.currentTime = (pct / 100) * audioEl.duration;
    }
  });

  document.getElementById('btn-speed').onclick = (e) => {
    state.speedIndex = (state.speedIndex + 1) % state.speeds.length;
    const sp = state.speeds[state.speedIndex];
    audioEl.playbackRate = sp;
    e.target.textContent = `${sp.toFixed(sp % 1 === 0 ? 1 : 2)}x`;
  };

  const sleepSteps = [0, 15, 30, 60];
  document.getElementById('btn-sleep').onclick = (e) => {
    const nextIdx = (sleepSteps.indexOf(state.sleepMinutes) + 1) % sleepSteps.length;
    state.sleepMinutes = sleepSteps[nextIdx];
    clearTimeout(state.sleepTimerId);
    if (state.sleepMinutes === 0) {
      e.target.textContent = '定時';
      showToast('已關閉定時');
    } else {
      e.target.textContent = `${state.sleepMinutes}m`;
      showToast(`${state.sleepMinutes} 分鐘後暫停`);
      state.sleepTimerId = setTimeout(() => {
        audioEl.pause();
        state.sleepMinutes = 0;
        e.target.textContent = '定時';
      }, state.sleepMinutes * 60 * 1000);
    }
  };

  document.getElementById('btn-open-tl').onclick = () => {
    if (tlDrawer.classList.contains('hidden')) openTracklistFor(state.currentTrack);
    else tlDrawer.classList.add('hidden');
  };
  document.getElementById('btn-close-tl').onclick = () => tlDrawer.classList.add('hidden');

  document.getElementById('btn-save-tl').onclick = () => {
    const key = tlDrawer.dataset.activeKey;
    if (!key) return showToast('未選擇集數');
    state.customTracklists[key] = document.getElementById('tl-custom-input').value.trim();
    localStorage.setItem(LS_CUSTOM_TL, JSON.stringify(state.customTracklists));
    renderTracklistContent(state.currentTrack);
    showToast('已儲存');
  };

  document.getElementById('btn-clear-tl').onclick = () => {
    const key = tlDrawer.dataset.activeKey;
    if (!key) return;
    delete state.customTracklists[key];
    localStorage.setItem(LS_CUSTOM_TL, JSON.stringify(state.customTracklists));
    document.getElementById('tl-custom-input').value = '';
    renderTracklistContent(state.currentTrack);
  };

  document.getElementById('btn-clear-offline').onclick = async () => {
    if ('caches' in window) await caches.delete(AUDIO_CACHE);
    state.offlineMeta = {};
    localStorage.setItem(LS_OFFLINE_META, '{}');
    updateCounts();
    renderOfflineList();
    showToast('已清空');
  };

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
    showToast('已儲存');
  };

  document.getElementById('btn-clear-rss-cache').onclick = () => {
    localStorage.removeItem(LS_RSS_CACHE);
    showToast('已清除快取');
  };

  document.getElementById('btn-refresh-latest').onclick = () => loadLatestEpisodes(true);
  document.getElementById('btn-toggle-latest').onclick = (e) => {
    state.latestCollapsed = !state.latestCollapsed;
    e.target.textContent = state.latestCollapsed ? '展開' : '收合';
    renderLatestList();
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
