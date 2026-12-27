import { SoundEngine, TRACK_META } from './audio.js';
import { SkyCanvasEngine } from './canvas-engine.js';

/**
 * Target midnight: 2027-01-01 00:00:00 Asia/Shanghai (UTC+8)
 * Epoch ms: Date.UTC(2026, 11, 31, 16, 0, 0) === 1798732800000
 */
const TARGET_EPOCH_MS = Date.UTC(2026, 11, 31, 16, 0, 0);
const TARGET_TZ = 'Asia/Shanghai';
const IS_PREVIEW = Boolean(window.__PREVIEW_MODE__);

const FORTUNE_CARDS = [
  {
    rarity: 'UR · 0.6%',
    code: 'BUFF // STARLIGHT_2027',
    name: '✦ 星海奔赴 · 满级幸运签 ✦',
    desc: '新海诚云海同款好运已绑定！2027 年你所期待的重逢、愿望与热爱，都会像跨年的彗星一样精准降落在你身边 (ﾉ>ω<)ﾉ',
  },
  {
    rarity: 'SSR · 3.0%',
    code: 'BUFF // GPA_MAX_OUT',
    name: '✦ 逢考必过 · 绩点起飞签 ✦',
    desc: '高数、线代、专业课统统退散！2027 副本解锁「灵感暴击」被动技能，每一场努力都有超出预期的回报 ✨',
  },
  {
    rarity: 'UR · 1.0%',
    code: 'BUFF // FLUFFY_SHEEP',
    name: '✦ 软绵绵 · 羊年暴击顺意签 ✦',
    desc: '获得羊羊少女的专属守护！烦恼自动融化成棉花糖，2027 每天都有睡到自然醒的松弛感与不期而遇的小确幸 🐑💛',
  },
  {
    rarity: 'SSR · 2.5%',
    code: 'BUFF // YOUTH_ETERNAL',
    name: '✦ 盛夏未完 · 青春长明签 ✦',
    desc: '从 2026 的考场到 2027 的新风景，愿你永远热泪盈眶、永远有并肩大笑的队友，把大学和青春过成高燃动漫番！',
  },
  {
    rarity: 'SSR · 2.8%',
    code: 'BUFF // LUCKY_GACHA',
    name: '✦ 欧皇附体 · 万事胜意签 ✦',
    desc: '抽卡十连双金、抢课一发入魂、出门总遇好天气！2027 地球 Online 隐藏幸运值已帮你悄悄调至 MAX ✧',
  },
  {
    rarity: 'SSR · 3.2%',
    code: 'BUFF // GENTLE_BREEZE',
    name: '✦ 晚风温柔 · 心想事成签 ✦',
    desc: '愿你 2027 走过的每一条路都有晚霞作伴，深夜耳机里总有治愈的歌，所有小小心愿都悄悄开花结果 🌸',
  },
];

const STICKERS = {
  head: [
    { main: '贴贴充能中', sub: '(っ´ω`c) ♡' },
    { main: '乖乖摸头杀', sub: '(*/ω＼*) ✨' },
    { main: '烦恼清零啦', sub: 'ヾ(･ω･`｡) 🌸' },
  ],
  wink: [
    { main: '2027 必胜冲鸭', sub: '✌️(≧▽≦)/' },
    { main: '你已经超棒啦!', sub: '(★ω★) ✨' },
    { main: '欧皇附体中', sub: '✧(◍˃̶ᗜ˂̶◍)✩' },
  ],
  bell: [
    { main: '叮铃铃好运来', sub: '🔔 (｡•̀ᴗ-)✧' },
    { main: '逢考必过 MAX', sub: '🍀 (๑•̀ㅂ•́)و' },
    { main: '好运绵绵来', sub: '🐑 ♪♫✧' },
  ],
  cheer: [
    { main: '元气值 +999!', sub: '⚡ヽ(°▽°)ノ' },
    { main: '全速奔赴星海', sub: '🌟 (ง •̀_•́)ง' },
    { main: '2027 高燃开场', sub: '🎉 ٩(ˊᗜˋ*)و' },
  ],
  hug: [
    { main: '抱抱不焦虑', sub: '(つ´∀`)つ ♡' },
    { main: '晚风会拥抱你', sub: '🌸 (´,,•ω•,,)♡' },
    { main: '软绵绵治愈中', sub: '🐑 ☁️ 💛' },
  ],
  wish: [
    { main: '心愿已升空!', sub: '🌠 (｡･ω･｡)ﾉ♡' },
    { main: '约定 2027 实现', sub: '✨ ✧(•̀ω•́ )' },
  ],
};

const SHEEP_LINES = {
  intro: [
    '2027 终于到啦！欢迎来到新海诚时空～可以点夜空放烟花、试试下面的可爱动作，或者给我发一句 2027 小心愿喔 (｡･ω･｡)ﾉ♡',
  ],
  head: [
    '呜哇…摸摸头会被施展「2027 万事顺意 & 逢考必过」的治愈魔法喔 (*/ω＼*)✨',
    '羊角软绵绵的但不能乱捏啦！好吧…看在跨年的份上，只许你再多摸两下 (///▽///)♡',
    '摸摸头～把 2026 所有没说出口的委屈和疲惫都交给我收走吧，2027 只留甜丝丝的好运！',
    '嘿嘿～被夸夸啦！你走过 2026 已经超级勇敢了，新的一年也请好好爱自己呀 (っ´ω`c)',
  ],
  wink: [
    '给你比个大大的耶 ✌️✨ 2027 的每一场挑战，我们都漂漂亮亮通关！(≧▽≦)/',
    '咔嚓！定格此刻最闪闪发光的你～2027 也要像动漫主角一样自信又耀眼喔 (｡•̀ᴗ-)✧',
    '悄悄施展「羊年欧皇暴击术」！抽卡、抢课、考试、天气全都站在你这边 ★ω★',
    '2026 的盛夏已经完美落幕啦，2027 让我们继续笑着向新风景出发吧 ✌️🌸',
  ],
  bell: [
    '叮铃铃～新年小铃铛响啦！听见了吗，那是 2027 的好运正在全速朝你奔来的声音 🔔✧',
    '摇一摇金色铃铛，把高数、早八和焦虑统统摇散～愿你新一年轻松拿捏所有副本！(๑•̀ㅂ•́)و✧',
    '地球 Online 2027 羊年限定铃声已响起！祝你 GPA 与快乐齐飞，朋友常在身旁 ♪♫',
  ],
  cheer: [
    '元气双连跳！加油加油！！不管 2027 想奔赴哪一片星海，绵绵都会在身后为你疯狂打 Call ヽ(°▽°)ノ⚡',
    '哒哒哒～满血复活啦！别怕走得慢，你走的每一步都在靠近闪闪发光的未来喔 ٩(ˊᗜˋ*)و✨',
    '2027 主线任务加载完毕！祝你热血不凉、灵感不断，把日子过成最甜最燃的番剧 🎉🌟',
  ],
  hug: [
    '张开毛绒绒小羊披肩给你一个大大的贴贴！(つ´∀`)つ♡ 累了就歇一歇，不需要时刻满分也超棒的。',
    '抱抱你～如果偶尔觉得未来有点迷茫也没关系，晚风、星光和身边的朋友都会稳稳接住你的 🌸💛',
    '软绵绵治愈能量注入 100%！愿你 2027 的每个深夜都能安稳入睡，每个清晨都有值得期待的小事 ☁️✨',
  ],
  body: [
    '从 2026 的考场走到 2027 的璀璨星海，你已经做得很棒很棒啦！记得多夸夸自己喔 ✿',
    '戳我干嘛呀嘿嘿～快试试下面的「摸摸头 / 比个耶 / 许个愿」，我会给你放专属烟花喔 (｡･ω･｡)ﾉ♡',
  ],
  idle: [
    '悄悄说一句：今天的你也很值得被温柔以待喔～点点夜空一起看场烟花吧 ✨',
    '叮～绵绵巡逻提醒：2027 记得按时吃饭、少熬点夜，开开心心比什么都重要 (っ´ω`c)♡',
    '右上角可以切换两首日漫风治愈纯音乐喔～戴上耳机听更有跨年电影感呢 🎹🌙',
    '有什么 2027 小心愿想藏进星空里吗？点下面「💌 许个愿」告诉我，我帮你放飞它 🌠',
  ],
  giftReady: [
    '哇！！能量条 100% 满格啦！！2027 羊年限定大礼包已经点亮，快拆开抽你的 UR 运势签吧 ✧(◍˃̶ᗜ˂̶◍)✩',
  ],
};

function buildWishReply(wishText) {
  const t = wishText.trim();
  if (/考|绩点|gpa|高数|学|书|专业|研|分/i.test(t)) {
    return {
      pose: 'wink',
      anim: 'anim-cheer',
      mood: 'cheer',
      sticker: { main: '逢考必过 MAX!', sub: '🍀 ✌️(≧▽≦)/' },
      line: `收到你的心愿啦！「${t}」——绵绵立刻给你贴上 2027 学神护符！愿你复习的全考、蒙的全对，绩点一路开挂起飞 ✨🎓`,
    };
  }
  if (/累|焦虑|难过|压力|抱|安慰|迷茫|不想|辛苦/i.test(t)) {
    return {
      pose: 'shy',
      anim: 'anim-hug',
      mood: 'hug',
      sticker: { main: '抱抱不焦虑', sub: '(つ´∀`)つ ♡' },
      line: `摸摸头，给你一个毛绒绒的大抱抱 (つ´∀ˋ)つ♡ 辛苦啦！在 2027 允许自己慢下来喘口气，你已经非常非常努力了，绵绵一直陪着你喔 💛`,
    };
  }
  if (/暴富|钱|发财|欧|抽卡|好运|运气|中奖/i.test(t)) {
    return {
      pose: 'wink',
      anim: 'anim-wink',
      mood: 'cheer',
      sticker: { main: '欧皇暴击 +999', sub: '🌟 ✧(◍˃̶ᗜ˂̶◍)✩' },
      line: `叮铃铃～「${t}」已光速同步给地球 Online 2027 财神与欧皇服务器！愿你新一年惊喜不断、钱包鼓鼓、十连必金 🔔✨`,
    };
  }
  if (/朋友|同学|山大|高中|家人|爱|温柔|喜欢|遇见|重逢/i.test(t)) {
    return {
      pose: 'shy',
      anim: 'anim-headpat',
      mood: 'head',
      sticker: { main: '温柔奔赴你', sub: '🌸 (´,,•ω•,,)♡' },
      line: `好温柔的心愿呀～「${t}」已经化作一颗星光升上夜空啦 🌠 愿 2027 所有珍贵的人都在你身边，所有重逢都恰逢其时 🌸`,
    };
  }
  return {
    pose: 'shy',
    anim: 'anim-cheer',
    mood: 'hug',
    sticker: { main: '心愿已升空!', sub: '🌠 (｡･ω･｡)ﾉ♡' },
    line: `收到啦！「${t}」已经被我放进 2027 第一束心形烟花里升上星空咯 🎆 相信新海诚式的奇迹——这一年，它一定会温柔实现的 ✨`,
  };
}

/**
 * Compute remaining time to 2027-01-01 00:00:00 Asia/Shanghai
 * Uses modern Temporal API when natively available, with offline-safe UTC+8 fallback.
 */
function getCountdownParts(simulatedRemainSec = null) {
  if (simulatedRemainSec !== null) {
    const s = Math.max(0, Math.ceil(simulatedRemainSec));
    return { expired: s <= 0, days: 0, hours: 0, minutes: Math.floor(s / 60), seconds: s % 60 };
  }

  if (typeof globalThis.Temporal !== 'undefined') {
    try {
      const now = Temporal.Now.zonedDateTimeISO(TARGET_TZ);
      const target = Temporal.PlainDate.from('2027-01-01')
        .toPlainDateTime('00:00:00')
        .toZonedDateTime(TARGET_TZ);
      const diff = now.until(target, { largestUnit: 'day', smallestUnit: 'second' });
      if (diff.sign <= 0) {
        return { expired: true, days: 0, hours: 0, minutes: 0, seconds: 0 };
      }
      return { expired: false, days: diff.days, hours: diff.hours, minutes: diff.minutes, seconds: diff.seconds };
    } catch {
      // Fallback below
    }
  }

  const diffMs = TARGET_EPOCH_MS - Date.now();
  if (diffMs <= 0) {
    return { expired: true, days: 0, hours: 0, minutes: 0, seconds: 0 };
  }
  const totalSec = Math.ceil(diffMs / 1000);
  return {
    expired: false,
    days: Math.floor(totalSec / 86400),
    hours: Math.floor((totalSec % 86400) / 3600),
    minutes: Math.floor((totalSec % 3600) / 60),
    seconds: totalSec % 60,
  };
}

function pad2(n) {
  return String(Math.max(0, n)).padStart(2, '0');
}

function pickRandom(list, lastIndex = -1) {
  if (list.length <= 1) return { item: list[0], index: 0 };
  let idx = Math.floor(Math.random() * list.length);
  if (idx === lastIndex) idx = (idx + 1) % list.length;
  return { item: list[idx], index: idx };
}

class NewYearApp {
  constructor() {
    this.stage = document.getElementById('stage');
    this.canvas = document.getElementById('sky-canvas');
    this.phase2026El = document.getElementById('phase-2026');
    this.phase2027El = document.getElementById('phase-2027');
    this.serverPillText = document.getElementById('server-pill-text');

    this.soundBtn = document.getElementById('sound-toggle');
    this.trackBtn = document.getElementById('track-toggle');
    this.motionBtn = document.getElementById('motion-toggle');
    this.wishToast = document.getElementById('wish-toast');

    // Countdown nodes
    this.cdDays = document.getElementById('cd-days');
    this.cdHours = document.getElementById('cd-hours');
    this.cdMins = document.getElementById('cd-mins');
    this.cdSecs = document.getElementById('cd-secs');

    // 2026 energy bar
    this.energy2026Fill = document.getElementById('energy-2026-fill');
    this.energy2026Pct = document.getElementById('energy-2026-pct');
    this.energy2026Hint = document.getElementById('energy-2026-hint');

    // 2027 energy bar & sheep character
    this.energy2027Fill = document.getElementById('energy-2027-fill');
    this.energy2027Pct = document.getElementById('energy-2027-pct');
    this.energy2027Hint = document.getElementById('energy-2027-hint');
    this.openGiftInlineBtn = document.getElementById('open-gift-inline');
    this.openGiftActionBtn = document.getElementById('btn-open-gift');

    this.sheepRig = document.getElementById('sheep-rig');
    this.bellRingVfx = document.getElementById('bell-ring-vfx');
    this.animeSticker = document.getElementById('anime-sticker');
    this.stickerMain = document.getElementById('sticker-main');
    this.stickerSub = document.getElementById('sticker-sub');
    this.speechText = document.getElementById('speech-text');
    this.speechBubble = document.getElementById('speech-bubble');
    this.spriteEls = {
      default: document.getElementById('sprite-default'),
      wink: document.getElementById('sprite-wink'),
      shy: document.getElementById('sprite-shy'),
    };

    // Transition overlay
    this.transOverlay = document.getElementById('transition-overlay');
    this.transCode = document.getElementById('transition-code');
    this.transHeadline = document.getElementById('transition-headline');

    // Native <dialog> Gift Box & Wish Dialog
    this.giftDialog = document.getElementById('gift-dialog');
    this.wishDialog = document.getElementById('wish-dialog');
    this.wishForm = document.getElementById('wish-form');
    this.wishInput = document.getElementById('wish-input');
    this.fortuneRarity = document.getElementById('fortune-rarity');
    this.fortuneCode = document.getElementById('fortune-code');
    this.fortuneName = document.getElementById('fortune-name');
    this.fortuneDesc = document.getElementById('fortune-desc');
    this.rerollBtn = document.getElementById('btn-reroll-fortune');

    // Preview dock
    this.previewDock = document.getElementById('preview-dock');

    // Engines & State
    this.sound = new SoundEngine();
    this.sky = new SkyCanvasEngine(this.canvas);
    this.phase = '2026';
    this.energy2026 = 18;
    this.energy2027 = 24;
    this.giftOpenedOnce = false;
    this.currentPose = 'default';
    this.poseResetTimer = null;
    this.stickerTimer = null;
    this.stickerSideToggle = false;
    this.toastTimer = null;
    this.lastInteractionAt = Date.now();
    this.lastLineIdx = { head: -1, wink: -1, bell: -1, cheer: -1, hug: -1, body: -1, idle: -1 };
    this.lastStickerIdx = { head: -1, wink: -1, bell: -1, cheer: -1, hug: -1, wish: -1 };
    this.lastFortuneIdx = -1;
    this.simCountdownRemaining = null;
    this.simTimer = null;
    this.transitionTimers = [];
    this.isTransitioning = false;
    this.motionPaused = false;
    this.isComposingIme = false;

    this.init();
  }

  init() {
    this.bindEvents();
    this.setupDialogLightDismissFallback(this.giftDialog);
    this.setupDialogLightDismissFallback(this.wishDialog);
    this.sky.start();

    this.renderEnergy2026();
    this.renderEnergy2027();

    if (IS_PREVIEW) {
      this.stage.dataset.previewDock = 'true';
      if (this.previewDock) this.previewDock.hidden = false;
      this.enterPhase2027({ immediate: true });
      this.updatePreviewDockActive('2027');
    } else {
      if (this.previewDock) this.previewDock.hidden = true;
      const parts = getCountdownParts();
      if (parts.expired) {
        this.enterPhase2027({ immediate: true });
      } else {
        this.enterPhase2026();
      }
    }

    // Live countdown ticker
    this.updateCountdown();
    window.setInterval(() => this.updateCountdown(), 250);

    // Gentle idle companion whisper in 2027 mode
    window.setInterval(() => this.checkIdleWhisper(), 4500);
  }

  bindEvents() {
    window.addEventListener('resize', () => this.sky.resize());

    // Unlock Web Audio cleanly on first user gesture (WeChat/QQ WebView compliant)
    const firstGesture = () => {
      this.sound.unlockFromGesture();
      this.updateSoundLabel();
      if (this.phase === '2027' && !this.sound.muted) {
        this.showToast(`♪ 正在播放：${this.sound.getCurrentTrack().title}`);
      }
      window.removeEventListener('pointerdown', firstGesture);
    };
    window.addEventListener('pointerdown', firstGesture, { passive: true });

    // Top bar controls
    this.soundBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const on = this.sound.toggleMute();
      this.updateSoundLabel();
      if (on && this.phase === '2027') {
        this.showToast(`♪ 正在播放：${this.sound.getCurrentTrack().title}`);
      }
    });

    this.trackBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const track = this.sound.cycleTrack();
      this.trackBtn.textContent = track.short;
      this.updateSoundLabel();
      this.showToast(`♪ 已切换纯音乐：${track.title}`);
    });

    this.motionBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.motionPaused = !this.motionPaused;
      this.sky.setPaused(this.motionPaused);
      this.motionBtn.textContent = this.motionPaused ? '▶' : '⏸';
      this.motionBtn.setAttribute('aria-label', this.motionPaused ? '继续背景动画' : '暂停背景动画');
    });

    // Global tap-to-firework on empty stage sky
    this.stage.addEventListener('pointerdown', (e) => {
      this.lastInteractionAt = Date.now();
      if (
        e.target.closest('button') ||
        e.target.closest('.preview-dock') ||
        e.target.closest('.cyber-card') ||
        e.target.closest('.energy-hud') ||
        e.target.closest('.sheep-rig') ||
        e.target.closest('dialog')
      ) {
        return;
      }
      const rect = this.stage.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      if (this.phase === '2026') {
        this.sky.launchFirework(x, Math.min(y, rect.height * 0.52), { isCyber: true });
        this.sky.spawnTapSparkles(x, y, false);
        this.sound.playFireworkBurst(true);
        this.addEnergy2026(10, e.clientX, e.clientY);
      } else if (this.phase === '2027') {
        this.sky.launchFirework(x, Math.min(y, rect.height * 0.52), { isCyber: false });
        this.sky.spawnTapSparkles(x, y, true);
        this.sound.playFireworkBurst(false);
        this.addEnergy2027(8, e.clientX, e.clientY, '🎆 烟花 +8%');
      }
    });

    // Pointer parallax for Shinkai sky & sheep depth
    this.stage.addEventListener('pointermove', (e) => {
      if (this.motionPaused) return;
      const rect = this.stage.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      this.sky.setParallax(nx, ny);
      if (this.phase === '2027' && this.sheepRig) {
        this.sheepRig.style.transform = `translate3d(${(nx * -7).toFixed(1)}px, ${(ny * -4).toFixed(1)}px, 0)`;
      }
    });

    // Direct touch zones on Sheep-Ear Girl
    this.sheepRig.querySelectorAll('.hit-zone').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const zone = btn.dataset.zone || 'body';
        const rect = btn.getBoundingClientRect();
        const cx = e.clientX || rect.left + rect.width / 2;
        const cy = e.clientY || rect.top + rect.height / 2;
        this.performSheepAction(zone === 'body' ? 'wink' : zone, cx, cy);
      });
    });

    // Action Wheel buttons (摸摸头 / 比个耶 / 元气跳 / 抱抱我)
    document.querySelectorAll('.wheel-pill[data-action]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const action = btn.dataset.action;
        const rect = this.sheepRig.getBoundingClientRect();
        this.performSheepAction(action, rect.left + rect.width / 2, rect.top + rect.height * 0.34);
      });
    });

    // Open Wish Dialog
    document.getElementById('btn-open-wish').addEventListener('click', (e) => {
      e.stopPropagation();
      this.lastInteractionAt = Date.now();
      this.wishInput.value = '';
      if (!this.wishDialog.open) {
        this.wishDialog.showModal();
      }
    });

    document.getElementById('btn-cancel-wish').addEventListener('click', () => {
      this.wishDialog.close();
    });

    // Preset wish chips
    this.wishDialog.querySelectorAll('.wish-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        const text = chip.dataset.wish || chip.textContent;
        this.wishDialog.close();
        this.submitWishToSheep(text);
      });
    });

    // IME-safe form submission (Modern Web Guidance)
    this.wishInput.addEventListener('compositionstart', () => { this.isComposingIme = true; });
    this.wishInput.addEventListener('compositionend', () => { this.isComposingIme = false; });
    this.wishForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (this.isComposingIme) return;
      const text = this.wishInput.value.trim();
      if (!text) {
        this.wishInput.focus();
        return;
      }
      this.wishDialog.close();
      this.submitWishToSheep(text);
    });

    // Quick action buttons
    document.getElementById('btn-firework').addEventListener('click', (e) => {
      e.stopPropagation();
      this.lastInteractionAt = Date.now();
      const rect = this.stage.getBoundingClientRect();
      this.sky.launchFirework(rect.width * (0.28 + Math.random() * 0.44), rect.height * (0.16 + Math.random() * 0.2), { isCyber: false });
      this.sky.launchFirework(rect.width * (0.2 + Math.random() * 0.6), rect.height * (0.22 + Math.random() * 0.16), { isCyber: false });
      this.sound.playFireworkBurst(false);
      this.addEnergy2027(12, e.clientX || rect.left + rect.width / 2, e.clientY || rect.top + rect.height * 0.7, '🎆 连发烟花 +12%');
    });

    const openGiftHandler = (e) => {
      e.stopPropagation();
      this.lastInteractionAt = Date.now();
      if (this.energy2027 < 100) {
        this.setSpeech('礼包还差一点点能量呢～继续放烟花、试试动作轮盘或者给我许个愿，马上就能拆开啦 (๑•̀ㅂ•́)و✧');
        this.setSheepPose('wink', true, 'cheer');
        this.triggerRigAnim('anim-wink');
        const rect = this.sheepRig.getBoundingClientRect();
        this.addEnergy2027(16, rect.left + rect.width / 2, rect.top + rect.height * 0.4, '✨ 羊羊助力 +16%');
        return;
      }
      this.openGiftDialog();
    };
    this.openGiftInlineBtn.addEventListener('click', openGiftHandler);
    this.openGiftActionBtn.addEventListener('click', openGiftHandler);

    // Reroll SSR fortune card inside dialog
    this.rerollBtn.addEventListener('click', () => {
      this.drawFortuneCard();
      this.sound.playGiftFanfare();
      this.sky.triggerGrandSalvo();
    });

    // Native <dialog> close lifecycle (reset returnValue per Modern Web Guidance)
    this.giftDialog.addEventListener('close', () => { this.giftDialog.returnValue = ''; });
    this.wishDialog.addEventListener('close', () => { this.wishDialog.returnValue = ''; });

    // Preview Dock bindings
    if (IS_PREVIEW && this.previewDock) {
      this.previewDock.querySelectorAll('[data-preview]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          this.handlePreviewAction(btn.dataset.preview);
        });
      });
    }
  }

  setupDialogLightDismissFallback(dialogEl) {
    if (!dialogEl || 'closedBy' in HTMLDialogElement.prototype) return;
    const isOutside = (e, dialog) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    let pressedOutside = false;
    dialogEl.addEventListener('pointerdown', (e) => { pressedOutside = isOutside(e, dialogEl); });
    dialogEl.addEventListener('pointerup', (e) => {
      if (pressedOutside && isOutside(e, dialogEl)) dialogEl.close();
    });
  }

  showToast(message) {
    if (!this.wishToast) return;
    this.wishToast.textContent = message;
    this.wishToast.classList.add('is-shown');
    if (this.toastTimer) window.clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => {
      this.wishToast.classList.remove('is-shown');
    }, 3200);
  }

  updateSoundLabel() {
    this.soundBtn.textContent = this.sound.muted ? '🔇 静音' : '🎵 音效开';
  }

  updateCountdown() {
    if (this.phase !== '2026' || this.isTransitioning) return;

    const parts = getCountdownParts(this.simCountdownRemaining);
    this.cdDays.textContent = pad2(parts.days);
    this.cdHours.textContent = pad2(parts.hours);
    this.cdMins.textContent = pad2(parts.minutes);
    this.cdSecs.textContent = pad2(parts.seconds);

    if (parts.expired) {
      this.clearSimTimer();
      this.triggerMidnightTransition();
    }
  }

  clearSimTimer() {
    if (this.simTimer) {
      window.clearInterval(this.simTimer);
      this.simTimer = null;
    }
    this.simCountdownRemaining = null;
  }

  clearTransitionTimers() {
    for (const id of this.transitionTimers) window.clearTimeout(id);
    this.transitionTimers = [];
  }

  enterPhase2026() {
    this.clearTransitionTimers();
    this.isTransitioning = false;
    this.phase = '2026';
    this.stage.dataset.phase = '2026';
    this.stage.classList.remove('is-glitching');
    this.transOverlay.classList.remove('is-active');
    this.phase2026El.hidden = false;
    this.phase2026El.classList.remove('is-leaving');
    this.phase2027El.hidden = true;
    this.serverPillText.textContent = 'EARTH ONLINE // v2026.12.31';
    this.sky.setPhase('2026');
    this.sound.setPhase('2026');
    this.updateCountdown();
  }

  enterPhase2027({ immediate = false } = {}) {
    this.clearSimTimer();
    this.clearTransitionTimers();
    this.isTransitioning = false;
    this.phase = '2027';
    this.stage.dataset.phase = '2027';
    this.stage.classList.remove('is-glitching');
    this.transOverlay.classList.remove('is-active');
    this.phase2026El.hidden = true;
    this.phase2027El.hidden = false;
    this.phase2027El.classList.remove('is-leaving');
    this.serverPillText.textContent = 'EARTH ONLINE // v2027.01.01 · 羊年限定';
    this.sky.setPhase('2027');
    this.sound.setPhase('2027');
    this.lastInteractionAt = Date.now();
    this.setSheepPose('default', false, '');
    this.setSpeech(SHEEP_LINES.intro[0]);
    if (!immediate) {
      this.sky.triggerGrandSalvo();
      this.showSticker({ main: '2027 欢迎回家', sub: '✧(◍˃̶ᗜ˂̶◍)✩' });
    } else {
      window.setTimeout(() => this.sky.launchFirework(), 450);
    }
  }

  triggerMidnightTransition() {
    if (this.isTransitioning) return;
    this.clearTransitionTimers();
    this.isTransitioning = true;
    this.phase = 'transition';
    this.sky.setPhase('transition');

    this.stage.classList.add('is-glitching');
    this.phase2026El.classList.add('is-leaving');
    this.transCode.textContent = 'SYSTEM OVERLOAD // PATCH 2027.01.01';
    this.transHeadline.textContent = '2026 副本已归档 · 正在切换二次元时空…';
    this.transOverlay.classList.add('is-active');
    this.sound.playTransitionComet();

    this.transitionTimers.push(window.setTimeout(() => {
      this.stage.classList.remove('is-glitching');
      this.phase2026El.hidden = true;
      this.transCode.textContent = 'COMET DETECTED // 2027.01.01 00:00:00';
      this.transHeadline.textContent = '「彗星划破了 2026 的最后一秒——」';
    }, 850));

    this.transitionTimers.push(window.setTimeout(() => {
      this.transCode.textContent = 'HAPPY NEW YEAR 2027 · YEAR OF THE SHEEP';
      this.transHeadline.textContent = '「欢迎来到 2027 · 羊年新篇章 ✧」';
      this.sound.playFireworkBurst(false);
    }, 2250));

    this.transitionTimers.push(window.setTimeout(() => {
      this.transOverlay.classList.remove('is-active');
      this.enterPhase2027({ immediate: false });
      this.updatePreviewDockActive('2027');
    }, 3650));
  }

  /**
   * Unified Rich Action Engine for Sheep-Ear Girl:
   * Handles 6 actions: head | wink | bell | cheer | hug | body
   */
  performSheepAction(action, clientX, clientY) {
    this.lastInteractionAt = Date.now();
    const configMap = {
      head:  { pose: 'shy',  anim: 'anim-headpat', mood: 'head',  badge: '♡ 摸摸头 +14%' },
      wink:  { pose: 'wink', anim: 'anim-wink',    mood: 'cheer', badge: '✌️ 比耶 wink +14%' },
      bell:  { pose: 'wink', anim: 'anim-bell',    mood: 'cheer', badge: '🔔 叮铃铃 ♪ +14%' },
      cheer: { pose: 'wink', anim: 'anim-cheer',   mood: 'cheer', badge: '⚡ 元气满满 +15%' },
      hug:   { pose: 'shy',  anim: 'anim-hug',     mood: 'hug',   badge: '🫂 暖心贴贴 +15%' },
      body:  { pose: 'wink', anim: 'anim-wink',    mood: '',      badge: '✨ 好感度 +14%' },
    };
    const cfg = configMap[action] || configMap.wink;

    this.setSheepPose(cfg.pose, true, cfg.mood);
    this.triggerRigAnim(cfg.anim);
    this.sound.playSheepTap(action);

    // Cheer action: energetic wink -> shy celebratory swap + sky firework!
    if (action === 'cheer') {
      window.setTimeout(() => {
        if (this.phase === '2027') this.setSheepPose('shy', true, 'cheer');
      }, 480);
      const rect = this.stage.getBoundingClientRect();
      this.sky.launchFirework(rect.width * (0.28 + Math.random() * 0.44), rect.height * 0.2, { style: 'peony', isCyber: false });
    }

    // Bell action: golden collar bell ripple ring
    if (action === 'bell' && this.bellRingVfx) {
      this.bellRingVfx.classList.remove('is-ringing');
      void this.bellRingVfx.offsetWidth;
      this.bellRingVfx.classList.add('is-ringing');
    }

    // Sparkle burst around character
    const rect = this.stage.getBoundingClientRect();
    this.sky.spawnTapSparkles(clientX - rect.left, clientY - rect.top, true);

    // Cute anime sticker popup
    const stickerKey = STICKERS[action] ? action : 'wink';
    const stPick = pickRandom(STICKERS[stickerKey], this.lastStickerIdx[stickerKey]);
    this.lastStickerIdx[stickerKey] = stPick.index;
    this.showSticker(stPick.item);

    // Encouraging Galgame dialogue line
    const linePool = SHEEP_LINES[action] || SHEEP_LINES.wink;
    const linePick = pickRandom(linePool, this.lastLineIdx[action] ?? -1);
    this.lastLineIdx[action] = linePick.index;
    this.setSpeech(linePick.item);

    // Boost Earth Online Gift Bar
    const delta = action === 'cheer' || action === 'hug' ? 15 : 14;
    this.addEnergy2027(delta, clientX, clientY, cfg.badge);
  }

  submitWishToSheep(wishText) {
    this.lastInteractionAt = Date.now();
    const reply = buildWishReply(wishText);
    this.setSheepPose(reply.pose, true, reply.mood);
    this.triggerRigAnim(reply.anim);
    this.sound.playSheepTap('wish');
    this.showSticker(reply.sticker);
    this.setSpeech(reply.line);
    this.showToast(`🌠 你的 2027 心愿已升上星空`);

    // Launch celebratory heart firework in Shinkai sky
    const stageRect = this.stage.getBoundingClientRect();
    this.sky.launchFirework(stageRect.width * 0.5, stageRect.height * 0.2, { style: 'heart', isCyber: false });
    window.setTimeout(() => {
      this.sky.launchFirework(stageRect.width * 0.3, stageRect.height * 0.26, { style: 'willow', isCyber: false });
    }, 240);

    const rigRect = this.sheepRig.getBoundingClientRect();
    this.addEnergy2027(20, rigRect.left + rigRect.width / 2, rigRect.top + rigRect.height * 0.3, '🌠 心愿星光 +20%');
  }

  checkIdleWhisper() {
    if (this.phase !== '2027' || this.motionPaused || this.giftDialog.open || this.wishDialog.open) return;
    if (Date.now() - this.lastInteractionAt < 15500) return;

    this.lastInteractionAt = Date.now();
    const pick = pickRandom(SHEEP_LINES.idle, this.lastLineIdx.idle);
    this.lastLineIdx.idle = pick.index;
    this.setSpeech(pick.item);
    this.triggerRigAnim('anim-sway');
    this.setSheepPose(Math.random() < 0.5 ? 'wink' : 'default', true, '');
    this.showSticker({ main: '绵绵在陪你喔', sub: '(｡･ω･｡)ﾉ♡' });
  }

  triggerRigAnim(animClass) {
    const classes = ['anim-headpat', 'anim-wink', 'anim-bell', 'anim-cheer', 'anim-hug', 'anim-sway'];
    this.sheepRig.classList.remove(...classes);
    void this.sheepRig.offsetWidth;
    this.sheepRig.classList.add(animClass);
  }

  showSticker(sticker) {
    if (!this.animeSticker) return;
    this.stickerSideToggle = !this.stickerSideToggle;
    this.stickerMain.textContent = sticker.main;
    this.stickerSub.textContent = sticker.sub;
    this.animeSticker.classList.toggle('is-left', this.stickerSideToggle);
    this.animeSticker.classList.remove('is-visible');
    void this.animeSticker.offsetWidth;
    this.animeSticker.classList.add('is-visible');

    if (this.stickerTimer) window.clearTimeout(this.stickerTimer);
    this.stickerTimer = window.setTimeout(() => {
      this.animeSticker.classList.remove('is-visible');
    }, 2800);
  }

  setSheepPose(pose, autoReturn = true, mood = '') {
    const resolved = this.spriteEls[pose] ? pose : 'default';
    this.currentPose = resolved;
    this.sheepRig.dataset.mood = mood || (resolved === 'shy' ? 'head' : '');
    Object.entries(this.spriteEls).forEach(([key, img]) => {
      if (!img) return;
      img.classList.toggle('is-active', key === resolved);
    });
    if (this.poseResetTimer) {
      window.clearTimeout(this.poseResetTimer);
      this.poseResetTimer = null;
    }
    if (autoReturn && (resolved !== 'default' || mood)) {
      this.poseResetTimer = window.setTimeout(() => {
        this.setSheepPose('default', false, '');
      }, 4200);
    }
  }

  setSpeech(text) {
    this.speechText.textContent = text;
    this.speechBubble.classList.remove('pop');
    void this.speechBubble.offsetWidth;
    this.speechBubble.classList.add('pop');
    window.setTimeout(() => this.speechBubble.classList.remove('pop'), 260);
  }

  addEnergy2026(delta, x, y) {
    this.energy2026 = Math.min(100, this.energy2026 + delta);
    this.renderEnergy2026();
    this.spawnFloatPop(x, y, this.energy2026 >= 100 ? '⚡ 预载 100% 满格！' : `⚡ 预载 +${delta}%`);
  }

  renderEnergy2026() {
    this.energy2026Fill.style.width = `${this.energy2026}%`;
    this.energy2026Pct.textContent = `${this.energy2026}%`;
    if (this.energy2026 >= 100) {
      this.energy2026Hint.textContent = '✨ 2026 回忆能量已满格！静候 00:00:00 彗星划破夜空～';
    }
  }

  addEnergy2027(delta, x, y, label) {
    const wasFull = this.energy2027 >= 100;
    this.energy2027 = Math.min(100, this.energy2027 + delta);
    this.renderEnergy2027();
    this.spawnFloatPop(x, y, label || `✨ 充能 +${delta}%`);

    if (!wasFull && this.energy2027 >= 100) {
      this.setSheepPose('shy', false, 'hug');
      this.triggerRigAnim('anim-cheer');
      this.showSticker({ main: '大礼包解锁啦!', sub: '🎁 ✧(◍˃̶ᗜ˂̶◍)✩' });
      this.setSpeech(SHEEP_LINES.giftReady[0]);
      this.sound.playGiftFanfare();
      this.sky.triggerGrandSalvo();
      if (!this.giftOpenedOnce) {
        this.giftOpenedOnce = true;
        window.setTimeout(() => this.openGiftDialog(), 780);
      }
    }
  }

  renderEnergy2027() {
    this.energy2027Fill.style.width = `${this.energy2027}%`;
    this.energy2027Pct.textContent = `${this.energy2027}%`;
    const isFull = this.energy2027 >= 100;
    this.openGiftInlineBtn.hidden = !isFull;
    this.energy2027Hint.textContent = isFull
      ? '🎉 能量满格！点击右侧拆开 2027 羊年大礼包'
      : '点击夜空放烟花 / 互动或给绵绵许愿均可充能';
    this.openGiftActionBtn.classList.toggle('highlight', isFull);
    this.openGiftActionBtn.textContent = isFull ? '🎁 拆2027大礼包' : `🎁 礼包 ${this.energy2027}%`;
  }

  drawFortuneCard() {
    const { item, index } = pickRandom(FORTUNE_CARDS, this.lastFortuneIdx);
    this.lastFortuneIdx = index;
    this.fortuneRarity.textContent = item.rarity;
    this.fortuneCode.textContent = item.code;
    this.fortuneName.textContent = item.name;
    this.fortuneDesc.textContent = item.desc;
  }

  openGiftDialog() {
    this.drawFortuneCard();
    this.sound.playGiftFanfare();
    this.sky.triggerGrandSalvo();
    if (!this.giftDialog.open) {
      this.giftDialog.showModal();
    }
  }

  spawnFloatPop(x, y, text) {
    // Keep floating +XP text clear of the character's face in 2027 mode!
    let px = x;
    let py = y - 12;
    if (this.phase === '2027' && this.sheepRig) {
      const r = this.sheepRig.getBoundingClientRect();
      const faceLeft = r.left + r.width * 0.16;
      const faceRight = r.right - r.width * 0.16;
      const faceTop = r.top;
      const faceBottom = r.top + r.height * 0.48;
      if (px >= faceLeft && px <= faceRight && py >= faceTop && py <= faceBottom) {
        // Shift cleanly off to the outer side sky margin beside her!
        const goRight = this.stickerSideToggle;
        px = goRight
          ? Math.min(window.innerWidth - 58, r.right - 8)
          : Math.max(58, r.left + 8);
        py = Math.max(84, r.top + r.height * 0.16);
      }
    }
    const el = document.createElement('div');
    el.className = 'float-pop';
    el.textContent = text;
    el.style.left = `${px}px`;
    el.style.top = `${py}px`;
    document.body.appendChild(el);
    window.setTimeout(() => el.remove(), 1060);
  }

  updatePreviewDockActive(mode) {
    if (!this.previewDock) return;
    this.previewDock.querySelectorAll('[data-preview]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.preview === mode);
    });
  }

  handlePreviewAction(mode) {
    this.clearSimTimer();
    if (mode === '2026') {
      this.enterPhase2026();
      this.updatePreviewDockActive('2026');
    } else if (mode === 'sim5s') {
      this.enterPhase2026();
      this.simCountdownRemaining = 5;
      this.updateCountdown();
      this.updatePreviewDockActive('sim5s');
      this.simTimer = window.setInterval(() => {
        if (this.simCountdownRemaining === null) return;
        this.simCountdownRemaining -= 1;
        this.updateCountdown();
        if (this.simCountdownRemaining > 0) {
          this.sound.playChime(659.25 + (5 - this.simCountdownRemaining) * 65, 0.05, 0.35);
        }
      }, 1000);
    } else if (mode === '2027') {
      this.enterPhase2027({ immediate: false });
      this.updatePreviewDockActive('2027');
    } else if (mode === 'gift') {
      if (this.phase !== '2027') {
        this.enterPhase2027({ immediate: true });
      }
      this.energy2027 = 100;
      this.renderEnergy2027();
      this.openGiftDialog();
      this.updatePreviewDockActive('gift');
    }
  }
}

window.addEventListener('DOMContentLoaded', () => {
  new NewYearApp();
});
