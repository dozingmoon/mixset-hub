// All 26 shows & compilations curated from the user's research notes
// Verified RSS feeds & artwork fetched via Apple Podcasts / iTunes Lookup API

export const GENRES = [
  { id: 'all', label: '全部節目 (29)', color: '#38bdf8' },
  { id: 'melodic', label: 'Melodic & Progressive', color: '#38bdf8' },
  { id: 'trance', label: 'Trance & Uplifting', color: '#a855f7' },
  { id: 'dark', label: 'Dark / Techno / mau5trap', color: '#f43f5e' },
  { id: 'house', label: 'UK & Tech House', color: '#10b981' },
  { id: 'archive', label: 'Classic & Live Archive', color: '#f59e0b' }
];

export const SHOWS = [
  // ===== MELODIC & PROGRESSIVE =====
  {
    id: 'tritonia',
    name: 'Tritonia',
    host: 'Tritonal',
    genre: 'melodic',
    frequency: '每週',
    duration: '1 小時',
    mode: 'rss',
    description: 'Enhanced Music 旗艦電台，主打旋律 Progressive House 與能量感十足的 Trance 混音。',
    rss: 'https://tritonia.libsyn.com/rss',
    artwork: 'https://is1-ssl.mzstatic.com/image/thumb/Podcasts125/v4/ce/d4/77/ced4770f-9c9e-6470-9183-8494d5fef284/mza_10482757998531424394.jpeg/600x600bb.jpg',
    links: {
      spotify: 'https://open.spotify.com/search/Tritonia%20Tritonal',
      soundcloud: 'https://soundcloud.com/tritonalmusic',
      youtube: 'https://www.youtube.com/results?search_query=Tritonia+Tritonal',
      applePodcasts: 'https://podcasts.apple.com/search?term=Tritonia'
    },
    tracklistQuery: 'Tritonia Tritonal'
  },
  {
    id: 'colorcast',
    name: 'Colorcast',
    host: 'Colorize (Enhanced)',
    genre: 'melodic',
    frequency: '每週',
    duration: '1 小時',
    mode: 'rss',
    description: 'Tritonal 姊妹廠牌 Colorize（倫敦）出品，由 Matt Fax、Estiva、PRAANA 等旗下藝人輪流主理 Deep / Melodic / Progressive House。',
    rss: 'https://app.syndicast.co.uk/show/rss/colorcast-2',
    artwork: 'https://is1-ssl.mzstatic.com/image/thumb/Podcasts211/v4/a7/af/f6/a7aff663-eb9f-ad2c-3506-e7df4141e9cd/mza_5969403160718795147.png/600x600bb.jpg',
    links: {
      spotify: 'https://open.spotify.com/search/Colorcast%20Colorize',
      soundcloud: 'https://soundcloud.com/colorize-enhanced/sets/colorcast',
      youtube: 'https://www.youtube.com/playlist?list=PLIKEdPWNarmqp2we1APEmk9eH_dFQoVYF',
      applePodcasts: 'https://podcasts.apple.com/us/podcast/colorcast/id1533428884',
      website: 'https://www.colorizemusic.com/radio'
    },
    embed: {
      type: 'youtube',
      url: 'https://www.youtube.com/embed/videoseries?list=PLIKEdPWNarmqp2we1APEmk9eH_dFQoVYF'
    },
    tracklistQuery: 'Colorcast Radio'
  },
  {
    id: 'euphonic-sessions',
    name: 'Euphonic Sessions',
    host: 'Kyau & Albert',
    genre: 'melodic',
    frequency: '每月',
    duration: '2 小時',
    mode: 'rss',
    description: '德國老牌雙人組 Kyau & Albert 每月精選的 Melodic Progressive Trance 與 House 混音。',
    rss: 'http://www.kyauandalbert.com/EuphonicSessions-Podcast-KyauandAlbert.xml',
    artwork: 'https://is1-ssl.mzstatic.com/image/thumb/Podcasts115/v4/5c/dd/db/5cdddbe4-ea0b-2457-052f-e4b1b3479a99/mza_8326000816953254152.jpg/600x600bb.jpg',
    links: {
      spotify: 'https://open.spotify.com/search/Euphonic%20Sessions%20Kyau%20Albert',
      soundcloud: 'https://soundcloud.com/kyauandalbert',
      youtube: 'https://www.youtube.com/results?search_query=Euphonic+Sessions+Kyau+Albert'
    },
    tracklistQuery: 'Kyau Albert Euphonic Sessions'
  },
  {
    id: 'anjunadeep-edition',
    name: 'The Anjunadeep Edition',
    host: 'Anjunadeep Label',
    genre: 'melodic',
    frequency: '每週',
    duration: '1 小時',
    mode: 'hybrid',
    description: 'Anjunadeep 官方週更深度旋律電子電台。官方 Podcast 已停更，可透過 SoundCloud、YouTube 或 PROGRAMIQA 轉播源收聽。',
    rss: 'https://promodj.com/programiqaradio/podcast.xml',
    rssFilter: 'anjunadeep',
    artwork: 'https://is1-ssl.mzstatic.com/image/thumb/Podcasts221/v4/41/04/e5/4104e59a-a73a-2f10-488e-2729fe17daf8/mza_4510492561577188687.jpg/600x600bb.jpg',
    links: {
      spotify: 'https://open.spotify.com/search/Anjunadeep%20Edition',
      soundcloud: 'https://soundcloud.com/anjunadeep/sets/theanjunadeepedition',
      youtube: 'https://www.youtube.com/anjunadeep',
      mixcloud: 'https://www.mixcloud.com/discover/anjunadeep-edition/'
    },
    tracklistQuery: 'The Anjunadeep Edition'
  },
  {
    id: 'wym-radio',
    name: 'Wake Your Mind Radio (WYM)',
    host: 'Cosmic Gate',
    genre: 'melodic',
    frequency: '每週',
    duration: '1 小時',
    mode: 'rss',
    description: '德國傳奇電音計畫 Cosmic Gate（Nic Chagall 主理）每週 1 小時 Progressive House、Trance 與 Melodic Techno。',
    rss: 'https://cosmic-gate.de/podcast/wym.xml',
    artwork: 'https://is1-ssl.mzstatic.com/image/thumb/Podcasts221/v4/a2/0f/38/a20f3823-4956-49b4-62c5-089a8a752bee/mza_7991831802521636467.jpeg/600x600bb.jpg',
    links: {
      spotify: 'https://open.spotify.com/playlist/7yDJ2oF8qurtSD6Y1sXLvz',
      soundcloud: 'https://soundcloud.com/cosmicgateofficial/sets/cosmic-gate-wym-radio',
      youtube: 'https://www.youtube.com/@WYMradio',
      mixcloud: 'https://www.mixcloud.com/CosmicGate/',
      applePodcasts: 'https://podcasts.apple.com/us/podcast/cosmic-gate-wym-radio/id862312494'
    },
    embed: {
      type: 'spotify',
      url: 'https://open.spotify.com/embed/playlist/7yDJ2oF8qurtSD6Y1sXLvz?utm_source=generator'
    },
    tracklistQuery: 'Cosmic Gate Wake Your Mind Radio'
  },
  {
    id: 'dialekt-radio',
    name: 'Dialekt Radio',
    host: 'Sultan + Shepard',
    genre: 'melodic',
    frequency: '每週',
    duration: '1 小時',
    mode: 'rss',
    description: '加拿大雙人組 Sultan + Shepard 主持的 Deep / Melodic / Progressive House 週更電台。',
    rss: 'https://feeds.simplecast.com/3dnPjov_',
    artwork: 'https://is1-ssl.mzstatic.com/image/thumb/Podcasts211/v4/93/94/f4/9394f403-18b6-df8e-d2d0-5fef2cfe05a4/mza_1242382149303934106.jpg/600x600bb.jpg',
    links: {
      spotify: 'https://open.spotify.com/search/Dialekt%20Radio%20Sultan%20Shepard',
      soundcloud: 'https://soundcloud.com/sultanshepard',
      youtube: 'https://www.youtube.com/results?search_query=Sultan+Shepard+Dialekt+Radio',
      mixcloud: 'https://www.mixcloud.com/discover/dialekt-radio/',
      applePodcasts: 'https://podcasts.apple.com/podcast/sultan-shepard-present-dialekt-radio/id1494045070',
      website: 'https://sultanshepard.com/'
    },
    tracklistQuery: 'Sultan Shepard Dialekt Radio'
  },

  // ===== TRANCE & UPLIFTING =====
  {
    id: 'resonation-radio',
    name: 'Resonation Radio',
    host: 'Ferry Corsten',
    genre: 'trance',
    frequency: '每週',
    duration: '1 小時',
    mode: 'rss',
    description: '荷蘭傳奇 DJ Ferry Corsten 策劃，融合 Melodic Techno、Progressive 與經典 Trance。',
    rss: 'https://corstenscountdown.radiopush.net/podcast.xml',
    artwork: 'https://is1-ssl.mzstatic.com/image/thumb/Podcasts115/v4/05/7b/e8/057be853-de12-3fab-428d-dbbddcf3d34f/mza_11514350819354899657.jpg/600x600bb.jpg',
    links: {
      spotify: 'https://open.spotify.com/search/Resonation%20Radio%20Ferry%20Corsten',
      soundcloud: 'https://soundcloud.com/ferry-corsten/sets/resonation-radio/1000',
      youtube: 'https://www.youtube.com/watch?v=9k_kV1SgcZw',
      website: 'https://www.my959.com/shows/resonation/'
    },
    tracklistQuery: 'Ferry Corsten Resonation Radio'
  },
  {
    id: 'find-your-harmony',
    name: 'Find Your Harmony Radioshow',
    host: 'Andrew Rayel',
    genre: 'trance',
    frequency: '每週',
    duration: '2 小時',
    mode: 'rss',
    description: 'Andrew Rayel 主持的高能量 Trance、Progressive 與 Melodic Techno 週更電台。',
    rss: 'https://feed.podbean.com/andrewrayel/feed.xml',
    artwork: 'https://is1-ssl.mzstatic.com/image/thumb/Podcasts211/v4/3b/31/8a/3b318a99-3ded-230c-07c9-271704a4818a/mza_2359049976259742432.jpg/600x600bb.jpg',
    links: {
      spotify: 'https://open.spotify.com/search/Find%20Your%20Harmony%20Andrew%20Rayel',
      soundcloud: 'https://soundcloud.com/andrewrayel/sets/find-your-harmony-radioshow',
      youtube: 'https://www.youtube.com/watch?v=ek0aR7pwn0I',
      website: 'https://andrewrayel.net/fyh-radioshow/'
    },
    tracklistQuery: 'Andrew Rayel Find Your Harmony'
  },
  {
    id: 'pure-trance-radio',
    name: 'Pure Trance Radio',
    host: 'Solarstone',
    genre: 'trance',
    frequency: '每週',
    duration: '2 小時',
    mode: 'rss',
    description: '英國資深 Trance 製作人 Richard Mowatt (Solarstone) 主持，每週 2 小時純粹 Progressive 與 Uplifting Trance 旅程。',
    rss: 'https://feed.podbean.com/richve/feed.xml',
    artwork: 'https://is1-ssl.mzstatic.com/image/thumb/Podcasts125/v4/1f/f3/a7/1ff3a7d1-f67a-caf9-b452-9cbabd4df121/mza_18270796992898980434.jpg/600x600bb.jpg',
    links: {
      spotify: 'https://open.spotify.com/search/Pure%20Trance%20Radio%20Solarstone',
      soundcloud: 'https://soundcloud.com/solarstone/sets/pure-trance-radio',
      youtube: 'https://www.youtube.com/solarstone'
    },
    tracklistQuery: 'Solarstone Pure Trance Radio'
  },
  {
    id: 'asot',
    name: 'A State of Trance (ASOT)',
    host: 'Armin van Buuren',
    genre: 'trance',
    frequency: '每週',
    duration: '2 小時',
    mode: 'spotify',
    description: '全球最具指標性的 Trance 旗艦電台（Armin van Buuren ASOT Radio 官方 Spotify 全部專輯）。',
    rss: null,
    artwork: 'https://image-cdn-ak.spotifycdn.com/image/ab676161000051741a2fd2e95aa1388e393214d1',
    links: {
      spotify: 'https://open.spotify.com/artist/25mFVpuABa9GkGcj9eOPce/discography/album',
      soundcloud: 'https://soundcloud.com/astateoftrance',
      youtube: 'https://www.youtube.com/astateoftrance'
    },
    embed: {
      type: 'spotify',
      url: 'https://open.spotify.com/embed/artist/25mFVpuABa9GkGcj9eOPce?utm_source=generator'
    },
    tracklistQuery: 'Armin van Buuren A State Of Trance'
  },
  {
    id: 'abgt',
    name: 'Group Therapy (ABGT)',
    host: 'Above & Beyond',
    genre: 'trance',
    frequency: '每週',
    duration: '2 小時',
    mode: 'hybrid',
    description: 'Above & Beyond 週更電台。Spotify Premium 支援官方分軌離線收聽；本介面亦可透過 PROGRAMIQA 轉播 RSS 直接收聽免費完整集數。',
    rss: 'https://promodj.com/programiqaradio/podcast.xml',
    rssFilter: 'group therapy',
    artwork: 'https://is1-ssl.mzstatic.com/image/thumb/Podcasts221/v4/41/04/e5/4104e59a-a73a-2f10-488e-2729fe17daf8/mza_4510492561577188687.jpg/600x600bb.jpg',
    links: {
      spotify: 'https://open.spotify.com/artist/7HXnQUEKHiWvUqSIR9ydOC',
      soundcloud: 'https://soundcloud.com/aboveandbeyond',
      youtube: 'https://www.youtube.com/channel/UCVE-ybBDg3UHSUylEVdPAsw',
      mixcloud: 'https://www.mixcloud.com/abovebeyondgrouptherapy/',
      applePodcasts: 'https://podcasts.apple.com/tw/podcast/above-beyond-group-therapy-702-with-squ4re-702/id1839309598?i=1000800963772'
    },
    embed: {
      type: 'spotify',
      url: 'https://open.spotify.com/embed/artist/7HXnQUEKHiWvUqSIR9ydOC?utm_source=generator'
    },
    tracklistQuery: 'Above Beyond Group Therapy'
  },
  {
    id: 'fsoe',
    name: 'Future Sound of Egypt (FSOE)',
    host: 'Aly & Fila',
    genre: 'trance',
    frequency: '每週',
    duration: '2 小時',
    mode: 'hybrid',
    description: '埃及 Uplifting Trance 雙人組 Aly & Fila 旗艦電台。RSS 含精選／SoundCloud 源，完整分軌離線版建議用 Spotify Premium。',
    rss: 'https://feeds.soundcloud.com/users/soundcloud:users:9910169/sounds.rss',
    artwork: 'https://is1-ssl.mzstatic.com/image/thumb/Podcasts113/v4/c9/a5/5a/c9a55adf-f00f-34a3-7c68-bb56ca61de02/mza_2830039604399398452.jpg/600x600bb.jpg',
    links: {
      spotify: 'https://open.spotify.com/playlist/57DYs1UhA67BwxrcQIxikW',
      soundcloud: 'https://soundcloud.com/alyandfila/sets/future-sound-of-egypt-radio',
      youtube: 'https://www.youtube.com/channel/UCxorqWY2sO5Ht6znRCm8Kaw',
      applePodcasts: 'https://podcasts.apple.com/us/podcast/aly-fila-pres-future-sound-of-egypt-radio/id434317270'
    },
    embed: {
      type: 'spotify',
      url: 'https://open.spotify.com/embed/playlist/57DYs1UhA67BwxrcQIxikW?utm_source=generator'
    },
    tracklistQuery: 'Aly Fila Future Sound Of Egypt'
  },
  {
    id: 'gdjb',
    name: 'Global DJ Broadcast (GDJB)',
    host: 'Markus Schulz',
    genre: 'trance',
    frequency: '每週',
    duration: '2 小時',
    mode: 'rss',
    description: '少數仍在官方 Podcast RSS 發布完整 2 小時免費集數的大型 Trance 旗艦電台，兼顧深沉 Progressive 與高能量巡演實況。',
    rss: 'https://feed.podbean.com/gdjb/feed.xml',
    artwork: 'https://is1-ssl.mzstatic.com/image/thumb/Podcasts221/v4/23/08/f9/2308f97c-ed7c-699e-06dc-a74f24ae0def/mza_14382634654298299850.jpg/600x600bb.jpg',
    links: {
      spotify: 'https://open.spotify.com/search/Global%20DJ%20Broadcast%20Markus%20Schulz',
      soundcloud: 'https://soundcloud.com/markusschulz/sets/gdjb2026',
      youtube: 'https://www.youtube.com/c/GlobalDJBroadcast',
      applePodcasts: 'https://podcasts.apple.com/us/podcast/markus-schulz-presents-global-dj-broadcast/id460107093'
    },
    tracklistQuery: 'Markus Schulz Global DJ Broadcast'
  },

  // ===== DARK / TECHNO / MAU5TRAP =====
  {
    id: 'mau5trap-radio',
    name: 'mau5trap radio',
    host: 'deadmau5 & Guests',
    genre: 'dark',
    frequency: '每週',
    duration: '1 小時',
    mode: 'external',
    description: '暗黑 Progressive House、Electro、Midtempo 與 Techno，集結 deadmau5、No Mana、ATTLAS、Julian Gray 等廠牌藝人。官方在 Apple Music，免費收聽靠 YouTube 與 SoundCloud。',
    rss: null,
    artwork: '',
    badge: 'M5',
    links: {
      spotify: 'https://open.spotify.com/search/mau5trap',
      soundcloud: 'https://soundcloud.com/juliangray/julian-gray-guest-mix-deadmau5',
      youtube: 'https://www.youtube.com/mau5trap',
      appleMusic: 'https://music.apple.com/us/curator/mau5trap-presents/1089326984'
    },
    tracklistQuery: 'mau5trap radio deadmau5'
  },
  {
    id: 'epic-radio',
    name: 'EPIC Radio',
    host: 'Eric Prydz',
    genre: 'dark',
    frequency: '不定期 / 經典庫',
    duration: '1–2 小時',
    mode: 'rss',
    description: '催眠感極強的 Progressive House 與暗黑旋律 Techno（Pryda / Cirez D），與 mau5trap 血脈最接近的必聽電台。',
    rss: 'https://feed.podtoo.com/distro/S7wt42eg',
    artwork: 'https://is1-ssl.mzstatic.com/image/thumb/Podcasts211/v4/6c/ce/34/6cce346e-abe7-5c93-2973-caa267343065/mza_2292694499116176811.jpg/600x600bb.jpg',
    links: {
      spotify: 'https://open.spotify.com/search/Eric%20Prydz%20EPIC%20Radio',
      soundcloud: 'https://soundcloud.com/eric-prydz',
      youtube: 'https://www.youtube.com/results?search_query=Eric+Prydz+EPIC+Radio'
    },
    tracklistQuery: 'Eric Prydz EPIC Radio'
  },
  {
    id: 'drumcode-radio',
    name: 'Drumcode Radio',
    host: 'Adam Beyer',
    genre: 'dark',
    frequency: '每週',
    duration: '1 小時',
    mode: 'rss',
    description: '驅動力極強的高峰時段暗黑 Techno，呼應 deadmau5 (Testpilot) 較重型的一面，提供完整免費 RSS。',
    rss: 'https://drumcode.libsyn.com/rss',
    artwork: 'https://is1-ssl.mzstatic.com/image/thumb/Podcasts6/v4/e0/2b/ed/e02bedd8-ea64-5443-1737-bde8119ef3e9/mza_7687540957139461621.jpg/600x600bb.jpg',
    links: {
      spotify: 'https://open.spotify.com/search/Drumcode%20Radio%20Adam%20Beyer',
      soundcloud: 'https://soundcloud.com/adambeyer/sets/drumcode-radio-live',
      youtube: 'https://www.youtube.com/results?search_query=Drumcode+Radio+Live'
    },
    tracklistQuery: 'Adam Beyer Drumcode Radio'
  },
  {
    id: 'transitions',
    name: 'Transitions',
    host: 'John Digweed',
    genre: 'dark',
    frequency: '每週',
    duration: '2 小時',
    mode: 'external',
    description: '深沉、充滿氛圍感的地下 Progressive House 與 Techno 殿堂級 2 小時週更混音。可於 SoundCloud、Mixcloud 與 Bedrock YouTube 免費收聽。',
    rss: null,
    artwork: '',
    badge: 'JD',
    links: {
      spotify: 'https://open.spotify.com/search/John%20Digweed%20Transitions',
      soundcloud: 'https://soundcloud.com/john-digweed',
      youtube: 'https://www.youtube.com/results?search_query=John+Digweed+Transitions+Bedrock',
      mixcloud: 'https://www.mixcloud.com/johndigweed/'
    },
    tracklistQuery: 'John Digweed Transitions'
  },
  {
    id: 'exhale-radio',
    name: 'Exhale Radio',
    host: 'Amelie Lens',
    genre: 'dark',
    frequency: '每週',
    duration: '1 小時',
    mode: 'external',
    description: '快節奏、暗黑且帶 Acid 質感的硬派 Techno 週更電台，於 SoundCloud、YouTube 與 Mixcloud 免費收聽。',
    rss: null,
    artwork: '',
    badge: 'EX',
    links: {
      spotify: 'https://open.spotify.com/search/Amelie%20Lens%20Exhale',
      soundcloud: 'https://soundcloud.com/amelielens',
      youtube: 'https://www.youtube.com/results?search_query=Amelie+Lens+Exhale+Radio',
      mixcloud: 'https://www.mixcloud.com/discover/exhale-radio-amelie-lens/'
    },
    tracklistQuery: 'Amelie Lens Exhale Radio'
  },

  // ===== UK & TECH HOUSE =====
  {
    id: 'decades-of-dance-uk',
    name: 'Decades of Dance UK',
    host: 'Ash Hunt & Gav C',
    genre: 'house',
    frequency: '每週三',
    duration: '2 小時',
    mode: 'rss',
    description: '英國布萊頓現場混音，橫跨 40 年舞曲歷史：90s/00s 經典夜店國歌、Ibiza 金曲、現代 House 與客座 DJ。',
    rss: 'https://feed.podbean.com/decadesofdance/feed.xml',
    artwork: 'https://is1-ssl.mzstatic.com/image/thumb/Podcasts211/v4/e1/44/34/e14434d3-93f7-3b8c-0e13-653fcaacd8a4/mza_8837790680517797925.jpg/600x600bb.jpg',
    links: {
      spotify: 'https://open.spotify.com/show/6a4NpjdSQyDu737Q8nXTde',
      mixcloud: 'https://www.mixcloud.com/DecadeDanceDoD/',
      youtube: 'https://www.youtube.com/@DecadesofDanceUK/playlists',
      applePodcasts: 'https://podcasts.apple.com/us/podcast/decades-of-dance-uk/id1831634987',
      website: 'https://decadesofdance.uk/'
    },
    embed: {
      type: 'spotify',
      url: 'https://open.spotify.com/embed/show/6a4NpjdSQyDu737Q8nXTde?utm_source=generator'
    },
    tracklistQuery: 'Decades of Dance UK'
  },
  {
    id: 'defected-radio',
    name: 'Defected Radio',
    host: 'Defected Records',
    genre: 'house',
    frequency: '每週',
    duration: '2 小時',
    mode: 'rss',
    description: '英國指標性 House 廠牌 Defected 週更電台，涵蓋現代與經典 Vocal / Club House。',
    rss: 'https://portal-api.thisisdistorted.com/xml/defected-in-the-house',
    artwork: 'https://is1-ssl.mzstatic.com/image/thumb/Podcasts115/v4/e5/77/bb/e577bb26-2fdc-1f88-75fa-07b27c182175/mza_18400960005851661343.jpg/600x600bb.jpg',
    links: {
      spotify: 'https://open.spotify.com/search/Defected%20Radio',
      soundcloud: 'https://soundcloud.com/defectedrecords',
      youtube: 'https://www.youtube.com/@DefectedMusic'
    },
    tracklistQuery: 'Defected Radio Show'
  },
  {
    id: 'glitterbox-radio',
    name: 'Glitterbox Radio Show',
    host: 'Glitterbox / Melvo Baptiste',
    genre: 'house',
    frequency: '每週',
    duration: '1 小時',
    mode: 'external',
    description: 'Disco、Soulful 與經典 House 派對氛圍，適合輕鬆搖擺的週更混音節目。',
    rss: null,
    artwork: '',
    badge: 'GB',
    links: {
      spotify: 'https://open.spotify.com/search/Glitterbox%20Radio%20Show',
      soundcloud: 'https://soundcloud.com/glitterboxibiza',
      youtube: 'https://www.youtube.com/results?search_query=Glitterbox+Radio+Show',
      mixcloud: 'https://www.mixcloud.com/Glitterbox/'
    },
    tracklistQuery: 'Glitterbox Radio Show'
  },
  {
    id: 'toolroom-radio',
    name: 'Toolroom Radio',
    host: 'Mark Knight',
    genre: 'house',
    frequency: '每週',
    duration: '1–2 小時',
    mode: 'rss',
    description: 'Mark Knight 主持的 Peak-Time Tech House 與夜店國歌指標電台，提供完整免費 RSS。',
    rss: 'https://portal-api.thisisdistorted.com/xml/toolroom-radio',
    artwork: 'https://is1-ssl.mzstatic.com/image/thumb/Podcasts116/v4/96/a9/d9/96a9d945-c9b6-45f6-3823-e2aa9aa2ddb0/mza_9196577580138819683.jpg/600x600bb.jpg',
    links: {
      spotify: 'https://open.spotify.com/search/Toolroom%20Radio%20Mark%20Knight',
      soundcloud: 'https://soundcloud.com/toolroomrecords',
      youtube: 'https://www.youtube.com/@ToolroomRecords'
    },
    tracklistQuery: 'Mark Knight Toolroom Radio'
  },
  {
    id: 'solid-grooves-radio',
    name: 'Solid Grooves Radio',
    host: 'PAWSA & Michael Bibi',
    genre: 'house',
    frequency: '不定期 / 現場',
    duration: '1–2 小時',
    mode: 'external',
    description: '倫敦地下低音重擊 Tech House 指標廠牌 Solid Grooves 精選 Set。',
    rss: null,
    artwork: '',
    badge: 'SG',
    links: {
      spotify: 'https://open.spotify.com/search/Solid%20Grooves',
      soundcloud: 'https://soundcloud.com/solidgrooves-records',
      youtube: 'https://www.youtube.com/results?search_query=Solid+Grooves+Radio+PAWSA+Michael+Bibi'
    },
    tracklistQuery: 'Solid Grooves PAWSA Michael Bibi'
  },
  {
    id: 'repopulate-mars-radio',
    name: 'Repopulate Mars Radio',
    host: 'Lee Foss',
    genre: 'house',
    frequency: '每週',
    duration: '1 小時',
    mode: 'external',
    description: 'Lee Foss 領軍的高能量人聲與高峰時段 Tech House 電台。',
    rss: null,
    artwork: '',
    badge: 'RM',
    links: {
      spotify: 'https://open.spotify.com/search/Repopulate%20Mars%20Lee%20Foss',
      soundcloud: 'https://soundcloud.com/repopulatemars',
      youtube: 'https://www.youtube.com/results?search_query=Repopulate+Mars+Radio+Lee+Foss'
    },
    tracklistQuery: 'Lee Foss Repopulate Mars'
  },
  {
    id: 'punx-up-the-volume',
    name: 'PUNX Up The Volume',
    host: 'MOGUAI',
    genre: 'house',
    frequency: '每週',
    duration: '1 小時',
    mode: 'external',
    description: '德國 DJ / 製作人 MOGUAI 主持的週更混音電台，涵蓋地下 House、Tech House、Techno 與 Progressive。',
    rss: null,
    artwork: '',
    badge: 'PX',
    links: {
      spotify: 'https://open.spotify.com/search/MOGUAI%20PUNX%20Up%20The%20Volume',
      soundcloud: 'https://soundcloud.com/search/sets?q=MOGUAI%20PUNX%20Up%20The%20Volume',
      youtube: 'https://www.youtube.com/results?search_query=MOGUAI+PUNX+Up+The+Volume',
      mixcloud: 'https://www.mixcloud.com/discover/punx-up-the-volume/',
      website: 'https://www.moguai.de/'
    },
    tracklistQuery: 'MOGUAI PUNX Up The Volume'
  },
  {
    id: 'nothing-but-tech-house',
    name: 'Nothing But... Peak Time Tech House',
    host: 'Nothing But Records (Vol. 24+)',
    genre: 'house',
    frequency: '合輯系列',
    duration: '約 2 小時 / 輯',
    mode: 'spotify',
    description: '非連續 Mix Podcast，而是英國廠牌推出的 24–25 首未混音單曲合輯系列（含 Extended Club Mixes）。手機端直接交給你的 Spotify Premium 離線收聽！',
    rss: null,
    artwork: '',
    badge: 'NB',
    links: {
      spotify: 'https://open.spotify.com/album/5X7cMoyNzuEUG2A4sjJUUd',
      youtube: 'https://music.youtube.com/browse/MPREb_vSR7RrDLsnF',
      website: 'https://www.traxsource.com/title/2940225/nothing-but-peak-time-tech-house-vol-24'
    },
    embed: {
      type: 'spotify',
      url: 'https://open.spotify.com/embed/album/5X7cMoyNzuEUG2A4sjJUUd?utm_source=generator'
    },
    tracklistQuery: 'Nothing But Peak Time Tech House'
  },

  // ===== CLASSIC & LIVE ARCHIVE =====
  {
    id: 'bbc-essential-mix',
    name: 'BBC Radio 1 Essential Mix',
    host: 'Pete Tong & Guest DJs',
    genre: 'archive',
    frequency: '每週六 08:00 (台灣)',
    duration: '2 小時',
    mode: 'external',
    description: '1993 年開播至今的殿堂級 2 小時混音節目（含 Jacques Greene 2026/12/19、Carlita、Dusky 等最新集數）。英國以外可透過 SoundCloud、YouTube 免費回放，或 TuneIn 聽 BBC Radio 1 直播。',
    rss: null,
    artwork: '',
    badge: 'R1',
    links: {
      soundcloud: 'https://soundcloud.com/duskymusic/radio-1-essential-mix-05-12-26',
      youtube: 'https://www.youtube.com/watch?v=X8SAM6vI0YQ',
      youtubeArchive: 'https://www.youtube.com/playlist?list=PLdLZFy7mL2cOnUILEZaVyIm4vyw7htVBO',
      liveRadio: 'https://tunein.com/radio/BBC-Radio-1-988-s24939/'
    },
    embed: {
      type: 'youtube',
      url: 'https://www.youtube.com/embed/X8SAM6vI0YQ'
    },
    tracklistQuery: 'BBC Radio 1 Essential Mix'
  },
  {
    id: 'tatw',
    name: 'Trance Around The World (TATW)',
    host: 'Above & Beyond (2004–2012)',
    genre: 'archive',
    frequency: '經典全集 001–450',
    duration: '2 小時',
    mode: 'rss',
    description: 'ABGT 前身傳奇電台！完整收錄 450 集經典旋律與 Uplifting Trance 檔案，支援原生 RSS 直接背景播放與離線下載。',
    rss: 'https://cdn.trancearoundtheworld.co.uk/podcasts/tatw/feed.xml',
    artwork: 'https://is1-ssl.mzstatic.com/image/thumb/Podcasts211/v4/02/11/81/021181fd-4a76-d9ca-0cfb-f48cddbb16bb/mza_5344699203114783846.jpg/600x600bb.jpg',
    links: {
      soundcloud: 'https://soundcloud.com/stuart-sowle/sets/trance-around-the-world',
      youtube: 'https://www.youtube.com/playlist?list=PLPOazq5DUrhiRc-KUzRtH1b2vjxSXnQeT',
      applePodcasts: 'https://podcasts.apple.com/se/podcast/above-beyond-trance-around-the-world/id1860845254',
      website: 'https://archive.org/search?query=Trance+Around+The+World+Above+Beyond'
    },
    embed: {
      type: 'youtube',
      url: 'https://www.youtube.com/embed/videoseries?list=PLPOazq5DUrhiRc-KUzRtH1b2vjxSXnQeT'
    },
    tracklistQuery: 'Above Beyond Trance Around The World'
  },
  {
    id: '1live-dj-session',
    name: '1LIVE DJ Session',
    host: 'WDR 1LIVE / MOGUAI & Guests',
    genre: 'archive',
    frequency: '每週',
    duration: '2 小時',
    mode: 'external',
    description: '德國公共廣播 WDR 1LIVE 週末電子音樂時段，由駐場 DJ MOGUAI 與客座 DJ 演出，無官方公開 RSS。',
    rss: null,
    artwork: '',
    badge: '1L',
    links: {
      spotify: 'https://open.spotify.com/search/1LIVE%20DJ%20Session',
      soundcloud: 'https://soundcloud.com/search?q=1LIVE%20DJ%20Session%20MOGUAI',
      youtube: 'https://www.youtube.com/results?search_query=1LIVE+DJ+Session+MOGUAI',
      mixcloud: 'https://www.mixcloud.com/discover/1live-dj-session/',
      website: 'https://www.wdr.de'
    },
    tracklistQuery: '1LIVE DJ Session'
  }
];
