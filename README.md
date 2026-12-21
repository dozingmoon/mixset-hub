# MixSet Hub — 跨平台電音混音電台主控台（PWA）

零框架、純靜態網頁設計，一次涵蓋清單中 **26 個 Trance / Progressive / Techno / House 電台、經典存檔與商業合輯**，支援 **iOS / Android / Windows / macOS** 四平台以同一介面收聽。

## 核心功能
- **完整收錄 26 個節目／合輯**：依 5 大曲風分類（Melodic & Progressive、Trance & Uplifting、Dark / Techno / mau5trap、UK & Tech House、Classic & Live Archive），支援即時搜尋與最愛收藏。
- **原生背景播放（Media Session API）**：16 個驗證 RSS 節目可直接在頁內以 `<audio>` 播放，iOS / Android 鎖屏顯示封面與播放／快進 30s／倒退 15s 控制，並自動記憶斷點續播、倍速與睡眠定時器。
- **離線快取下載**：透過 Service Worker 與瀏覽器 Cache API，將 RSS 單集快取至本機，離線（捷運／飛航模式）可在「已下載離線」分頁直接播放。
- **同介面整合 Tracklist 曲目表抽屜**：
  - 自動讀取 RSS 節目簡介中的曲目表，並將時間戳（如 `00:15:30`、`12:34`）轉成**可點擊跳轉的按鈕**。
  - 一鍵帶入集數關鍵字開啟 **1001Tracklists** 與 **MixesDB**。
  - 支援貼上自訂曲目表並永久儲存於本機。
- **混合播放交棒**：針對商業合輯與無完整 RSS 的節目（ASOT / ABGT / Nothing But... / BBC Essential Mix / Transitions / mau5trap），桌機支援頁內嵌入試聽，手機一鍵喚起你的 **Spotify Premium** 或 **SoundCloud / YouTube**。
- **一鍵匯出 OPML**：隨時將所有驗證 RSS 匯出成標準 `.opml`，可同時匯入 Pocket Casts / Apple Podcasts。

---

## 本機試跑（Windows / macOS / Linux）

因為 PWA（ES Modules 與 Service Worker）需要透過 HTTP/HTTPS 載入，在專案目錄執行：

```bash
python3 -m http.server 8080
```

打開瀏覽器前往 `http://localhost:8080` 即可使用。

---

## 免費部署到四平台通用網址（推薦）

部署成 HTTPS 網址後，即可在 **iOS Safari（加入主畫面）**、**Android Chrome（安裝應用程式）**、**Windows / macOS 瀏覽器** 以 PWA 獨立視窗執行：

### 方式 1：Cloudflare Pages（最簡單，免 Git 也可拖拉上傳）
1. 登入 [Cloudflare Dashboard](https://dash.cloudflare.com/) → **Workers & Pages** → **Create** → **Pages** → **Direct Upload**。
2. 直接把整個 `mixset-hub` 資料夾拖進去，30 秒即獲得 `https://你的名稱.pages.dev` 免費 HTTPS 網址。

### 方式 2：GitHub Pages
1. 在 GitHub 建立一個新 Repository，把 `mixset-hub` 內所有檔案推上去。
2. 到 **Settings → Pages → Source** 選 `main` 分支根目錄儲存，即獲得 `https://你的帳號.github.io/mixset-hub/`。

---

## （選填）10 行免費 Cloudflare Worker 自訂 CORS Proxy

App 預設已內建多重公開備援（直連 → `rss2json` → `allorigins`）。如果未來想讓**所有 RSS 集數抓取與離線下載 100% 最速不限流**，可在 Cloudflare Workers 貼上這段免費程式碼，並將產出的網址填入 App 右上角「⚙️ 設定 → 自訂 CORS Proxy」：

```js
export default {
  async fetch(request) {
    const target = new URL(request.url).searchParams.get('url');
    if (!target) return new Response('Missing url', { status: 400 });
    const res = await fetch(target, { headers: { 'User-Agent': 'MixSetHub/1.0' } });
    const headers = new Headers(res.headers);
    headers.set('Access-Control-Allow-Origin', '*');
    return new Response(res.body, { status: res.status, headers });
  }
};
```
